# apps/register/views.py
from django.contrib.auth.models import User
from django.shortcuts import redirect, render

def register_view(request):
    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        password = request.POST.get("password", "")
        if not username or not password:
            return render(request, "register/register.html", {"error": "Username and password are required."})
        if User.objects.filter(username=username).exists():
            return render(request, "register/register.html", {"error": "Username already exists."})
        User.objects.create_user(username=username, password=password)
        return redirect("login:login")
    return render(request, "register/register.html")