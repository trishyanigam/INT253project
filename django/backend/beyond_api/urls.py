from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter

from apps.accounts.views import (
    RegisterView, MeView, ProfileView, ChangePasswordView, DeleteAccountView,
    CustomTokenObtainPairView,
)
from apps.geo.views import StateViewSet
from apps.destinations.views import DestinationViewSet, AttractionViewSet
from apps.marketplace.views import (
    ListingViewSet, BookingViewSet, ReviewViewSet, WishlistViewSet,
)
from apps.trips.views import (
    ItineraryViewSet, TravelStampViewSet, BadgeViewSet, UserBadgeViewSet,
    plan_trip, plan_chat, weather_lookup,
)
from rest_framework_simplejwt.views import TokenRefreshView


router = DefaultRouter()
router.register(r"states", StateViewSet, basename="state")
router.register(r"destinations", DestinationViewSet, basename="destination")
router.register(r"attractions", AttractionViewSet, basename="attraction")
router.register(r"listings", ListingViewSet, basename="listing")
router.register(r"bookings", BookingViewSet, basename="booking")
router.register(r"reviews", ReviewViewSet, basename="review")
router.register(r"wishlist", WishlistViewSet, basename="wishlist")
router.register(r"itineraries", ItineraryViewSet, basename="itinerary")
router.register(r"stamps", TravelStampViewSet, basename="stamp")
router.register(r"badges", BadgeViewSet, basename="badge")
router.register(r"my-badges", UserBadgeViewSet, basename="my-badge")


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
    path("api/auth/register/", RegisterView.as_view(), name="register"),
    path("api/auth/login/", CustomTokenObtainPairView.as_view(), name="login"),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="refresh"),
    path("api/auth/me/", MeView.as_view(), name="me"),
    path("api/auth/profile/", ProfileView.as_view(), name="profile"),
    path("api/auth/password/", ChangePasswordView.as_view(), name="change-password"),
    path("api/auth/delete/", DeleteAccountView.as_view(), name="delete-account"),
    path("api/plan-trip/", plan_trip, name="plan-trip"),
    path("api/plan-chat/", plan_chat, name="plan-chat"),
    path("api/weather/", weather_lookup, name="weather"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
