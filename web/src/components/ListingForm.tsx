"use client";

import { useActionState } from "react";

import {
  createListingAction,
  updateListingAction,
  type ListingActionState,
} from "@/app/actions/listings";
import { AuthFormFeedback } from "@/components/AuthFormFeedback";
import type { Category, ListingDetail } from "@/lib/types";

interface ListingFormProps {
  categories: Category[];
  mode: "create" | "edit";
  listing?: ListingDetail;
}

const initialState: ListingActionState = { error: null };

/**
 * Unified form used by "Sell new" and "Edit listing". Mobile-first single
 * column, with `capture="environment"` on the image input so sellers on
 * phones can snap photos directly. Submits to either the create or the
 * update server action based on `mode`.
 */
export function ListingForm({ categories, mode, listing }: ListingFormProps) {
  const action = mode === "create" ? createListingAction : updateListingAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const defaults = {
    title: listing?.title ?? "",
    description: listing?.description ?? "",
    price: listing ? (listing.price_cents / 100).toFixed(2) : "",
    category_id: listing?.category.id ?? categories[0]?.id ?? 0,
    zip: listing?.zip ?? "",
    city: listing?.city ?? "",
    status: listing?.status ?? "active",
  };

  return (
    <form action={formAction} className="flex flex-col gap-4" encType="multipart/form-data">
      {listing && <input type="hidden" name="listing_id" value={listing.id} />}
      <AuthFormFeedback error={state.error} />

      <label className="flex flex-col gap-1 text-sm">
        Title
        <input
          type="text"
          name="title"
          required={mode === "create"}
          defaultValue={defaults.title}
          maxLength={200}
          className="input"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Description
        <textarea
          name="description"
          rows={5}
          defaultValue={defaults.description}
          maxLength={5000}
          className="textarea"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Price (USD)
          <input
            type="number"
            step="0.01"
            min="0"
            name="price"
            required={mode === "create"}
            defaultValue={defaults.price}
            inputMode="decimal"
            className="input"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Category
          <select
            name="category_id"
            defaultValue={defaults.category_id}
            required={mode === "create"}
            className="input"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Zip
          <input
            type="text"
            name="zip"
            required={mode === "create"}
            defaultValue={defaults.zip}
            inputMode="numeric"
            autoComplete="postal-code"
            className="input"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          City
          <input
            type="text"
            name="city"
            required={mode === "create"}
            defaultValue={defaults.city}
            autoComplete="address-level2"
            className="input"
          />
        </label>
      </div>

      {mode === "edit" && (
        <label className="flex flex-col gap-1 text-sm">
          Status
          <select name="status" defaultValue={defaults.status} className="input">
            <option value="active">Active</option>
            <option value="sold">Sold</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
      )}

      <label className="flex flex-col gap-1 text-sm">
        {mode === "create" ? "Photos" : "Add more photos"}
        <input
          type="file"
          name="images"
          accept="image/*"
          multiple
          // `capture` hints mobile browsers to open the rear camera directly.
          // Desktop browsers fall back to their native file picker.
          capture="environment"
          className="block w-full text-sm"
        />
        <span className="text-xs text-muted">JPG / PNG / WEBP, up to 8MB each.</span>
      </label>

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending
          ? mode === "create"
            ? "Posting…"
            : "Saving…"
          : mode === "create"
            ? "Post listing"
            : "Save changes"}
      </button>
    </form>
  );
}
