"""Runtime configuration loaded from environment variables.

Uses pydantic-settings so values can be provided via a local `.env` file
(loaded once at import time) or real process env vars in deployed
environments. All configuration lives in a single `Settings` singleton
exposed via `get_settings()`.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

API_DIR = Path(__file__).resolve().parent.parent.parent
REPO_ROOT = API_DIR.parent


class Settings(BaseSettings):
    """Typed container for all API configuration values."""

    model_config = SettingsConfigDict(
        env_file=(REPO_ROOT / ".env", API_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = Field(
        default="postgresql+psycopg://kids_marketplace_user:kids_marketplace_pw@localhost:5432/kids_marketplace",
        alias="DATABASE_URL",
    )
    jwt_secret: str = Field(default="change-me-in-local-env", alias="JWT_SECRET")
    jwt_alg: str = Field(default="HS256", alias="JWT_ALG")
    jwt_expires_minutes: int = Field(default=60 * 24 * 7, alias="JWT_EXPIRES_MINUTES")
    web_origin: str = Field(default="http://localhost:3000", alias="WEB_ORIGIN")
    upload_dir: str = Field(default="uploads", alias="UPLOAD_DIR")

    @property
    def upload_path(self) -> Path:
        """Absolute path to the directory holding uploaded listing images."""
        return (API_DIR / self.upload_dir).resolve()


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return the cached `Settings` singleton for this process."""
    return Settings()
