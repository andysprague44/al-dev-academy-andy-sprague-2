# Feature Implementation Plan

**Overall Progress:** `100%`

## TLDR
Build a minimal, **mobile-first** local marketplace web app for selling used kids items (bikes, trampolines, strollers, etc.). Buyers browse/search listings by category and zip code; sellers sign in and create listings with photos, price, and contact info. UI is designed for a phone in portrait first, then progressively enhanced for tablet/desktop. Scope is intentionally narrow: no in-app payments, no in-app messaging, no maps — v1 just reveals seller contact info to signed-in buyers.

Stack (per `tech-stack` skill): Next.js + TypeScript (`web/`), Python FastAPI (`api/`), local PostgreSQL via Homebrew, no Docker.

## Critical Decisions
- **Mobile-first UX**: design and build every page at 360–414px width first; use Tailwind's default mobile-first breakpoints (`sm:`, `md:`, `lg:`) only to enhance for wider screens. Touch targets ≥ 44px, sticky bottom action bars for primary CTAs, thumb-reachable navigation.
- **Responsive layout primitives**: single-column on mobile, 2-col at `sm`, 3–4 col at `md/lg` for listing grids. Filters collapse into a bottom-sheet drawer on mobile, inline sidebar on desktop.
- **Image capture on mobile**: file inputs use `accept="image/*"` and `capture="environment"` so sellers can shoot photos straight from their phone camera.
- **PWA-ready basics**: add `manifest.webmanifest`, theme color, and proper viewport meta so the app installs cleanly to a home screen (full service worker deferred).
- **Performance budget for mobile**: use `next/image` with responsive `sizes`, lazy-load below-fold images, keep initial JS small (avoid heavy client components), target LCP < 2.5s on a throttled 4G profile.
- **Auth**: email + password with JWT (FastAPI issues, Next.js stores in HTTP-only cookie) — simplest path to gated actions without a third-party provider.
- **Images**: uploaded to local filesystem under `api/uploads/` and served by FastAPI static mount — avoids cloud storage dependency for v1.
- **Location**: free-text zip code on each listing, filterable by exact zip or city string — no geocoding/radius in v1.
- **Categories**: fixed seed list (Bikes, Trampolines, Strollers, Toys, Clothing, Furniture, Sports, Other) — seeded via Alembic migration.
- **Buyer/seller contact**: listing shows seller name + email/phone only to signed-in users — defers messaging system.
- **Payments & shipping**: explicitly out of scope; items are local pickup only.
- **Migrations**: Alembic for all schema changes.
- **Styling**: Tailwind CSS via Next.js scaffold — modern default, minimal setup, mobile-first by design.

## Tasks:

- [x] 🟩 **Step 1: Preflight & Repo Prep**
  - [x] 🟩 Verify `node`, `npm`, `python3`, `pip`, `brew` are installed
  - [x] 🟩 Confirm repo root is empty aside from `README.md`, `LICENSE`, `.git/`, `.gitignore`, `.cursor/`, `.vscode/`, `images/`
  - [x] 🟩 Extend root `.gitignore` with Next.js, FastAPI, and `.venv/` entries

- [x] 🟩 **Step 2: Local PostgreSQL Setup (Homebrew, no Docker)**
  - [x] 🟩 `brew services start postgresql@15` (pg@15 already installed locally)
  - [x] 🟩 Create DB role + database (`kids_marketplace`, `kids_marketplace_user`)
  - [x] 🟩 Document `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL` in `.env.example`

- [x] 🟩 **Step 3: Scaffold API (`api/`, FastAPI + Alembic + SQLAlchemy)**
  - [x] 🟩 Create `api/.venv` and `requirements.txt` (fastapi, uvicorn, sqlalchemy, psycopg[binary], alembic, pydantic, bcrypt, python-jose, python-multipart)
  - [x] 🟩 Add `GET /health` endpoint
  - [x] 🟩 Read `DATABASE_URL` from env; wire SQLAlchemy engine + session
  - [x] 🟩 Initialize Alembic and generate initial migration

- [x] 🟩 **Step 4: Data Model & Migrations**
  - [x] 🟩 `users` (id, email unique, password_hash, display_name, phone, created_at)
  - [x] 🟩 `categories` (id, slug unique, name) seeded with fixed list
  - [x] 🟩 `listings` (id, seller_id FK, title, description, price_cents, category_id FK, zip, city, status, created_at, updated_at)
  - [x] 🟩 `listing_images` (id, listing_id FK, file_path, sort_order)
  - [x] 🟩 Run migrations against local Postgres

