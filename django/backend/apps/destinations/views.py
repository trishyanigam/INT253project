from django.db.models import Avg, Count
from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend

from .models import Destination, Attraction
from .serializers import DestinationListSerializer, DestinationDetailSerializer, AttractionSerializer


class DestinationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (Destination.objects
                .select_related("state", "city")
                .prefetch_related("attractions")
                .annotate(avg_rating=Avg("reviews__rating"), review_count=Count("reviews")))
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["state__slug", "category", "budget_band", "is_hidden_gem", "is_featured", "state__region"]
    search_fields = ["name", "tagline", "description", "state__name", "city__name"]
    ordering_fields = ["popularity", "estimated_budget_per_day", "name"]
    ordering = ["-popularity"]

    def get_serializer_class(self):
        return DestinationDetailSerializer if self.action == "retrieve" else DestinationListSerializer


class AttractionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Attraction.objects.select_related("destination")
    serializer_class = AttractionSerializer
    permission_classes = [permissions.AllowAny]
    filterset_fields = ["destination__slug"]
