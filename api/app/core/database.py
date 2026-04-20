"""SQLAlchemy engine/session wiring and declarative Base.

Exposes a FastAPI-friendly `get_db()` dependency that yields a transactional
session scoped to a single request.
"""

from __future__ import annotations

from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import get_settings

_settings = get_settings()

engine = create_engine(_settings.database_url, pool_pre_ping=True, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


class Base(DeclarativeBase):
    """Shared declarative base for all ORM models."""


def get_db() -> Iterator[Session]:
    """Yield a SQLAlchemy session for the duration of a request.

    Guarantees the session is always closed, even on exceptions, and rolls
    back any uncommitted work so request handlers do not leak transactions.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
