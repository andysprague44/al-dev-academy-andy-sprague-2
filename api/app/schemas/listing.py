"""Pydantic schemas for listings and related resources."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.models.listing import ListingStatus
from app.schemas.category import CategoryOut


class SellerPublic(BaseModel):
    """Non-sensitive seller info shown on listing cards."""

    id: int
    display_name: str

    model_config = {"from_attributes": True}


class SellerContact(BaseModel):
    """Contact details returned only to authenticated buyers."""

    email: EmailStr
    phone: str | None = None


class ListingImageOut(BaseModel):
    """A single listing image with a web-accessible URL."""

    id: int
    url: str
    sort_order: int


class ListingCreate(BaseModel):
    """Payload accepted by `POST /listings`."""

    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=5000)
    price_cents: int = Field(ge=0, le=10_000_000)
    category_id: int
    zip: str = Field(min_length=3, max_length=16)
    city: str = Field(min_length=1, max_length=120)


class ListingUpdate(BaseModel):
    """Payload accepted by `PATCH /listings/{id}`; all fields optional."""

    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    price_cents: int | None = Field(default=None, ge=0, le=10_000_000)
    category_id: int | None = None
    zip: str | None = Field(default=None, min_length=3, max_length=16)
    city: str | None = Field(default=None, min_length=1, max_length=120)
    status: ListingStatus | None = None


class ListingListOut(BaseModel):
    """Compact listing projection used in grid/list views."""

    id: int
    title: str
    price_cents: int
    zip: str
    city: str
    status: ListingStatus
    created_at: datetime
    category: CategoryOut
    thumbnail_url: str | None = None


class ListingOut(BaseModel):
    """Full listing projection used on the detail page."""

    id: int
    title: str
    description: str
    price_cents: int
    zip: str
    city: str
    status: ListingStatus
    created_at: datetime
    updated_at: datetime
    category: CategoryOut
    seller: SellerPublic
    images: list[ListingImageOut]
    contact: SellerContact | None = None


class PaginatedListings(BaseModel):
    """Envelope returned by `GET /listings`."""

    items: list[ListingListOut]
    total: int
    page: int
    page_size: int
