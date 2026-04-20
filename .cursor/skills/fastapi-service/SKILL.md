---
name: fastapi-service
description: Conventions for the `api/` FastAPI service (SQLAlchemy 2 + Alembic + JWT). Use when adding endpoints, models, migrations, or background behaviour to the API.
---

# FastAPI Service Conventions (api/)

## Stack

- Python 3.11+ (3.14 verified). Always work inside `api/.venv`.
- FastAPI + Pydantic v2 + SQLAlchemy 2 (declarative mapped) + Alembic
- Postgres driver: `psycopg[binary]` (v3). Password hashing: `bcrypt` directly (no passlib). JWT: `python-jose`.

## Running

```bash
cd api
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

Environment is loaded from the repo-root `.env` (see `.env.example`). `DATABASE_URL` uses the `postgresql+psycopg://` driver prefix.

## Code layout

- `app/core/config.py` — `Settings` via `pydantic-settings`, accessed through `get_settings()`.
- `app/core/database.py` — engine/session, `Base`, and the `get_db()` FastAPI dependency.
- `app/core/security.py` — `hash_password`, `verify_password`, `create_access_token`, `decode_token`.
- `app/models/*.py` — one ORM model per file; re-exported from `app/models/__init__.py`.
- `app/schemas/*.py` — Pydantic request/response models; mirror the ORM structure.
- `app/routers/*.py` — one router per resource; mounted from `app/main.py`.
- `app/deps.py` — shared dependencies (`get_current_user`, `get_optional_user`).

## Conventions

1. Every new endpoint has a Pydantic response model (`response_model=...`) and a concise docstring.
2. Ownership checks happen in the router **before** any write — compare `obj.seller_id` to `current.id` and raise 403.
3. Eager-load relationships with `selectinload(...)` when returning nested shapes to avoid N+1.
4. Money is stored as integer cents (`price_cents`). Never floats.
5. Enums use `sqlalchemy.Enum` named explicitly (`SAEnum(..., name="...")`).
6. Uploaded files land in `get_settings().upload_path`. Validate content-type against an allow-list and cap size.

## Migrations

```bash
alembic revision --autogenerate -m "<description>"   # check the diff before committing
alembic upgrade head
alembic downgrade -1                                    # rollback one step locally
```

- `alembic/env.py` already imports the app's `Base` and reads `DATABASE_URL` from `Settings`.
- Seed data lives in its own Alembic revision (see `seed_categories.py` for the pattern).

## Auth quick reference

- `POST /auth/register` + `POST /auth/login` return `{ access_token, token_type, user }`.
- Clients attach `Authorization: Bearer <token>` on protected routes.
- Endpoints that optionally personalize use `Depends(get_optional_user)` (returns `None` when unauthenticated).
