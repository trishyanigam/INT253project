"""Trip planner — rule-based (default) + optional Gemini AI engine with fallback."""
from __future__ import annotations
import json
import os
from dataclasses import dataclass

import requests

from apps.destinations.models import Destination, Attraction


DEFAULT_SLOTS = [
    ("09:00", "Morning"),
    ("12:30", "Lunch"),
    ("14:30", "Afternoon"),
    ("18:00", "Evening"),
    ("20:00", "Dinner"),
]


@dataclass
class TripRequest:
    destination_slug: str
    days: int
    travellers: int
    budget_inr: int
    interests: list[str]
    style: str = "balanced"
    starting_location: str = ""
    start_date: str = ""
    end_date: str = ""
    listing_id: int | None = None


def _activity_blocks(destination: Destination, interests: list[str]):
    attractions = list(destination.attractions.all())
    blocks = []
    for a in attractions:
        blocks.append({
            "title": a.name,
            "location": destination.name,
            "cost": a.entry_fee_inr,
            "duration_hrs": float(a.typical_duration_hrs),
            "type": "sight",
        })
    # Add generic fills if too few
    generic = [
        {"title": f"Local breakfast in {destination.name}", "cost": 250, "duration_hrs": 1.0, "type": "food", "location": destination.name},
        {"title": f"Café & bakery stroll", "cost": 350, "duration_hrs": 1.0, "type": "food", "location": destination.name},
        {"title": f"Street market walk", "cost": 0, "duration_hrs": 1.5, "type": "culture", "location": destination.name},
        {"title": f"Sunset viewpoint", "cost": 0, "duration_hrs": 1.0, "type": "nature", "location": destination.name},
        {"title": f"Dinner at a recommended local spot", "cost": 600, "duration_hrs": 1.5, "type": "food", "location": destination.name},
    ]
    blocks.extend(generic)
    return blocks


GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-flash-lite-latest")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
# Ordered fallback list: try configured model first, then these.
# gemini-flash-lite-latest is the most permissive on free-tier AQ-prefix keys at time of writing.
GEMINI_FALLBACKS = [
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
]


def generate(req: TripRequest, engine: str = "rules") -> dict:
    """Top-level entry: 'ai' tries Gemini then falls back; 'rules' always uses the local engine."""
    if engine == "ai":
        key = os.environ.get("GEMINI_API_KEY", "").strip()
        if key:
            try:
                plan = generate_itinerary_ai(req, key)
                plan["engine"] = "ai"
                return plan
            except Exception as exc:  # noqa: BLE001
                plan = generate_itinerary(req)
                plan["engine"] = "rules"
                plan["fallback_reason"] = f"AI unavailable ({exc}); showing rule-based draft."
                return plan
        plan = generate_itinerary(req)
        plan["engine"] = "rules"
        plan["fallback_reason"] = "GEMINI_API_KEY not configured; showing rule-based draft."
        return plan
    plan = generate_itinerary(req)
    plan["engine"] = "rules"
    return plan


