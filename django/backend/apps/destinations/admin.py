from django.contrib import admin
from .models import Destination, Attraction


class AttractionInline(admin.TabularInline):
    model = Attraction
    extra = 1


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display = ("name", "state", "category", "budget_band", "is_hidden_gem", "is_featured", "popularity")
    list_filter = ("state__region", "category", "budget_band", "is_hidden_gem", "is_featured")
    search_fields = ("name", "tagline", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [AttractionInline]


@admin.register(Attraction)
class AttractionAdmin(admin.ModelAdmin):
    list_display = ("name", "destination", "entry_fee_inr", "typical_duration_hrs")
