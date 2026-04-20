import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { deleteListingAction, deleteListingImageAction } from "@/app/actions/listings";
import { ListingForm } from "@/components/ListingForm";
import { ApiError, fetchCategories, fetchListing, meApi } from "@/lib/api";

interface EditPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Edit an existing listing. Verifies ownership server-side before rendering
 * so non-owners never see the form. Provides per-image delete + a full
 * listing delete below the main form.
 */
export default async function EditListingPage({ params }: EditPageProps) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isFinite(numericId)) notFound();

  const user = await meApi();
  if (!user) redirect("/login");

  let listing;
  try {
    listing = await fetchListing(numericId);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  if (listing.seller.id !== user.id) redirect(`/listings/${listing.id}`);

  const categories = await fetchCategories();

  return (
    <div className="flex flex-col gap-6 pb-6">
      <nav className="text-sm text-muted">
        <Link href={`/listings/${listing.id}`} className="hover:text-brand">
          ← Back to listing
        </Link>
      </nav>

      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Edit listing</h1>
        <p className="text-sm text-muted">Changes go live immediately.</p>
      </header>

      {listing.images.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold">Current photos</h2>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {listing.images.map((img) => (
              <li
                key={img.id}
                className="relative flex aspect-square items-end overflow-hidden rounded-lg border border-border bg-border/30"
                style={{ backgroundImage: `url(${img.url})`, backgroundSize: "cover", backgroundPosition: "center" }}
              >
                <form action={deleteListingImageAction} className="w-full bg-foreground/50">
                  <input type="hidden" name="listing_id" value={listing.id} />
                  <input type="hidden" name="image_id" value={img.id} />
                  <button
                    type="submit"
                    className="w-full py-1 text-xs font-medium text-background"
                  >
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ListingForm categories={categories} mode="edit" listing={listing} />

      <section className="rounded-xl border border-danger/40 bg-danger/5 p-4">
        <h2 className="text-sm font-semibold text-danger">Danger zone</h2>
        <p className="mt-1 text-xs text-muted">
          Deleting removes the listing and its photos permanently.
        </p>
        <form action={deleteListingAction} className="mt-3">
          <input type="hidden" name="listing_id" value={listing.id} />
          <button type="submit" className="btn btn-danger">
            Delete listing
          </button>
        </form>
      </section>
    </div>
  );
}
