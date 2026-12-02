from rest_framework import serializers
from .models import Listing, Booking, Review, Wishlist


class ListingSerializer(serializers.ModelSerializer):
    destination_name = serializers.CharField(source="destination.name", read_only=True)
    destination_slug = serializers.CharField(source="destination.slug", read_only=True)
    destination_lat = serializers.FloatField(source="destination.latitude", read_only=True)
    destination_lon = serializers.FloatField(source="destination.longitude", read_only=True)
    avg_rating = serializers.FloatField(read_only=True, default=0)
    review_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Listing
        fields = [
            "id", "destination", "destination_name", "destination_slug",
            "destination_lat", "destination_lon",
            "kind", "title", "slug", "summary", "description", "hero_image", "gallery",
            "amenities", "operator_name", "operator_phone", "operator_email",
            "price_per_unit_inr", "unit_label", "capacity", "rating",
            "check_in_time", "check_out_time", "about_host", "host_since",
            "included", "not_included", "house_rules", "cancellation_policy",
            "rooms_info", "faqs", "nearby_attractions",
            "is_available", "created_at", "avg_rating", "review_count",
        ]
        read_only_fields = ["slug", "created_at", "rating"]


class BookingSerializer(serializers.ModelSerializer):
    listing_title = serializers.CharField(source="listing.title", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id", "tourist", "listing", "listing_title",
            "start_date", "end_date", "guests", "notes", "status", "total_inr",
            "created_at", "updated_at",
        ]
        read_only_fields = ["tourist", "status", "total_inr", "created_at", "updated_at"]


class ReviewSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source="author.username", read_only=True)
    is_verified_booking = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ["id", "author", "author_username", "listing", "destination",
                  "booking", "rating", "title", "body", "created_at", "is_verified_booking"]
        read_only_fields = ["author", "created_at", "is_verified_booking"]

    def validate_rating(self, v):
        if v < 1 or v > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return v

    def get_is_verified_booking(self, obj):
        if not obj.listing_id or not obj.author_id:
            return False
        return Booking.objects.filter(
            listing_id=obj.listing_id, tourist_id=obj.author_id,
            status__in=["confirmed", "completed"],
        ).exists()


class WishlistSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wishlist
        fields = ["id", "user", "destination", "listing", "created_at"]
        read_only_fields = ["user", "created_at"]
