# apps/user_settings.html/views.py
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render
from .models import UserSettings

@login_required
def settings_view(request):
    setting, _ = UserSettings.objects.get_or_create(user=request.user)

    if request.method == 'POST':
        setting.dark_mode = request.POST.get('dark_mode') == 'on'
        setting.save()
        return redirect('user_settings:settings')

    return render(request, 'user_settings/user_settings.html', {'settings': setting})