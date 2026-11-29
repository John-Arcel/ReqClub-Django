from datetime import datetime, timedelta
from itertools import groupby
from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from apps.profile.models import Profile
from .forms import RunPostForm
from .models import RunPost


def _get_home_context(request, form=None, open_create_modal=False):
    today = timezone.localdate()

    date_str = request.GET.get("date")
    if date_str:
        try:
            selected_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            selected_date = today
    else:
        selected_date = today

    date_strip = [
        {
            "full_date": (today + timedelta(days=i)).strftime("%Y-%m-%d"),
            "day_name": (today + timedelta(days=i)).strftime("%a").upper(),
            "day_number": (today + timedelta(days=i)).strftime("%d"),
            "is_selected": (today + timedelta(days=i)) == selected_date,
        }
        for i in range(7)
    ]

    active_tab = "my_runs" if request.GET.get("tab") == "my_runs" else "meets"

    runs_qs = (
        RunPost.objects.select_related("created_by", "created_by__profile")
        .prefetch_related("participants__profile")
        .filter(date=selected_date)
    )

    if active_tab == "my_runs":
        if request.user.is_authenticated:
            runs_qs = runs_qs.filter(Q(created_by=request.user) | Q(participants=request.user)).distinct()
        else:
            runs_qs = runs_qs.none()

    search_query = request.GET.get("q", "").strip()
    if search_query:
        runs_qs = runs_qs.filter(
            Q(title__icontains=search_query)
            | Q(venue_name__icontains=search_query)
            | Q(target_pace__icontains=search_query)
            | Q(created_by__username__icontains=search_query)
            | Q(created_by__profile__full_name__icontains=search_query)
        )

    run_type_filter = request.GET.get("type", "").strip()
    if run_type_filter:
        runs_qs = runs_qs.filter(run_type__iexact=run_type_filter)

    runs_qs = runs_qs.order_by("start_time")

    grouped_runs = []
    for start_time, items in groupby(runs_qs, key=lambda x: x.start_time):
        posts_list = list(items)
        grouped_runs.append(
            {
                "time_label": start_time.strftime("%I:%M %p").lstrip("0"),
                "count": len(posts_list),
                "posts": posts_list,
            }
        )

    if form is None:
        form = RunPostForm(initial={"date": selected_date})

    return {
        "date_strip": date_strip,
        "selected_date": selected_date.strftime("%Y-%m-%d"),
        "grouped_runs": grouped_runs,
        "search_query": search_query,
        "run_type_filter": run_type_filter,
        "active_tab": active_tab,
        "run_types": [choice[0] for choice in RunPost.RUN_TYPE_CHOICES],
        "total_runs_today": runs_qs.count(),
        "form": form,
        "open_create_modal": open_create_modal,
    }


def home_dashboard(request):
    open_modal = request.GET.get("create") == "1"
    context = _get_home_context(request, open_create_modal=open_modal)
    return render(request, "home/home.html", context)


@login_required
def toggle_join_run(request, run_id):
    if request.method == "POST":
        run_post = get_object_or_404(RunPost, id=run_id)
        Profile.objects.get_or_create(user=request.user)
        if run_post.created_by != request.user:
            if request.user in run_post.participants.all():
                run_post.participants.remove(request.user)
            elif not run_post.is_full:
                run_post.participants.add(request.user)

    return redirect(request.META.get("HTTP_REFERER", "home:home"))


@login_required
def create_run(request):
    if request.method == "POST":
        form = RunPostForm(request.POST)
        if form.is_valid():
            Profile.objects.get_or_create(user=request.user)
            run_post = form.save(commit=False)
            run_post.created_by = request.user
            run_post.save()
            run_post.participants.add(request.user)
            return redirect(f"{reverse('home:home')}?date={run_post.date.strftime('%Y-%m-%d')}")

        context = _get_home_context(request, form=form, open_create_modal=True)
        return render(request, "home/home.html", context)

    return redirect(f"{reverse('home:home')}?create=1")