def dark_mode(request):
    from .models import UserSettings

    if request.user.is_authenticated:
        setting, _ = UserSettings.objects.get_or_create(user=request.user)
        return {'is_dark_mode': setting.dark_mode}

    return {'is_dark_mode': False}