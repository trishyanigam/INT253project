from django.db.models import Count
from rest_framework import viewsets, permissions

from .models import State
from .serializers import StateSerializer, StateDetailSerializer


class StateViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = State.objects.annotate(destination_count=Count("destinations"))
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"
    filterset_fields = ["kind", "region"]
    search_fields = ["name", "capital", "region"]
    ordering_fields = ["name", "region"]

    def get_serializer_class(self):
        return StateDetailSerializer if self.action == "retrieve" else StateSerializer
