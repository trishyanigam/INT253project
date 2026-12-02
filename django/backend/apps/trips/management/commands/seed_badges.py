from django.core.management.base import BaseCommand
from apps.trips.models import Badge

BADGES = [
    ("first-stamp",       "First footprints",   "Your very first stamp on BEYOND.",      "🧭"),
    ("five-stamps",       "Five stops in",      "Five destinations visited across India.", "🗺️"),
    ("ten-stamps",        "Decade traveller",   "Ten stamps earned — a true wanderer.",  "🌏"),
    ("three-regions",     "Three regions",      "Journeys across three different regions of India.", "🌄"),
    ("explorer-of-india", "Explorer of India",  "Trails across six regions — North to the Northeast.", "🏔️"),
]

class Command(BaseCommand):
    help = "Seed starter travel badges."
    def handle(self, *args, **kwargs):
        for code, name, desc, icon in BADGES:
            Badge.objects.update_or_create(code=code, defaults={"name": name, "description": desc, "icon": icon})
        self.stdout.write(self.style.SUCCESS(f"[ok] {Badge.objects.count()} badges"))
