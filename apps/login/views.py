# apps/login/views.py
from django.contrib.auth import authenticate, login, logout
from django.shortcuts import redirect, render

def login_view(request):
    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        password = request.POST.get("password", "")
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect("home:dashboard")
        return render(request, "login/login.html", {"error": "Invalid username or password."})
    return render(request, "login/login.html")

def logout_view(request):
    if request.method == "POST":
        logout(request)
    return redirect("login:login")