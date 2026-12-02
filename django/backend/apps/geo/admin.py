from django.contrib import admin
from .models import State, City


@admin.register(State)
class StateAdmin(admin.ModelAdmin):
    list_display = ("name", "kind", "region", "capital")
    list_filter = ("kind", "region")
    search_fields = ("name", "capital")


@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ("name", "state")
    list_filter = ("state",)
    search_fields = ("name",)
