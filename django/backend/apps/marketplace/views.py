from datetime import datetime

from django.db.models import Avg, Count, Q
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from .models import Listing, Booking, Review, Wishlist
from .serializers import ListingSerializer, BookingSerializer, ReviewSerializer, WishlistSerializer


class ListingViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (Listing.objects
                .select_related("destination")
                .annotate(avg_rating=Avg("reviews__rating"), review_count=Count("reviews")))
    serializer_class = ListingSerializer
    lookup_field = "slug"
    filterset_fields = ["kind", "destination__slug", "is_available"]
    search_fields = ["title", "summary", "description"]
    ordering_fields = ["price_per_unit_inr", "rating", "created_at"]

    def get_queryset(self):
        qs = super().get_queryset()
        qp = self.request.query_params
        # Price range
        pmin = qp.get("price_min")
        pmax = qp.get("price_max")
        if pmin and pmin.isdigit(): qs = qs.filter(price_per_unit_inr__gte=int(pmin))
        if pmax and pmax.isdigit(): qs = qs.filter(price_per_unit_inr__lte=int(pmax))
        # Guest capacity
        g = qp.get("guests")
        if g and g.isdigit(): qs = qs.filter(capacity__gte=int(g))
        # Availability: exclude listings with an overlapping CONFIRMED booking
        start = _parse_date(qp.get("check_in"))
        end = _parse_date(qp.get("check_out"))
        if start and end and start < end:
            overlapping = Booking.objects.filter(
                status=Booking.Status.CONFIRMED,
                start_date__lt=end,
                end_date__gt=start,
            ).values_list("listing_id", flat=True)
            qs = qs.exclude(id__in=list(overlapping))
        return qs


def _parse_date(s):
    if not s: return None
    try:
        return datetime.strptime(s, "%Y-%m-%d").date()
    except (TypeError, ValueError):
        return None


class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(tourist=self.request.user).select_related("listing")

    def perform_create(self, serializer):
        listing = serializer.validated_data["listing"]
        start = serializer.validated_data["start_date"]
        end = serializer.validated_data["end_date"]
        nights = max((end - start).days, 1)
        guests = serializer.validated_data.get("guests", 1)
        total = listing.price_per_unit_inr * nights * max(1, guests // max(1, listing.capacity))
        serializer.save(tourist=self.request.user, total_inr=total, status=Booking.Status.CONFIRMED)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        if booking.tourist_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        booking.status = Booking.Status.CANCELLED
        booking.save(update_fields=["status", "updated_at"])
        return Response(BookingSerializer(booking).data)

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        booking = self.get_object()
        if booking.tourist_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        booking.status = Booking.Status.COMPLETED
        booking.save(update_fields=["status", "updated_at"])
        return Response(BookingSerializer(booking).data)


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.select_related("author", "listing", "destination").order_by("-created_at")
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["listing__slug", "destination__slug", "author"]
    ordering_fields = ["created_at", "rating"]

    def perform_create(self, serializer):
        review = serializer.save(author=self.request.user)
        if review.listing_id:
            agg = Review.objects.filter(listing_id=review.listing_id).aggregate(a=Avg("rating"))
            Listing.objects.filter(id=review.listing_id).update(rating=round(agg["a"] or 0, 2))

    def perform_destroy(self, instance):
        if instance.author_id != self.request.user.id:
            raise PermissionDenied("Not your review.")
        instance.delete()


class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user).select_related("destination", "listing")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