def refine_itinerary_ai(current_plan: dict, user_message: str, history: list, api_key: str) -> dict:
    """Ask Gemini to tweak an existing plan based on a chat message. Returns {reply, plan}."""
    schema_note = (
        'Return STRICT JSON only: {"reply": short conversational reply (1-2 sentences), '
        '"plan": the FULL updated itinerary matching this schema — '
        '{"destination": str, "destination_slug": str, "days": [{"day_number": int, "theme": str, '
        '"activities": [{"time": "HH:MM", "title": str, "location": str, "cost": int, "note": str}], '
        '"estimated_cost_inr": int}], "estimated_cost_inr": int, "within_budget": bool}}.\n'
        "Keep destination_slug from the current plan unchanged. "
        "Keep any days the user did not ask you to change. "
        "Update estimated_cost_inr fields to reflect the new activities."
    )
    system = f"You refine an India travel itinerary. {schema_note}"
    contents = [
        {"role": "user",  "parts": [{"text": system + "\n\nCURRENT_PLAN:\n" + json.dumps(current_plan)}]},
        {"role": "model", "parts": [{"text": "Ready."}]},
    ]
    for h in history[-6:]:  # keep context short
        role = "model" if h.get("role") == "model" else "user"
        contents.append({"role": role, "parts": [{"text": str(h.get("text", ""))}]})
    contents.append({"role": "user", "parts": [{"text": user_message}]})

    base_cfg = {"response_mime_type": "application/json", "temperature": 0.7, "maxOutputTokens": 4096}
    full_cfg = dict(base_cfg, thinkingConfig={"thinkingBudget": 0})
    models_to_try = [GEMINI_MODEL] + [m for m in GEMINI_FALLBACKS if m != GEMINI_MODEL]
    errs = []
    for model in models_to_try:
        cfg = full_cfg if ("2.5-flash" in model and "lite" not in model) or model.endswith("-pro") else base_cfg
        body = {"contents": contents, "generationConfig": cfg}
        try:
            r = requests.post(GEMINI_URL.format(model=model, key=api_key), json=body, timeout=45)
            if r.status_code in (404, 429, 503):
                errs.append(f"{model}→{r.status_code}"); continue
            if not r.ok:
                errs.append(f"{model}→{r.status_code} {r.text[:120]}"); continue
            data = r.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(text)
            if "plan" not in parsed:
                errs.append(f"{model}: missing plan"); continue
            parsed["ai_model"] = model
            return parsed
        except (requests.RequestException, KeyError, IndexError, json.JSONDecodeError) as exc:
            errs.append(f"{model}: {exc.__class__.__name__}"); continue
    raise RuntimeError("; ".join(errs) or "no Gemini model available")


