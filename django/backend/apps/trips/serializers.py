from rest_framework import serializers

from apps.accounts.models import User
from .models import (
    Itinerary, ItineraryDay, TripMember, GroupExpense, ExpenseShare,
    TravelStamp, Badge, UserBadge,
)


class ItineraryDaySerializer(serializers.ModelSerializer):
    class Meta:
        model = ItineraryDay
        fields = ["id", "day_number", "theme", "activities", "estimated_cost_inr"]


class ItinerarySerializer(serializers.ModelSerializer):
    days = ItineraryDaySerializer(many=True, read_only=True)
    destination_name = serializers.CharField(source="destination.name", read_only=True)
    destination_slug = serializers.CharField(source="destination.slug", read_only=True)
    hero_image = serializers.CharField(source="destination.hero_image", read_only=True)
    member_count = serializers.SerializerMethodField()

    class Meta:
        model = Itinerary
        fields = [
            "id", "owner", "title", "destination", "destination_name", "destination_slug", "hero_image",
            "starting_location", "start_date", "end_date", "travellers", "budget_inr",
            "interests", "style", "estimated_cost_inr", "is_public", "status", "completed_at",
            "days", "member_count", "created_at",
        ]
        read_only_fields = ["owner", "estimated_cost_inr", "created_at", "member_count", "status", "completed_at"]

    def get_member_count(self, obj):
        return obj.members.count()


class TripMemberSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    first_name = serializers.CharField(source="user.first_name", read_only=True)

    class Meta:
        model = TripMember
        fields = ["id", "itinerary", "user", "username", "first_name", "is_organizer", "joined_at"]
        read_only_fields = ["joined_at", "username", "first_name"]


class ExpenseShareSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = ExpenseShare
        fields = ["id", "user", "username", "amount_inr", "settled"]


class GroupExpenseSerializer(serializers.ModelSerializer):
    paid_by_username = serializers.CharField(source="paid_by.username", read_only=True)
    shares = ExpenseShareSerializer(many=True, read_only=True)
    split_among = serializers.ListField(
        child=serializers.IntegerField(), write_only=True, required=False,
        help_text="User ids to split the expense across. Defaults to all trip members.",
    )

    class Meta:
        model = GroupExpense
        fields = [
            "id", "itinerary", "paid_by", "paid_by_username", "title",
            "amount_inr", "note", "created_at", "shares", "split_among",
        ]
        read_only_fields = ["paid_by", "created_at", "paid_by_username", "shares"]


class TravelStampSerializer(serializers.ModelSerializer):
    destination_name = serializers.CharField(source="destination.name", read_only=True)
    destination_slug = serializers.CharField(source="destination.slug", read_only=True)
    state_name = serializers.CharField(source="destination.state.name", read_only=True)
    hero_image = serializers.CharField(source="destination.hero_image", read_only=True)

    class Meta:
        model = TravelStamp
        fields = ["id", "destination", "destination_name", "destination_slug",
                  "state_name", "hero_image", "visited_on", "note", "created_at"]
        read_only_fields = ["created_at", "destination_name", "destination_slug", "state_name", "hero_image"]


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ["id", "code", "name", "description", "icon"]


class UserBadgeSerializer(serializers.ModelSerializer):
    badge = BadgeSerializer(read_only=True)
    class Meta:
        model = UserBadge
        fields = ["id", "badge", "awarded_at"]
