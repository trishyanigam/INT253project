from django.contrib import admin
from .models import Itinerary, ItineraryDay, TripMember, GroupExpense, ExpenseShare, Badge, UserBadge, TravelStamp


class DayInline(admin.TabularInline):
    model = ItineraryDay
    extra = 0


@admin.register(Itinerary)
class ItineraryAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "destination", "travellers", "estimated_cost_inr", "is_public")
    list_filter = ("is_public",)
    inlines = [DayInline]


admin.site.register(TripMember)
admin.site.register(GroupExpense)
admin.site.register(ExpenseShare)
admin.site.register(Badge)
admin.site.register(UserBadge)
admin.site.register(TravelStamp)
