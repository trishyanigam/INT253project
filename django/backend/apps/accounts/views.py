from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User, UserProfile
from .serializers import (
    RegisterSerializer, UserSerializer, UserProfileSerializer,
    ChangePasswordSerializer, CustomTokenObtainPairSerializer,
)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class MeView(APIView):
    """GET or PATCH the current user's basic fields."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        ser = UserSerializer(request.user, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(UserSerializer(request.user).data)


class ProfileView(APIView):
    """GET or PATCH the current user's extended profile."""
    permission_classes = [permissions.IsAuthenticated]

    def _profile(self, user):
        p, _ = UserProfile.objects.get_or_create(user=user)
        return p

    def get(self, request):
        return Response(UserProfileSerializer(self._profile(request.user)).data)

    def patch(self, request):
        ser = UserProfileSerializer(self._profile(request.user), data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(UserProfileSerializer(self._profile(request.user)).data)


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        ser = ChangePasswordSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(ser.validated_data["current_password"]):
            return Response({"detail": "Current password is incorrect."}, status=400)
        user.set_password(ser.validated_data["new_password"])
        user.save()
        return Response({"detail": "Password updated."})


class DeleteAccountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        confirm = str(request.data.get("confirm", "")).strip()
        if confirm != request.user.username:
            return Response({"detail": "Type your username exactly to confirm."}, status=400)
        request.user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
