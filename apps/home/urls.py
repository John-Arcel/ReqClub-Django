from django.urls import path
from . import views

app_name = 'home'

urlpatterns = [
    path('', views.home_dashboard, name='dashboard'),
    path('create-run/', views.create_run, name='create_run'),
    path('runs/<int:run_id>/toggle-join/', views.toggle_join_run, name='toggle_join_run'),
    path('api/reverse-geocode/', views.reverse_geocode, name='reverse_geocode'),
    path('api/place-search/', views.place_search, name='place_search'),
]