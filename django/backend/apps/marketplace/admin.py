from django.contrib import admin
from .models import Listing, Booking, Review, Wishlist


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ("title", "kind", "destination", "price_per_unit_inr", "is_available")
    list_filter = ("kind", "is_available")
    search_fields = ("title", "operator_name")
    prepopulated_fields = {"slug": ("title",)}


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "listing", "tourist", "status", "start_date", "end_date", "total_inr")
    list_filter = ("status",)


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("author", "listing", "destination", "rating", "created_at")


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    list_display = ("user", "destination", "listing", "created_at")
