"""Listings CRUD + image upload endpoints."""

from __future__ import annotations

import secrets
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Query,
    Request,
    UploadFile,
    status,
)
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import get_settings
from app.core.database import get_db
from app.deps import get_current_user, get_optional_user
from app.models.category import Category
from app.models.listing import Listing, ListingImage, ListingStatus
from app.models.user import User
from app.schemas.listing import (
    ListingCreate,
    ListingImageOut,
    ListingListOut,
    ListingOut,
    ListingUpdate,
    PaginatedListings,
    SellerContact,
    SellerPublic,
)

router = APIRouter(prefix="/listings", tags=["listings"])

_ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
_MAX_IMAGE_BYTES = 8 * 1024 * 1024
_IMAGE_EXTENSIONS = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


def _image_url(request: Request, file_path: str) -> str:
    """Convert a stored upload filename into a fully-qualified URL."""
    return str(request.base_url).rstrip("/") + f"/uploads/{file_path}"


def _to_list_out(request: Request, listing: Listing) -> ListingListOut:
    """Map a listing row into its compact list projection."""
    thumb = listing.images[0] if listing.images else None
    return ListingListOut(
        id=listing.id,
        title=listing.title,
        price_cents=listing.price_cents,
        zip=listing.zip,
        city=listing.city,
        status=listing.status,
        created_at=listing.created_at,
        category=listing.category,
        thumbnail_url=_image_url(request, thumb.file_path) if thumb else None,
    )


def _to_detail_out(request: Request, listing: Listing, *, include_contact: bool) -> ListingOut:
    """Map a listing row into its full detail projection, gating contact info."""
    contact = (
        SellerContact(email=listing.seller.email, phone=listing.seller.phone)
        if include_contact
        else None
    )
    return ListingOut(
        id=listing.id,
        title=listing.title,
        description=listing.description,
        price_cents=listing.price_cents,
        zip=listing.zip,
        city=listing.city,
        status=listing.status,
        created_at=listing.created_at,
        updated_at=listing.updated_at,
        category=listing.category,
        seller=SellerPublic.model_validate(listing.seller),
        images=[
            ListingImageOut(id=i.id, url=_image_url(request, i.file_path), sort_order=i.sort_order)
            for i in listing.images
        ],
        contact=contact,
    )


def _load_listing_or_404(db: Session, listing_id: int) -> Listing:
    """Fetch a listing with its relationships eagerly loaded, or 404."""
    stmt = (
        select(Listing)
        .where(Listing.id == listing_id)
        .options(
            selectinload(Listing.images),
            selectinload(Listing.category),
            selectinload(Listing.seller),
        )
    )
    listing = db.scalar(stmt)
    if listing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found")
    return listing


