import Link from "next/link";
import { notFound } from "next/navigation";

import { Gallery } from "@/components/Gallery";
import { ApiError, fetchListing, meApi } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/format";

interface DetailPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Listing detail. Shows the full gallery, description, seller display name,
 * and category. Contact info is only rendered for signed-in users; anonymous
 * visitors see a sticky CTA nudging them to sign in.
 */
export default async function ListingDetailPage({ params }: DetailPageProps) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isFinite(numericId)) notFound();

  let listing;
  try {
    listing = await fetchListing(numericId);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  const currentUser = await meApi();
  const isOwner = currentUser?.id === listing.seller.id;

  return (
    <article className="flex flex-col gap-5 pb-28 md:pb-6">
      <nav className="text-sm text-muted">
        <Link href="/browse" className="hover:text-brand">
          ← Back to browse
        </Link>
      </nav>

      <Gallery images={listing.images} alt={listing.title} />

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
            {listing.category.name}
          </span>
          {listing.status === "sold" && (
            <span className="rounded-full bg-foreground/85 px-2 py-0.5 text-xs font-semibold text-background">
              Sold
            </span>
          )}
          <span>Listed {formatDate(listing.created_at)}</span>
        </div>
        <h1 className="text-2xl font-bold leading-tight">{listing.title}</h1>
        <p className="text-2xl font-bold text-brand">{formatPrice(listing.price_cents)}</p>
        <p className="text-sm text-muted">
          {listing.city} · {listing.zip}
        </p>
      </header>

      {listing.description && (
        <section className="whitespace-pre-wrap text-sm leading-relaxed">
          {listing.description}
        </section>
      )}

      <section className="rounded-xl border border-border bg-surface p-4">
        <p className="text-xs uppercase tracking-wide text-muted">Seller</p>
        <p className="mt-1 text-base font-semibold">{listing.seller.display_name}</p>
        {listing.contact ? (
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="text-muted">Email</dt>
            <dd>
              <a href={`mailto:${listing.contact.email}`} className="text-brand underline">
                {listing.contact.email}
              </a>
            </dd>
            {listing.contact.phone && (
              <>
                <dt className="text-muted">Phone</dt>
                <dd>
                  <a href={`tel:${listing.contact.phone}`} className="text-brand underline">
                    {listing.contact.phone}
                  </a>
                </dd>
              </>
            )}
          </dl>
        ) : (
          <p className="mt-2 text-sm text-muted">
            Sign in to see contact details.
          </p>
        )}
      </section>

      {isOwner && (
        <Link href={`/sell/${listing.id}/edit`} className="btn btn-secondary">
          Edit listing
        </Link>
      )}

      {!listing.contact && !isOwner && (
        <div className="safe-bottom fixed inset-x-0 bottom-14 z-10 border-t border-border bg-surface p-3 md:static md:border-0 md:p-0">
          <Link href="/login" className="btn btn-primary w-full md:w-auto">
            Sign in to contact seller
          </Link>
        </div>
      )}
    </article>
  );
}
