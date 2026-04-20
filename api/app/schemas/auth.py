"""Pydantic schemas for authentication endpoints."""

from __future__ import annotations

from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    """Payload accepted by `POST /auth/register`."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=1, max_length=120)
    phone: str | None = Field(default=None, max_length=32)


class LoginRequest(BaseModel):
    """Payload accepted by `POST /auth/login`."""

    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserPublic(BaseModel):
    """Publicly-safe projection of a `User` row (no password hash)."""

    id: int
    email: EmailStr
    display_name: str

    model_config = {"from_attributes": True}


class AuthTokenResponse(BaseModel):
    """Response returned by register/login containing the issued JWT."""

    access_token: str
    token_type: str = "bearer"
    user: UserPublic
