import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/format";
import type { ListingSummary } from "@/lib/types";

interface ListingCardProps {
  listing: ListingSummary;
  priority?: boolean;
}

/**
 * Single tile in the listing grid. Mobile-first: square thumbnail above
 * compact text, tap-sized link target, lazy-loaded image with responsive
 * `sizes` so phones download smaller variants.
 */
export function ListingCard({ listing, priority = false }: ListingCardProps) {
  const sold = listing.status === "sold";
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square bg-border/60">
        {listing.thumbnail_url ? (
          <Image
            src={listing.thumbnail_url}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
            priority={priority}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl text-muted">
            📦
          </div>
        )}
        {sold && (
          <span className="absolute left-2 top-2 rounded-full bg-foreground/85 px-2 py-0.5 text-xs font-semibold text-background">
            Sold
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-sm font-semibold leading-tight line-clamp-2">{listing.title}</p>
        <p className="text-base font-semibold text-brand">{formatPrice(listing.price_cents)}</p>
        <p className="mt-auto text-xs text-muted">
          {listing.city} · {listing.zip} · {listing.category.name}
        </p>
      </div>
    </Link>
  );
}