- [x] 🟩 **Step 5: API Endpoints**
  - [x] 🟩 `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (JWT)
  - [x] 🟩 `GET /categories`
  - [x] 🟩 `GET /listings` with filters: `q`, `category`, `zip`, `city`, pagination, `mine`
  - [x] 🟩 `GET /listings/{id}`
  - [x] 🟩 `POST /listings` (auth), `PATCH /listings/{id}` (owner), `DELETE /listings/{id}` (owner)
  - [x] 🟩 `POST /listings/{id}/images` multipart upload; `DELETE /listings/{id}/images/{image_id}`
  - [x] 🟩 Mount `/uploads` static files
  - [x] 🟩 Enable CORS for `http://localhost:3000`

- [x] 🟩 **Step 6: Scaffold Web App (`web/`, Next.js + TypeScript + Tailwind, mobile-first)**
  - [x] 🟩 `create-next-app` with App Router, TypeScript, Tailwind v4, ESLint — no `.js`/`.jsx` sources
  - [x] 🟩 Configure `<meta name="viewport">` with `width=device-width, initial-scale=1, viewport-fit=cover`
  - [x] 🟩 Add `manifest.webmanifest`, theme color, and `apple-mobile-web-app` metadata
  - [x] 🟩 Mobile-first layout shell: sticky top bar + fixed bottom tab bar (Browse / Sell / Account) that becomes inline top-nav at `md:`
  - [x] 🟩 Typed API client (`web/src/lib/api.ts`) reading `API_URL` / `NEXT_PUBLIC_API_URL`
  - [x] 🟩 HttpOnly cookie session helpers (`web/src/lib/session.ts`) + server-action login/logout
  - [x] 🟩 Reusable components: `CategoryChips` (horizontal scroll), `FiltersSheet` (bottom sheet), `Gallery` (swipeable), `ListingCard`/`ListingGrid`, `ListingForm`

- [x] 🟩 **Step 7: Web Pages & UX (mobile-first, progressively enhanced)**
  - [x] 🟩 `/` — hero + horizontally scrollable category chips + featured listings (2-col mobile → 4-col `lg`)
  - [x] 🟩 `/browse` — filter button opens bottom-sheet on mobile, category chip quick-filter, pagination
  - [x] 🟩 `/listings/[id]` — swipeable photo gallery, description, sticky bottom "Sign in to contact" CTA when anon
  - [x] 🟩 `/login`, `/register` — single-column forms, large inputs, `inputMode`/`autoComplete` for mobile keyboards
  - [x] 🟩 `/sell/new`, `/sell/[id]/edit` — camera-enabled image picker (`capture="environment"`), per-image delete, danger zone
  - [x] 🟩 `/account` — my listings list with thumbnail rows, edit link, mark-sold action, sign out
  - [x] 🟩 Verified full-production build succeeds and server-rendered pages return HTML with live API data

- [x] 🟩 **Step 8: Local Run Wiring & Smoke Test**
  - [x] 🟩 Root `README.md`: macOS Postgres setup, API run (`.venv` + `uvicorn`), web run (`npm run dev`, LAN note), env var summary
  - [x] 🟩 Smoke test: API `/health` returns 200; `/categories` returns 8 seeded entries
  - [x] 🟩 End-to-end API: register → login → create listing → upload image → browse → detail (contact gated) → patch → delete → 404
  - [x] 🟩 Web smoke: `npm run build` passes; `/`, `/browse`, `/listings/[id]` render HTML with live API data and `next/image`-optimized thumbnails
  - [ ] 🟥 (Manual, deferred to human) Lighthouse mobile ≥ 90 on `/` and `/browse`, phone-over-LAN check, camera upload on device

- [x] 🟩 **Step 9: Add `.cursor/skills` for New Tech**
  - [x] 🟩 `nextjs-app` — concise conventions for App Router + TS + Tailwind, **mobile-first rules** (breakpoints, touch targets, `next/image` sizes, viewport meta)
  - [x] 🟩 `fastapi-service` — concise conventions for FastAPI + SQLAlchemy + Alembic
  - [x] 🟩 `local-postgres` — concise Homebrew Postgres workflow

## Out of Scope (v1)
- Payments, escrow, shipping
- In-app messaging / notifications
- Maps, geocoding, radius search
- Social login
- Native mobile app (iOS/Android) — web app is mobile-first and PWA-installable instead
- Full offline support / service worker (PWA basics only)
- Deployment / CI-CD (capture as follow-up)