def generate_itinerary_ai(req: TripRequest, api_key: str) -> dict:
    d = Destination.objects.select_related("state").prefetch_related("attractions").get(slug=req.destination_slug)
    attractions = [{"name": a.name, "entry_fee_inr": a.entry_fee_inr, "duration_hrs": float(a.typical_duration_hrs)}
                   for a in d.attractions.all()]

    # Optional pre-booked stay
    stay_info = ""
    lodging_note = "day totals should include lodging (~half the daily budget), meals, transport, and activity fees"
    if req.listing_id:
        try:
            from apps.marketplace.models import Listing
            l = Listing.objects.get(id=req.listing_id)
            operator = l.operator_name or "a local operator"
            stay_info = (
                f"\nThe traveller has chosen a stay: '{l.title}' by {operator} "
                f"({l.kind}, INR {l.price_per_unit_inr} {l.unit_label}, capacity {l.capacity}). "
                f"Amenities: {l.amenities}. Base the plan around returning to this stay each night; "
                f"include its nightly cost as lodging line items."
            )
            lodging_note = (
                f"day totals should include lodging at INR {l.price_per_unit_inr} per night "
                f"(the chosen stay), meals, transport, and activity fees"
            )
        except Exception:
            pass

    date_info = ""
    if req.start_date and req.end_date:
        date_info = f"\nActual travel dates: {req.start_date} to {req.end_date}."
    departure_info = ""
    if req.starting_location:
        departure_info = (
            f"\nThe traveller is leaving from {req.starting_location}. "
            f"Day 1 should include arrival/transport from there to {d.name}; "
            f"the final day should include the return journey back."
        )

    prompt = (
        f"You are a careful India travel planner. Draft a {req.days}-day itinerary for {d.name}, {d.state.name}.\n"
        f"Travellers: {req.travellers}. Total budget: INR {req.budget_inr}. "
        f"Interests: {', '.join(req.interests) or 'general'}. Style: {req.style}."
        f"{date_info}{departure_info}{stay_info}\n"
        f"Baseline destination budget per day (reference only): INR {d.estimated_budget_per_day}.\n"
        f"Prefer these real local attractions when they fit (don't invent landmarks): {attractions}.\n"
        f"Highlights of the destination: {d.highlights}. Best time: {d.best_time or 'any'}.\n\n"
        "Return STRICT JSON that matches this schema exactly — no prose, no markdown:\n"
        '{\n'
        '  "days": [\n'
        '    {"day_number": int, "theme": str,\n'
        '     "activities": [{"time": "HH:MM", "title": str, "location": str, "cost": int, "note": str}],\n'
        '     "estimated_cost_inr": int}\n'
        '  ],\n'
        '  "estimated_cost_inr": int,\n'
        '  "within_budget": bool\n'
        '}\n'
        f"Rules: 4-5 activities per day, cover morning/lunch/afternoon/evening, use realistic INR costs, "
        f"{lodging_note} multiplied by travellers. Keep every title under 70 characters."
    )
    base_cfg = {
        "response_mime_type": "application/json",
        "temperature": 0.7,
        "maxOutputTokens": 4096,
    }
    # thinkingConfig is only accepted by thinking-enabled models (2.5+ full flash/pro).
    # Lite/latest variants reject it with 400.
    full_cfg = dict(base_cfg, thinkingConfig={"thinkingBudget": 0})
    def body_for(model: str):
        cfg = full_cfg if ("2.5-flash" in model and "lite" not in model) or model.endswith("-pro") else base_cfg
        return {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": cfg}

    # Try configured model first, then fallbacks on retriable errors
    models_to_try = [GEMINI_MODEL] + [m for m in GEMINI_FALLBACKS if m != GEMINI_MODEL]
    errs = []
    for model in models_to_try:
        try:
            r = requests.post(GEMINI_URL.format(model=model, key=api_key), json=body_for(model), timeout=45)
            if r.status_code in (404, 429, 503):
                errs.append(f"{model}→{r.status_code}")
                continue
            if not r.ok:
                errs.append(f"{model}→{r.status_code} {r.text[:120]}")
                continue
            data = r.json()
            try:
                text = data["candidates"][0]["content"]["parts"][0]["text"]
            except (KeyError, IndexError):
                errs.append(f"{model}: bad shape")
                continue
            plan = json.loads(text)
            plan.setdefault("destination", d.name)
            plan.setdefault("destination_slug", d.slug)
            plan.setdefault("estimated_cost_inr",
                            sum(day.get("estimated_cost_inr", 0) for day in plan.get("days", [])))
            plan.setdefault("within_budget",
                            (req.budget_inr == 0) or (plan["estimated_cost_inr"] <= req.budget_inr))
            plan["ai_model"] = model
            return plan
        except (requests.RequestException, json.JSONDecodeError) as exc:
            errs.append(f"{model}: {exc.__class__.__name__}")
            continue
    raise RuntimeError("; ".join(errs) or "no Gemini model available")


def generate_itinerary(req: TripRequest) -> dict:
    destination = Destination.objects.select_related("state").prefetch_related("attractions").get(slug=req.destination_slug)
    blocks = _activity_blocks(destination, req.interests)

    days = []
    total_cost = 0
    per_day_slots = 4
    daily_lodging = destination.estimated_budget_per_day // 2  # rough: half for stay
    daily_food = 700
    daily_transport = 400

    for day in range(1, max(1, req.days) + 1):
        day_blocks = []
        day_cost = daily_lodging + daily_food + daily_transport
        pick = [blocks[(i + (day - 1) * per_day_slots) % len(blocks)] for i in range(per_day_slots)]
        for slot, b in zip(DEFAULT_SLOTS[:per_day_slots], pick):
            day_blocks.append({
                "time": slot[0],
                "title": b["title"],
                "location": b["location"],
                "cost": b["cost"],
                "note": slot[1],
            })
            day_cost += b["cost"]
        day_cost *= max(1, req.travellers)
        total_cost += day_cost
        days.append({
            "day_number": day,
            "theme": f"Day {day} · {destination.name}",
            "activities": day_blocks,
            "estimated_cost_inr": day_cost,
        })

    return {
        "destination": destination.name,
        "destination_slug": destination.slug,
        "days": days,
        "estimated_cost_inr": total_cost,
        "within_budget": total_cost <= req.budget_inr if req.budget_inr else True,
    }
