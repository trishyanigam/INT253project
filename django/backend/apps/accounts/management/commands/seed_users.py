"""Seed BEYOND with a demo tourist user."""
from django.core.management.base import BaseCommand
from apps.accounts.models import User, UserProfile


class Command(BaseCommand):
    help = "Seed a demo tourist account (testuser / TestingPass123!)."

    def handle(self, *args, **kwargs):
        user, _ = User.objects.get_or_create(
            username="testuser",
            defaults={"email": "testuser@beyond.demo", "first_name": "Test"},
        )
        user.set_password("TestingPass123!")
        user.save()
        UserProfile.objects.get_or_create(user=user)
        self.stdout.write(self.style.SUCCESS("[ok] testuser / TestingPass123!"))
