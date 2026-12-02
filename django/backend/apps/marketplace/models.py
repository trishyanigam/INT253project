from django.conf import settings
from django.db import models
from django.utils.text import slugify

from apps.destinations.models import Destination


class Listing(models.Model):
    class Kind(models.TextChoices):
        HOTEL = "hotel", "Hotel / Resort"
        HOMESTAY = "homestay", "Homestay"
        TRANSPORT = "transport", "Transport"
        GUIDE = "guide", "Guide"
        ACTIVITY = "activity", "Activity"

    destination = models.ForeignKey(Destination, on_delete=models.SET_NULL, null=True, blank=True, related_name="listings")
    kind = models.CharField(max_length=20, choices=Kind.choices)
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    summary = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    hero_image = models.URLField()
    gallery = models.JSONField(default=list, blank=True)
    amenities = models.JSONField(default=list, blank=True)
    operator_name = models.CharField(max_length=160, blank=True)
    operator_phone = models.CharField(max_length=40, blank=True)
    operator_email = models.EmailField(blank=True)
    price_per_unit_inr = models.PositiveIntegerField(help_text="per night / per trip / per person")
    unit_label = models.CharField(max_length=40, default="per night")
    capacity = models.PositiveSmallIntegerField(default=2)
    rating = models.FloatField(default=0.0)
    is_available = models.BooleanField(default=True)
    # Rich detail fields
    check_in_time = models.CharField(max_length=40, blank=True, help_text="e.g. 2:00 PM")
    check_out_time = models.CharField(max_length=40, blank=True, help_text="e.g. 11:00 AM")
    about_host = models.TextField(blank=True, help_text="Short bio of host / operator")
    host_since = models.CharField(max_length=16, blank=True, help_text="e.g. 2015")
    included = models.JSONField(default=list, blank=True, help_text="What's included [str]")
    not_included = models.JSONField(default=list, blank=True, help_text="What's not included [str]")
    house_rules = models.JSONField(default=list, blank=True, help_text="House / operator rules [str]")
    cancellation_policy = models.CharField(max_length=255, blank=True)
    rooms_info = models.JSONField(default=list, blank=True, help_text="Available room types [{name, description, capacity, price, image}]")
    faqs = models.JSONField(default=list, blank=True, help_text="[{q, a}]")
    nearby_attractions = models.JSONField(default=list, blank=True, help_text="[{name, distance, time}]")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["kind"]), models.Index(fields=["destination"])]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)[:200]
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.title


class Booking(models.Model):
    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"
        COMPLETED = "completed", "Completed"

    tourist = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings")
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="bookings")
    start_date = models.DateField()
    end_date = models.DateField()
    guests = models.PositiveSmallIntegerField(default=1)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.CONFIRMED)
    total_inr = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status"])]

    def __str__(self) -> str:
        return f"Booking #{self.pk} · {self.listing.title}"


class Review(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews")
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, null=True, blank=True, related_name="reviews")
    destination = models.ForeignKey(Destination, on_delete=models.CASCADE, null=True, blank=True, related_name="reviews")
    booking = models.ForeignKey(Booking, on_delete=models.SET_NULL, null=True, blank=True, related_name="reviews")
    rating = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=160, blank=True)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class Wishlist(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="wishlist_items")
    destination = models.ForeignKey(Destination, on_delete=models.CASCADE, null=True, blank=True)
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("user", "destination"), ("user", "listing")]
