"""Pydantic schemas for categories."""

from __future__ import annotations

from pydantic import BaseModel


class CategoryOut(BaseModel):
    """Category projection returned by `GET /categories`."""

    id: int
    slug: str
    name: str

    model_config = {"from_attributes": True}
