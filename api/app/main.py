"""FastAPI application entrypoint."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.routers import auth, categories, listings


def create_app() -> FastAPI:
    """Build and configure the FastAPI application.

    Kept as a factory so tests can construct an isolated app instance with
    overridden dependencies if needed.
    """
    settings = get_settings()
    app = FastAPI(title="Kids Marketplace API", version="0.1.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.web_origin],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    settings.upload_path.mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=settings.upload_path), name="uploads")

    app.include_router(auth.router)
    app.include_router(categories.router)
    app.include_router(listings.router)

    @app.get("/health", tags=["meta"])
    def health() -> dict[str, str]:
        """Liveness probe used by smoke tests and uptime checks."""
        return {"status": "ok"}

    return app


app = create_app()
