from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User, UserProfile


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("username", "email", "is_staff", "created_at")
    list_filter = ("is_staff", "is_superuser")
    fieldsets = BaseUserAdmin.fieldsets + (("BEYOND", {"fields": ("phone", "avatar")}),)


admin.site.register(UserProfile)