@router.get("", response_model=PaginatedListings)
def list_listings(
    request: Request,
    db: Session = Depends(get_db),
    q: str | None = Query(default=None, description="Full-text search across title/description"),
    category: str | None = Query(default=None, description="Category slug"),
    zip: str | None = Query(default=None, description="Exact zip code match"),
    city: str | None = Query(default=None, description="Case-insensitive city match"),
    mine: bool = Query(default=False, description="If true, only return the caller's listings"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=24, ge=1, le=100),
    current: User | None = Depends(get_optional_user),
) -> PaginatedListings:
    """Search listings with optional filters and pagination."""
    stmt = (
        select(Listing)
        .join(Listing.category)
        .options(
            selectinload(Listing.images),
            selectinload(Listing.category),
        )
    )
    if mine:
        if current is None:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
        stmt = stmt.where(Listing.seller_id == current.id)
    else:
        stmt = stmt.where(Listing.status == ListingStatus.ACTIVE)

    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where((Listing.title.ilike(like)) | (Listing.description.ilike(like)))
    if category:
        stmt = stmt.where(Category.slug == category)
    if zip:
        stmt = stmt.where(Listing.zip == zip.strip())
    if city:
        stmt = stmt.where(func.lower(Listing.city) == city.strip().lower())

    total = db.scalar(select(func.count()).select_from(stmt.order_by(None).subquery())) or 0
    rows = db.scalars(
        stmt.order_by(Listing.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    ).all()
    return PaginatedListings(
        items=[_to_list_out(request, r) for r in rows],
        total=int(total),
        page=page,
        page_size=page_size,
    )


@router.get("/{listing_id}", response_model=ListingOut)
def get_listing(
    listing_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current: User | None = Depends(get_optional_user),
) -> ListingOut:
    """Return full details for a listing; contact info only to signed-in users."""
    listing = _load_listing_or_404(db, listing_id)
    return _to_detail_out(request, listing, include_contact=current is not None)


@router.post("", response_model=ListingOut, status_code=status.HTTP_201_CREATED)
def create_listing(
    payload: ListingCreate,
    request: Request,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
) -> ListingOut:
    """Create a new listing owned by the authenticated user."""
    if db.get(Category, payload.category_id) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Unknown category")
    listing = Listing(
        seller_id=current.id,
        category_id=payload.category_id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        price_cents=payload.price_cents,
        zip=payload.zip.strip(),
        city=payload.city.strip(),
    )
    db.add(listing)
    db.commit()
    listing = _load_listing_or_404(db, listing.id)
    return _to_detail_out(request, listing, include_contact=True)


@router.patch("/{listing_id}", response_model=ListingOut)
def update_listing(
    listing_id: int,
    payload: ListingUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
) -> ListingOut:
    """Partially update a listing; only the owner may modify."""
    listing = _load_listing_or_404(db, listing_id)
    if listing.seller_id != current.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Not your listing")
    updates = payload.model_dump(exclude_unset=True)
    if "category_id" in updates and db.get(Category, updates["category_id"]) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Unknown category")
    for field, value in updates.items():
        setattr(listing, field, value)
    db.commit()
    listing = _load_listing_or_404(db, listing_id)
    return _to_detail_out(request, listing, include_contact=True)


@router.delete("/{listing_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
) -> None:
    """Permanently delete a listing and all of its uploaded images."""
    listing = _load_listing_or_404(db, listing_id)
    if listing.seller_id != current.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Not your listing")
    upload_root = get_settings().upload_path
    for image in listing.images:
        _safe_unlink(upload_root / image.file_path)
    db.delete(listing)
    db.commit()


@router.post("/{listing_id}/images", response_model=ListingImageOut, status_code=status.HTTP_201_CREATED)
async def upload_listing_image(
    listing_id: int,
    request: Request,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
) -> ListingImageOut:
    """Upload a single image for a listing (owner-only)."""
    listing = _load_listing_or_404(db, listing_id)
    if listing.seller_id != current.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Not your listing")
    if file.content_type not in _ALLOWED_IMAGE_TYPES:
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Unsupported image type")
    contents = await file.read()
    if len(contents) > _MAX_IMAGE_BYTES:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Image too large")

    upload_root = get_settings().upload_path
    upload_root.mkdir(parents=True, exist_ok=True)
    ext = _IMAGE_EXTENSIONS[file.content_type]
    filename = f"listing_{listing_id}_{secrets.token_urlsafe(12)}{ext}"
    (upload_root / filename).write_bytes(contents)

    next_order = (max((img.sort_order for img in listing.images), default=-1)) + 1
    image = ListingImage(listing_id=listing_id, file_path=filename, sort_order=next_order)
    db.add(image)
    db.commit()
    db.refresh(image)
    return ListingImageOut(id=image.id, url=_image_url(request, filename), sort_order=image.sort_order)


@router.delete("/{listing_id}/images/{image_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_listing_image(
    listing_id: int,
    image_id: int,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
) -> None:
    """Delete a single image from a listing (owner-only)."""
    listing = _load_listing_or_404(db, listing_id)
    if listing.seller_id != current.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Not your listing")
    image = next((i for i in listing.images if i.id == image_id), None)
    if image is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Image not found")
    _safe_unlink(get_settings().upload_path / image.file_path)
    db.delete(image)
    db.commit()


def _safe_unlink(path: Path) -> None:
    """Delete a file from disk, swallowing FileNotFoundError."""
    try:
        path.unlink()
    except FileNotFoundError:
        pass
