from rest_framework import serializers

from .models import State, City


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ["id", "name", "slug", "latitude", "longitude"]


class StateSerializer(serializers.ModelSerializer):
    destination_count = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = State
        fields = ["id", "name", "slug", "kind", "region", "capital", "image", "tagline", "destination_count"]


class StateDetailSerializer(StateSerializer):
    cities = CitySerializer(many=True, read_only=True)

    class Meta(StateSerializer.Meta):
        fields = StateSerializer.Meta.fields + ["cities"]
