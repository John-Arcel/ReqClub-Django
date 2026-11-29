from django.contrib import admin
from .models import RunPost


@admin.register(RunPost)
class RunPostAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "created_by",
        "run_type",
        "date",
        "start_time",
        "target_pace",
        "route_distance_km",
        "max_runners",
    )

    list_filter = ("date", "run_type")

    search_fields = (
        "title",
        "description",
        "venue_name",
        "created_by__username",
    )

    readonly_fields = ("created_at",)