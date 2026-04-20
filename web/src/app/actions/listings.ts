"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  ApiError,
  createListingApi,
  deleteListingApi,
  deleteListingImageApi,
  updateListingApi,
  uploadListingImageApi,
} from "@/lib/api";
import type { ListingStatus } from "@/lib/types";

export interface ListingActionState {
  error: string | null;
  listingId?: number;
}

function parsePriceToCents(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("Price is required.");
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) throw new Error("Price must be a positive number.");
  return Math.round(value * 100);
}

function extractImageFiles(formData: FormData): File[] {
  return formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
}

/**
 * Server action backing the "Sell / New listing" form.
 *
 * Creates the listing, optionally uploads any supplied images, then
 * redirects to the new detail page. Runs under the seller's session cookie.
 */
export async function createListingAction(
  _prev: ListingActionState,
  formData: FormData,
): Promise<ListingActionState> {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceRaw = String(formData.get("price") ?? "");
  const categoryIdRaw = String(formData.get("category_id") ?? "");
  const zip = String(formData.get("zip") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();

  if (!title || !categoryIdRaw || !zip || !city) {
    return { error: "Title, category, zip, and city are required." };
  }

  let priceCents: number;
  try {
    priceCents = parsePriceToCents(priceRaw);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Invalid price." };
  }

  let listingId: number;
  try {
    const created = await createListingApi({
      title,
      description,
      price_cents: priceCents,
      category_id: Number(categoryIdRaw),
      zip,
      city,
    });
    listingId = created.id;
    for (const file of extractImageFiles(formData)) {
      await uploadListingImageApi(listingId, file);
    }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Could not create listing." };
  }

  revalidatePath("/browse");
  revalidatePath("/account");
  redirect(`/listings/${listingId}`);
}

/**
 * Update an existing listing's metadata and optionally append new images.
 * Only the owner may perform this action (enforced server-side by FastAPI).
 */
export async function updateListingAction(
  _prev: ListingActionState,
  formData: FormData,
): Promise<ListingActionState> {
  const id = Number(formData.get("listing_id"));
  if (!Number.isFinite(id)) return { error: "Missing listing id." };

  const updates: Record<string, unknown> = {};
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "");
  const priceRaw = String(formData.get("price") ?? "").trim();
  const categoryIdRaw = String(formData.get("category_id") ?? "").trim();
  const zip = String(formData.get("zip") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim() as ListingStatus | "";

  if (title) updates.title = title;
  if (description) updates.description = description;
  if (priceRaw) {
    try {
      updates.price_cents = parsePriceToCents(priceRaw);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Invalid price." };
    }
  }
  if (categoryIdRaw) updates.category_id = Number(categoryIdRaw);
  if (zip) updates.zip = zip;
  if (city) updates.city = city;
  if (status) updates.status = status;

  try {
    if (Object.keys(updates).length > 0) await updateListingApi(id, updates);
    for (const file of extractImageFiles(formData)) {
      await uploadListingImageApi(id, file);
    }
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Could not update listing." };
  }

  revalidatePath("/browse");
  revalidatePath("/account");
  revalidatePath(`/listings/${id}`);
  return { error: null, listingId: id };
}

/** Delete a listing owned by the current user and redirect to `/account`. */
export async function deleteListingAction(formData: FormData): Promise<void> {
  const id = Number(formData.get("listing_id"));
  if (!Number.isFinite(id)) return;
  await deleteListingApi(id);
  revalidatePath("/browse");
  revalidatePath("/account");
  redirect("/account");
}

/** Remove a single image from a listing (owner-only). */
export async function deleteListingImageAction(formData: FormData): Promise<void> {
  const listingId = Number(formData.get("listing_id"));
  const imageId = Number(formData.get("image_id"));
  if (!Number.isFinite(listingId) || !Number.isFinite(imageId)) return;
  await deleteListingImageApi(listingId, imageId);
  revalidatePath(`/listings/${listingId}`);
}

/** Convenience action for the "Mark sold" button on account listings. */
export async function markListingSoldAction(formData: FormData): Promise<void> {
  const id = Number(formData.get("listing_id"));
  if (!Number.isFinite(id)) return;
  await updateListingApi(id, { status: "sold" });
  revalidatePath("/account");
  revalidatePath(`/listings/${id}`);
  revalidatePath("/browse");
}
