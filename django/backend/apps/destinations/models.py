from django.db import models
from django.utils.text import slugify

from apps.geo.models import State, City


class Destination(models.Model):
    class Category(models.TextChoices):
        HERITAGE = "heritage", "Heritage"
        RELIGIOUS = "religious", "Religious"
        ADVENTURE = "adventure", "Adventure"
        NATURE = "nature", "Nature & Wildlife"
        BEACH = "beach", "Beach"
        HILLS = "hills", "Hills"
        CITY = "city", "City"
        CULTURAL = "cultural", "Cultural"
        DESERT = "desert", "Desert"

    class Budget(models.TextChoices):
        BUDGET = "budget", "Budget"
        MID = "mid", "Mid-range"
        LUX = "lux", "Luxury"

    name = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    state = models.ForeignKey(State, on_delete=models.CASCADE, related_name="destinations")
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True, related_name="destinations")
    category = models.CharField(max_length=20, choices=Category.choices)
    tagline = models.CharField(max_length=200, blank=True)
    description = models.TextField()
    highlights = models.JSONField(default=list, blank=True)
    best_time = models.CharField(max_length=120, blank=True)
    estimated_budget_per_day = models.PositiveIntegerField(default=2500, help_text="INR per day")
    heritage = models.TextField(blank=True, help_text="History & cultural background paragraph")
    getting_there = models.TextField(blank=True, help_text="How to reach (airport, station, road)")
    local_tips = models.JSONField(default=list, blank=True, help_text="Practical tips [str]")
    trivia = models.JSONField(default=list, blank=True, help_text="Fun facts [str]")
    ideal_duration = models.CharField(max_length=40, blank=True, help_text="e.g. 2-3 days")
    languages = models.CharField(max_length=160, blank=True, help_text="Comma-separated local languages")
    cuisine = models.JSONField(default=list, blank=True, help_text="Must-try dishes [str]")
    budget_band = models.CharField(max_length=10, choices=Budget.choices, default=Budget.MID)
    hero_image = models.URLField()
    gallery = models.JSONField(default=list, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    is_hidden_gem = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    popularity = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-popularity", "name"]
        indexes = [
            models.Index(fields=["category"]),
            models.Index(fields=["is_hidden_gem"]),
            models.Index(fields=["is_featured"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"{self.name}-{self.state.name}")[:180]
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.name}, {self.state.name}"


class Attraction(models.Model):
    destination = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name="attractions")
    name = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    image = models.URLField(blank=True)
    entry_fee_inr = models.PositiveIntegerField(default=0)
    typical_duration_hrs = models.FloatField(default=2.0)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self) -> str:
        return f"{self.name} @ {self.destination.name}"
