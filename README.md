# ReqClub

**ReqClub** is a community running meetup web application built with Django. Runners can discover daily group runs, create and host new meetups with interactive map pins, join or leave runs, customize their runner profile, and toggle global Dark Mode.

---

## Features

- **Authentication (`apps/login`, `apps/register`)**: Account registration, login, and logout backed by Django authentication.
- **Runs Dashboard (`apps/home`)**:
  - **7-Day Date Strip & Time-Slot Feed**: Browse runs organized chronologically by date and collapsible start-time groups.
  - **Meets / Joined & Hosted Tabs**: Switch between all upcoming meets and runs you host or have joined.
  - **Search & Run Type Filters**: Filter meets by run title, venue, pace, host name, or run category.
  - **Create Run Modal**: Structured 3-section form (**Run Details**, **Meeting Spot**, **Pace & Schedule**) with interactive Run Type cards (`Social`, `Training`, `Tempo`, `Long Run`, `Intervals`, `Race`).
  - **Interactive Map Pinning (Leaflet)**: Search places via OpenStreetMap Nominatim, use browser geolocation, or click/drag a pin directly on Esri World Street Map tiles to auto-fill the meeting address and save coordinates.
  - **Map-Header Run Cards & Detail Modal**: Each card displays a pinned location preview, host avatar & name overlay, inline pace/distance pills, run type icon, capacity badge, and quick Join/Leave actions, plus a **View Pin** OpenStreetMap link in the detail modal.
- **Runner Profile (`apps/profile`)**: Clickable circular avatar with instant live preview, image upload (`MEDIA_URL`), name, and bio synced to hosted run cards and participant lists.
- **Global Dark Mode (`apps/user_settings`)**: Per-user dark mode preference persisted in the database and applied across all pages, modals, and map views.

---

## Tech Stack

- **Backend**: Python 3.13, Django
- **Database**: PostgreSQL (configured via `DATABASE_URL`)
- **Frontend**: Django Templates, Tailwind CSS (CDN), Font Awesome 6, Vanilla JavaScript
- **Maps & Geocoding**: Leaflet `1.9.4`, Esri World Street Map tiles, OpenStreetMap Nominatim (proxied via Django views)

---

## Project Structure

```text
ReqClub App/
├── config/                  # Django project settings, root URLs, WSGI/ASGI
├── apps/
│   ├── login/               # Sign-in and logout views/forms
│   ├── register/            # User registration slice
│   ├── home/                # Run feed, create run, join/leave, map search APIs
│   ├── profile/             # Runner profile & avatar upload
│   └── user_settings/       # Dark mode preference & context processor
├── templates/
│   ├── shared/              # Shared navbar partial
│   ├── login/               # Login template
│   ├── register/            # Register template
│   ├── home/                # Dashboard, modals, and card/form partials
│   ├── profile/             # Profile edit template
│   └── user_settings/       # Settings template
├── static/
│   ├── css/                 # Page-specific & shared dark_mode.css stylesheets
│   └── js/                  # Modal, feed, profile preview, and Leaflet map scripts
└── media/                   # Uploaded user profile pictures (MEDIA_ROOT)
