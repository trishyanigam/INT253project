# BEYOND — Discover more. Go further.

A full-stack tourism platform for India connecting travellers with tourism businesses.

## Stack
- **Frontend**: React (Vite) + Tailwind CSS + React Router + Axios + Lucide React
- **Backend**: Django 5 + Django REST Framework + SimpleJWT
- **Database**: MySQL (SQLite fallback for dev via env var)
- **Integrations**: Leaflet + OpenStreetMap, Open-Meteo, Chart.js

## Repository layout
```
beyond/
├── backend/        Django project (beyond_api) + apps (accounts, geo, destinations, marketplace, trips, business, admin_panel)
├── frontend/       React + Vite + Tailwind app
└── README.md
```

## Quick start (development)

### 1. Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # then edit values
python manage.py migrate
python manage.py seed_india   # loads states, UTs, curated destinations
python manage.py createsuperuser
python manage.py runserver
```
API runs at `http://127.0.0.1:8000/api/`.

### 2. Frontend
```powershell
cd frontend
npm install
copy .env.example .env   # VITE_API_BASE=http://127.0.0.1:8000/api
npm run dev
```
App runs at `http://127.0.0.1:5173/`.

### Optional — AI trip planner (Gemini)
BEYOND's trip planner ships with a rule-based engine (no network calls, works offline). To enable the "Draft with AI" option in `/plan`:
1. Grab a free API key at https://aistudio.google.com/app/apikey
2. Set `GEMINI_API_KEY=your-key` in `backend/.env`
3. Restart the backend. The planner UI now shows a Rule-based / AI toggle. If the key is missing or the call fails, BEYOND silently falls back to the rule-based draft and tells you why.

### MySQL
Set these in `backend/.env` to use MySQL:
```
DJANGO_DB=mysql
DB_NAME=beyond
DB_USER=root
DB_PASSWORD=yourpassword
DB_HOST=127.0.0.1
DB_PORT=3306
```
Without these, the backend uses SQLite so you can get running immediately. For MySQL on Windows, install `mysqlclient` wheel from PyPI (already pinned in `requirements.txt`) or use `pymysql` as a drop-in.

## User roles
- **Tourist** — browse, plan trips, book, review.
- **Business** — list hotels/stays/guides/transport/activities, manage bookings, offers.
- **Admin** — verify businesses, moderate reviews, manage platform.

## Project phases (see `docs/PROGRESS.md`)
Phase 1 (done in this scaffold): foundation, design system, cinematic homepage, geo + destination models, seed data, REST API skeleton, JWT auth.

Phases 2–7 build out explore/detail pages, planner, marketplace, dashboards, admin.

## API documentation
Browsable DRF API at `/api/`. Key endpoints:
- `POST /api/auth/register/`
- `POST /api/auth/login/` → `{access, refresh}`
- `GET  /api/destinations/`
- `GET  /api/destinations/{slug}/`
- `GET  /api/states/`
- `GET  /api/listings/`

See `backend/beyond_api/urls.py` for the full router.
