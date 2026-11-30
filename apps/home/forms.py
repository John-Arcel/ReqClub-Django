from django import forms
from .models import RunPost


class RunPostForm(forms.ModelForm):
    latitude = forms.FloatField(required=False, widget=forms.HiddenInput())
    longitude = forms.FloatField(required=False, widget=forms.HiddenInput())

    class Meta:
        model = RunPost
        fields = [
            'title',
            'run_type',
            'description',
            'venue_name',
            'latitude',
            'longitude',
            'route_distance_km',
            'target_pace',
            'date',
            'start_time',
            'max_runners',
        ]