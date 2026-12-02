import requests
from collections import defaultdict
from datetime import date

from django.db import transaction
from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response

from apps.accounts.models import User
from .models import (
    Itinerary, ItineraryDay, TripMember, GroupExpense, ExpenseShare,
    TravelStamp, Badge, UserBadge,
)
from .serializers import (
    ItinerarySerializer, ItineraryDaySerializer, TripMemberSerializer, GroupExpenseSerializer,
    TravelStampSerializer, BadgeSerializer, UserBadgeSerializer,
)
import os
from .planner import generate, refine_itinerary_ai, TripRequest


class ItineraryViewSet(viewsets.ModelViewSet):
    serializer_class = ItinerarySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        return Itinerary.objects.filter(
            Q(owner=u) | Q(members__user=u)
        ).select_related("destination").prefetch_related("days", "members").distinct()

    def perform_create(self, serializer):
        itin = serializer.save(owner=self.request.user)
        # add owner as organizer member automatically
        TripMember.objects.get_or_create(itinerary=itin, user=self.request.user, defaults={"is_organizer": True})

    def _check_member(self, itin, user):
        return itin.owner_id == user.id or itin.members.filter(user=user).exists()

    @action(detail=True, methods=["get", "post"])
    def members(self, request, pk=None):
        itin = self.get_object()
        if request.method == "GET":
            qs = itin.members.select_related("user")
            return Response(TripMemberSerializer(qs, many=True).data)
        # POST: invite a user by username
        username = request.data.get("username")
        if not username:
            return Response({"detail": "username required"}, status=400)
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({"detail": "no such user"}, status=404)
        if itin.owner_id != request.user.id:
            return Response({"detail": "only the organizer can invite"}, status=403)
        tm, created = TripMember.objects.get_or_create(itinerary=itin, user=user)
        return Response(TripMemberSerializer(tm).data, status=201 if created else 200)

    @action(detail=True, methods=["delete"], url_path="members/(?P<user_id>[^/.]+)")
    def remove_member(self, request, pk=None, user_id=None):
        itin = self.get_object()
        if itin.owner_id != request.user.id:
            return Response({"detail": "only the organizer can remove"}, status=403)
        TripMember.objects.filter(itinerary=itin, user_id=user_id).exclude(is_organizer=True).delete()
        return Response(status=204)

    @action(detail=True, methods=["get", "post"])
    def expenses(self, request, pk=None):
        itin = self.get_object()
        if not self._check_member(itin, request.user):
            return Response({"detail": "not a member"}, status=403)
        if request.method == "GET":
            qs = itin.expenses.select_related("paid_by").prefetch_related("shares__user")
            return Response(GroupExpenseSerializer(qs, many=True).data)

        # POST: create expense with splits
        data = request.data
        split_among = data.get("split_among") or list(itin.members.values_list("user_id", flat=True))
        split_among = [int(u) for u in split_among]
        amount = int(data.get("amount_inr", 0))
        if amount <= 0 or not split_among:
            return Response({"detail": "amount_inr and split_among required"}, status=400)
        with transaction.atomic():
            exp = GroupExpense.objects.create(
                itinerary=itin, paid_by=request.user,
                title=data.get("title", "Expense"),
                amount_inr=amount, note=data.get("note", ""),
            )
            share = amount // len(split_among)
            remainder = amount - share * len(split_among)
            for i, uid in enumerate(split_among):
                portion = share + (1 if i < remainder else 0)
                ExpenseShare.objects.create(expense=exp, user_id=uid, amount_inr=portion)
        return Response(GroupExpenseSerializer(exp).data, status=201)

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        itin = self.get_object()
        if itin.owner_id != request.user.id:
            return Response({"detail": "only the organizer can complete this trip"}, status=403)
        itin.status = Itinerary.Status.COMPLETED
        itin.completed_at = date.today()
        itin.save(update_fields=["status", "completed_at", "updated_at"])
        return Response(ItinerarySerializer(itin).data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        itin = self.get_object()
        if itin.owner_id != request.user.id:
            return Response({"detail": "only the organizer can drop this trip"}, status=403)
        itin.status = Itinerary.Status.CANCELLED
        itin.save(update_fields=["status", "updated_at"])
        return Response(ItinerarySerializer(itin).data)

    @action(detail=True, methods=["post"])
    def reactivate(self, request, pk=None):
        itin = self.get_object()
        if itin.owner_id != request.user.id:
            return Response({"detail": "only the organizer can reactivate this trip"}, status=403)
        itin.status = Itinerary.Status.ACTIVE
        itin.completed_at = None
        itin.save(update_fields=["status", "completed_at", "updated_at"])
        return Response(ItinerarySerializer(itin).data)

    @action(detail=True, methods=["patch"], url_path="days/(?P<day_pk>[^/.]+)")
    def update_day(self, request, pk=None, day_pk=None):
        itin = self.get_object()
        if not self._check_member(itin, request.user):
            return Response({"detail": "not a member"}, status=403)
        try:
            day = itin.days.get(pk=day_pk)
        except ItineraryDay.DoesNotExist:
            return Response({"detail": "no such day"}, status=404)
        activities = request.data.get("activities")
        if isinstance(activities, list):
            # normalise each activity dict
            cleaned = []
            for a in activities:
                if not isinstance(a, dict):
                    continue
                cleaned.append({
                    "time":  str(a.get("time", "") or ""),
                    "title": str(a.get("title", "") or ""),
                    "location": str(a.get("location", "") or ""),
                    "cost":  int(a.get("cost", 0) or 0),
                    "note":  str(a.get("note", "") or ""),
                    "done":  bool(a.get("done", False)),
                })
            day.activities = cleaned
        if "theme" in request.data:
            day.theme = str(request.data.get("theme") or "")
        day.save()
        return Response(ItineraryDaySerializer(day).data)

    @action(detail=True, methods=["get"])
    def balances(self, request, pk=None):
        itin = self.get_object()
        if not self._check_member(itin, request.user):
            return Response({"detail": "not a member"}, status=403)
        # net[user_id] = paid - owes (positive = others owe this user)
        net = defaultdict(int)
        usernames = {}
        for m in itin.members.select_related("user"):
            net[m.user_id] += 0
            usernames[m.user_id] = m.user.username
        for exp in itin.expenses.prefetch_related("shares"):
            net[exp.paid_by_id] += exp.amount_inr
            usernames.setdefault(exp.paid_by_id, exp.paid_by.username)
            for s in exp.shares.all():
                net[s.user_id] -= s.amount_inr
                usernames.setdefault(s.user_id, s.user.username)

        # Settle greedily: largest creditor <-> largest debtor
        creditors = sorted([(uid, amt) for uid, amt in net.items() if amt > 0], key=lambda x: -x[1])
        debtors   = sorted([(uid, -amt) for uid, amt in net.items() if amt < 0], key=lambda x: -x[1])
        transfers = []
        i = j = 0
        while i < len(creditors) and j < len(debtors):
            cid, camt = creditors[i]
            did, damt = debtors[j]
            amt = min(camt, damt)
            transfers.append({
                "from": usernames.get(did, str(did)),
                "to":   usernames.get(cid, str(cid)),
                "amount_inr": amt,
            })
            creditors[i] = (cid, camt - amt)
            debtors[j]   = (did, damt - amt)
            if creditors[i][1] == 0: i += 1
            if debtors[j][1]   == 0: j += 1

        return Response({
            "net": [{"user_id": uid, "username": usernames.get(uid, str(uid)), "balance_inr": amt} for uid, amt in net.items()],
            "transfers": transfers,
            "total_spend_inr": sum(e.amount_inr for e in itin.expenses.all()),
        })


class TravelStampViewSet(viewsets.ModelViewSet):
    serializer_class = TravelStampSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return TravelStamp.objects.filter(user=self.request.user).select_related("destination", "destination__state")

    def perform_create(self, serializer):
        stamp = serializer.save(user=self.request.user)
        _award_badges(self.request.user)
        return stamp


class BadgeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Badge.objects.all()
    serializer_class = BadgeSerializer
    permission_classes = [permissions.AllowAny]


class UserBadgeViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserBadgeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserBadge.objects.filter(user=self.request.user).select_related("badge")


def _award_badges(user):
    """Simple rule-based badge awards based on stamps."""
    count = TravelStamp.objects.filter(user=user).count()
    regions = TravelStamp.objects.filter(user=user).values_list("destination__state__region", flat=True).distinct().count()
    rules = []
    if count >= 1: rules.append("first-stamp")
    if count >= 5: rules.append("five-stamps")
    if count >= 10: rules.append("ten-stamps")
    if regions >= 3: rules.append("three-regions")
    if regions >= 6: rules.append("explorer-of-india")
    for code in rules:
        badge = Badge.objects.filter(code=code).first()
        if badge:
            UserBadge.objects.get_or_create(user=user, badge=badge)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def plan_trip(request):
    data = request.data or {}
    try:
        req = TripRequest(
            destination_slug=data["destination_slug"],
            days=int(data.get("days", 3)),
            travellers=int(data.get("travellers", 1)),
            budget_inr=int(data.get("budget_inr", 0)),
            interests=data.get("interests", []) or [],
            style=data.get("style", "balanced"),
            starting_location=data.get("starting_location", "") or "",
            start_date=data.get("start_date", "") or "",
            end_date=data.get("end_date", "") or "",
            listing_id=(int(data["listing_id"]) if data.get("listing_id") else None),
        )
    except (KeyError, TypeError, ValueError):
        return Response({"detail": "destination_slug, days, travellers are required."}, status=status.HTTP_400_BAD_REQUEST)

    engine = (data.get("engine") or "rules").lower()
    if engine not in ("rules", "ai"):
        engine = "rules"

    # If the caller provides a pre-made (e.g. chat-refined) plan, persist that directly.
    provided_plan = data.get("plan") if isinstance(data.get("plan"), dict) else None
    if provided_plan and provided_plan.get("days"):
        plan = dict(provided_plan)
        plan.setdefault("destination", req.destination_slug)
        plan.setdefault("destination_slug", req.destination_slug)
        plan.setdefault("engine", provided_plan.get("engine") or engine)
    else:
        try:
            plan = generate(req, engine=engine)
        except Exception as exc:  # noqa: BLE001
            return Response({"detail": f"Could not plan: {exc}"}, status=status.HTTP_400_BAD_REQUEST)

    if request.user.is_authenticated and data.get("save"):
        itin = Itinerary.objects.create(
            owner=request.user,
            title=f"{plan['destination']} — {req.days} days",
            destination_id=_dest_id_from_slug(req.destination_slug),
            starting_location=req.starting_location,
            start_date=req.start_date or None,
            end_date=req.end_date or None,
            travellers=req.travellers,
            budget_inr=req.budget_inr,
            interests=req.interests,
            style=req.style,
            estimated_cost_inr=plan["estimated_cost_inr"],
        )
        TripMember.objects.get_or_create(itinerary=itin, user=request.user, defaults={"is_organizer": True})
        for d in plan["days"]:
            ItineraryDay.objects.create(
                itinerary=itin,
                day_number=d["day_number"],
                theme=d.get("theme", ""),
                activities=d.get("activities", []),
                estimated_cost_inr=int(d.get("estimated_cost_inr", 0)),
            )
        plan["itinerary_id"] = itin.id
    return Response(plan)


def _dest_id_from_slug(slug: str):
    from apps.destinations.models import Destination
    return Destination.objects.filter(slug=slug).values_list("id", flat=True).first()


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def plan_chat(request):
    """Refine an existing plan via chat with Gemini. Body: {plan, message, history: [{role,text}]}."""
    data = request.data or {}
    plan = data.get("plan") or {}
    message = (data.get("message") or "").strip()
    history = data.get("history") or []
    if not plan or not message:
        return Response({"detail": "plan and message are required."}, status=400)
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        return Response({"detail": "AI chat unavailable — GEMINI_API_KEY not set."}, status=503)
    try:
        out = refine_itinerary_ai(plan, message, history, key)
    except Exception as exc:  # noqa: BLE001
        return Response({"detail": f"AI refinement failed: {exc}"}, status=502)
    return Response(out)


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def weather_lookup(request):
    try:
        lat = float(request.query_params["lat"])
        lon = float(request.query_params["lon"])
    except (KeyError, ValueError):
        return Response({"detail": "lat & lon query params required."}, status=400)
    try:
        r = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={"latitude": lat, "longitude": lon, "current_weather": "true",
                    "daily": "temperature_2m_max,temperature_2m_min,weathercode",
                    "timezone": "Asia/Kolkata"},
            timeout=6,
        )
        return Response(r.json())
    except requests.RequestException as exc:
        return Response({"detail": f"Weather lookup failed: {exc}"}, status=502)
