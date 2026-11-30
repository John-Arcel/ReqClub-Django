from django.contrib.auth.models import User
from django.db import models
from django.utils import timezone


class RunPost(models.Model):
    RUN_TYPE_CHOICES = [
        ("Social", "Social"),
        ("Training", "Training"),
        ("Tempo", "Tempo"),
        ("Long Run", "Long Run"),
        ("Intervals", "Intervals"),
        ("Race", "Race"),
    ]

    title = models.CharField(max_length=140)
    description = models.TextField(blank=True, help_text="Describe your running meetup.")
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_run_posts",
    )
    run_type = models.CharField(max_length=20, choices=RUN_TYPE_CHOICES, default="Social")
    venue_name = models.CharField(max_length=120)
    route_distance_km = models.DecimalField(
        max_digits=4,
        decimal_places=1,
        help_text="Run distance in km (e.g. 5.0)",
    )
    target_pace = models.CharField(
        max_length=30,
        default="6:00/km",
        help_text="e.g., 5:30/km or Easy Pace",
    )
    date = models.DateField(default=timezone.now)
    start_time = models.TimeField()
    max_runners = models.PositiveIntegerField(default=20)
    participants = models.ManyToManyField(User, related_name="joined_runs", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["date", "start_time"]

    def __str__(self):
        host = self.created_by.username if self.created_by else "Runner"
        return f"{self.title} ({host})"

    @property
    def spots_taken(self):
        return self.participants.count()

    @property
    def is_full(self):
        return self.spots_taken >= self.max_runners

    RUN_TYPE_ICONS = {
        'Social': 'fa-solid fa-people-group',
        'Training': 'fa-solid fa-dumbbell',
        'Tempo': 'fa-solid fa-gauge-high',
        'Long Run': 'fa-solid fa-route',
        'Intervals': 'fa-solid fa-bolt',
        'Race': 'fa-solid fa-trophy',
    }

    # Inside class RunPost(models.Model):
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    @property
    def run_type_icon(self):
        return RUN_TYPE_ICONS.get(self.run_type, 'fa-solid fa-person-running')