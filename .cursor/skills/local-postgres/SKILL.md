---
name: local-postgres
description: Homebrew-managed local PostgreSQL workflow for this repo (no Docker). Use when installing, starting, resetting, or inspecting the local database.
---

# Local PostgreSQL (Homebrew, no Docker)

## Install & start

```bash
brew install postgresql@15
brew services start postgresql@15
```

The repo is pinned to Postgres 15. The Homebrew service manages startup; it auto-starts at login once enabled.

## Database + role for this project

Matches `.env.example`:

- database: `kids_marketplace`
- role:     `kids_marketplace_user` / `kids_marketplace_pw`
- host:     `localhost:5432`

```bash
psql -d postgres -c "CREATE ROLE kids_marketplace_user WITH LOGIN PASSWORD 'kids_marketplace_pw';"
psql -d postgres -c "CREATE DATABASE kids_marketplace OWNER kids_marketplace_user;"
psql -d kids_marketplace -c "GRANT ALL ON SCHEMA public TO kids_marketplace_user;"
```

## Common operations

```bash
# connect as the app user
PGPASSWORD=kids_marketplace_pw psql -h localhost -U kids_marketplace_user -d kids_marketplace

# check service + port
brew services info postgresql@15
pg_isready -h localhost -p 5432

# tail Homebrew's Postgres log
tail -f "$(brew --prefix)"/var/log/postgresql@15.log
```

## Reset the database

```bash
brew services stop postgresql@15
psql -d postgres -c "DROP DATABASE IF EXISTS kids_marketplace;"
psql -d postgres -c "CREATE DATABASE kids_marketplace OWNER kids_marketplace_user;"
cd api && source .venv/bin/activate && alembic upgrade head
```

## Rules

- Never commit real passwords. `.env` is git-ignored; only `.env.example` is checked in.
- Do **not** introduce Docker / docker-compose for local DB. Homebrew services only.
- All schema changes go through Alembic (see `fastapi-service` skill).
