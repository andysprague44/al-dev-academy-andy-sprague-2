# Neighborly Kids — Local Marketplace

A mobile-first local marketplace for buying and selling gently-used kids items
(bikes, trampolines, strollers, etc.). Stack:

- **`web/`** — Next.js 16 + TypeScript + Tailwind v4 (App Router, server components + server actions)
- **`api/`** — Python 3 + FastAPI + SQLAlchemy 2 + Alembic
- **PostgreSQL** — run locally via Homebrew (no Docker)

## One-time local setup

Prereqs: macOS with [Homebrew](https://brew.sh/), Node 20+, Python 3.11+ (3.14 works).

### 1. Start Postgres and create the database

```bash
brew install postgresql@15                # skip if already installed
brew services start postgresql@15

psql -d postgres -c "CREATE ROLE kids_marketplace_user WITH LOGIN PASSWORD 'kids_marketplace_pw';"
psql -d postgres -c "CREATE DATABASE kids_marketplace OWNER kids_marketplace_user;"
psql -d kids_marketplace -c "GRANT ALL ON SCHEMA public TO kids_marketplace_user;"
```

### 2. Configure environment

```bash
cp .env.example .env                      # repo-root env (used by the API)
```

The web app has its own `web/.env.local` pre-configured to point at
`http://127.0.0.1:8000`.

### 3. Install API dependencies (virtualenv)

```bash
cd api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head                      # creates tables + seeds categories
```

### 4. Install web dependencies

```bash
cd ../web
npm install
```

## Run locally

Open two terminals.

**API** (`http://localhost:8000`):

```bash
cd api
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

**Web** (`http://localhost:3000`):

```bash
cd web
npm run dev
```

To test on a real phone over LAN, bind the Next dev server to your local IP:

```bash
cd web
npm run dev -- --hostname 0.0.0.0
# then open http://<your-mac-ip>:3000 on the phone (same Wi-Fi)
```

## Smoke test

1. `curl http://localhost:8000/health` → `{"status":"ok"}`.
2. `curl http://localhost:8000/categories` returns the seeded category list.
3. Open `http://localhost:3000` — the landing page loads with category chips and live listings.
4. Register at `/register`, post a listing at `/sell/new` (pick a photo), open it at `/listings/<id>`. Log out, reload the detail page — contact info hides.
5. Run `npm run build` in `web/` to confirm the full production build passes.

## Project layout

```
api/
  app/
    core/        # config, database session, security helpers
    models/      # SQLAlchemy ORM models
    routers/    # FastAPI routers (auth, categories, listings)
    schemas/     # Pydantic request/response models
    deps.py      # auth dependencies
    main.py      # FastAPI entrypoint
  alembic/       # migrations (schema + category seed)
  uploads/       # user-uploaded listing images (git-ignored)
  requirements.txt
web/
  src/
    app/         # Next.js App Router pages + server actions
    components/  # reusable UI
    lib/         # API client, session, types, format helpers
docs/
  local-kids-marketplace-plan.md
```

## Scope (v1)

- Browsing, searching, and filtering by category / zip / city
- Email + password auth with JWTs stored in HttpOnly cookies
- Create / edit / delete listings with multi-image upload (8MB each)
- Signed-in buyers see seller contact info; anonymous visitors are prompted to sign in
- Mobile-first UX: bottom tab bar, filter bottom sheet, camera-enabled image picker

Explicitly **out of scope** for v1: in-app payments, messaging, maps/geocoding,
social login, native mobile apps, deployment / CI-CD. See
[`docs/local-kids-marketplace-plan.md`](docs/local-kids-marketplace-plan.md).
