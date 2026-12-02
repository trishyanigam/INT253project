from django.db.models import Avg
from rest_framework import serializers

from .models import Destination, Attraction
from apps.geo.serializers import StateSerializer


class AttractionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attraction
        fields = ["id", "name", "description", "image", "entry_fee_inr", "typical_duration_hrs", "order"]


class DestinationListSerializer(serializers.ModelSerializer):
    state_name = serializers.CharField(source="state.name", read_only=True)
    state_slug = serializers.CharField(source="state.slug", read_only=True)
    region = serializers.CharField(source="state.region", read_only=True)
    avg_rating = serializers.FloatField(read_only=True, default=0)
    review_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Destination
        fields = [
            "id", "name", "slug", "state_name", "state_slug", "region",
            "category", "tagline", "hero_image", "estimated_budget_per_day",
            "budget_band", "is_hidden_gem", "is_featured", "popularity",
            "latitude", "longitude", "avg_rating", "review_count",
        ]


class DestinationDetailSerializer(serializers.ModelSerializer):
    state = StateSerializer(read_only=True)
    attractions = AttractionSerializer(many=True, read_only=True)
    nearby = serializers.SerializerMethodField()
    avg_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Destination
        fields = [
            "id", "name", "slug", "state", "city", "category", "tagline", "description",
            "highlights", "best_time", "estimated_budget_per_day", "budget_band",
            "heritage", "getting_there", "local_tips", "trivia",
            "ideal_duration", "languages", "cuisine",
            "hero_image", "gallery", "latitude", "longitude",
            "is_hidden_gem", "is_featured", "popularity",
            "attractions", "nearby", "avg_rating", "review_count",
        ]

    def get_nearby(self, obj):
        qs = (Destination.objects.filter(state=obj.state).exclude(id=obj.id)
              .select_related("state"))[:4]
        return DestinationListSerializer(qs, many=True).data

    def get_avg_rating(self, obj):
        agg = obj.reviews.aggregate(a=Avg("rating"))
        return round(agg["a"] or 0, 1)

    def get_review_count(self, obj):
        return obj.reviews.count()
