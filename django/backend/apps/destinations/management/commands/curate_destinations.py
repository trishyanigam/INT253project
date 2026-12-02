"""Trim BEYOND's destination list to a curated set of 15 great picks."""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.geo.models import State
from apps.destinations.models import Destination


# Which destinations we keep (by slug prefix).
KEEP = [
    "agra-",
    "jaipur-",
    "udaipur-",
    "jaisalmer-",
    "varanasi-",
    "vrindavan-",
    "manali-",
    "leh-ladakh-",
    "rishikesh-",
    "goa-",
    "alleppey-",
    "munnar-",
    "darjeeling-",
    "mysuru-",
    "srinagar-",
]


# Destinations to create if missing. Keyed by canonical slug.
CREATE = {
    "vrindavan-uttar-pradesh": dict(
        name="Vrindavan", state_name="Uttar Pradesh",
        category="religious",
        tagline="Where Krishna's childhood echoes through every lane",
        description=(
            "Vrindavan, on the banks of the Yamuna 150 km south of Delhi, is the town where "
            "Lord Krishna is said to have spent his boyhood dancing with the gopis. Over 5,000 "
            "temples — ancient and modern — draw devotees year-round, and the Holi celebrations here "
            "are among the most ecstatic in India."
        ),
        highlights=["Banke Bihari Temple", "ISKCON Temple", "Prem Mandir", "Nidhivan", "Yamuna aarti"],
        best_time="October to March",
        estimated_budget_per_day=1800, budget_band="budget",
        hero_image="https://images.unsplash.com/photo-1588416820088-35e8ca6a60da?w=2000&q=85",
        latitude=27.5650, longitude=77.6593,
        is_featured=True, popularity=85,
        gallery=[
            "https://images.unsplash.com/photo-1588416820088-35e8ca6a60da?w=1600&q=80",
            "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1600&q=80",
            "https://images.unsplash.com/photo-1621836088230-5d16d63e2a78?w=1600&q=80",
        ],
    ),
    "darjeeling-west-bengal": dict(
        name="Darjeeling", state_name="West Bengal",
        category="hills",
        tagline="Toy trains, tea estates and Kanchenjunga at dawn",
        description=(
            "Perched at 2,000 metres with Kanchenjunga — the world's third-highest peak — on the "
            "horizon, Darjeeling has been Bengal's favourite hill station since the British laid out "
            "its first tea gardens in the 1850s. The UNESCO-listed Darjeeling Himalayan Railway still "
            "puffs up these slopes, and sunrise from Tiger Hill remains one of India's great mornings."
        ),
        highlights=["Tiger Hill sunrise", "Toy train (DHR)", "Happy Valley Tea Estate",
                    "Batasia Loop", "Himalayan Zoo"],
        best_time="March to May, October to November",
        estimated_budget_per_day=2800, budget_band="mid",
        hero_image="https://images.unsplash.com/photo-1544984243-ec57ea16fe25?w=2000&q=85",
        latitude=27.0360, longitude=88.2627,
        is_featured=True, popularity=78,
        gallery=[
            "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?w=1600&q=80",
            "https://images.unsplash.com/photo-1551632811-561732d1e306?w=1600&q=80",
        ],
    ),
    "mysuru-karnataka": dict(
        name="Mysuru", state_name="Karnataka",
        category="cultural",
        tagline="A city of palaces, silk and sandalwood",
        description=(
            "The royal seat of the Wadiyar dynasty for over 500 years, Mysuru is a city of palaces, "
            "with Amba Vilas (the Mysore Palace) as its crown jewel — the second-most-visited "
            "monument in India after the Taj Mahal. UNESCO Creative City for crafts and folk arts, "
            "known globally for Mysore silk, sandalwood oil, Mysore pak and the Mysore masala dosa."
        ),
        highlights=["Mysore Palace", "Chamundi Hill", "Brindavan Gardens",
                    "Devaraja Market", "Dussehra procession"],
        best_time="October to March",
        estimated_budget_per_day=2200, budget_band="mid",
        hero_image="https://images.unsplash.com/photo-1587295999904-8ff6f6b0d9ad?w=2000&q=85",
        latitude=12.2958, longitude=76.6394,
        is_featured=True, popularity=80,
        gallery=[
            "https://images.unsplash.com/photo-1587295999904-8ff6f6b0d9ad?w=1600&q=80",
            "https://images.unsplash.com/photo-1588416820088-35e8ca6a60da?w=1600&q=80",
        ],
    ),
    "srinagar-jammu-and-kashmir": dict(
        name="Srinagar", state_name="Jammu and Kashmir",
        category="nature",
        tagline="Shikaras on a mirror lake, chinars overhead",
        description=(
            "'If there is a paradise on earth, it is this, it is this, it is this' — Mughal emperor "
            "Jahangir on Srinagar. Built around the Dal and Nigeen lakes in the Kashmir Valley, "
            "Srinagar is a city of wooden shikaras, floating gardens, Mughal pleasure gardens and "
            "houseboats moored since the British era. The Jhelum river runs right through, under "
            "seven old city bridges."
        ),
        highlights=["Dal Lake & shikara ride", "Houseboat stay", "Mughal Gardens",
                    "Shankaracharya Hill", "Old city & Jama Masjid"],
        best_time="April to October",
        estimated_budget_per_day=3200, budget_band="mid",
        hero_image="https://images.unsplash.com/photo-1566837497312-7be4a47ceef5?w=2000&q=85",
        latitude=34.0837, longitude=74.7973,
        is_featured=True, popularity=92,
        gallery=[
            "https://images.unsplash.com/photo-1566837497312-7be4a47ceef5?w=1600&q=80",
            "https://images.unsplash.com/photo-1568454537842-d933259bb258?w=1600&q=80",
            "https://images.unsplash.com/photo-1566837497312-7be4a47ceef5?w=1600&q=80",
        ],
    ),
}


class Command(BaseCommand):
    help = "Curate destinations down to 15 great picks."

    @transaction.atomic
    def handle(self, *args, **kwargs):
        # 1. Create missing destinations
        for slug, spec in CREATE.items():
            state = State.objects.get(name=spec["state_name"])
            defaults = {k: v for k, v in spec.items() if k not in ("state_name",)}
            defaults["state"] = state
            _, created = Destination.objects.get_or_create(slug=slug, defaults=defaults)
            self.stdout.write(f"[ok] {spec['name']} {'created' if created else 'already present'}")

        # 2. Delete anything not in KEEP
        removed = []
        for d in Destination.objects.all():
            if not any(d.slug.startswith(k) for k in KEEP):
                removed.append(d.name); d.delete()
        self.stdout.write(f"[ok] removed {len(removed)}: {', '.join(removed) if removed else '(none)'}")
        self.stdout.write(self.style.SUCCESS(f"[ok] {Destination.objects.count()} destinations remain"))
