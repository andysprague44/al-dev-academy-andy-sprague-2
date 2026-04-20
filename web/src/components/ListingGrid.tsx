import { ListingCard } from "@/components/ListingCard";
import type { ListingSummary } from "@/lib/types";

interface ListingGridProps {
  listings: ListingSummary[];
  emptyMessage?: string;
  /** How many cards should eagerly preload (used for above-the-fold LCP). */
  priorityCount?: number;
}

/**
 * Responsive listing grid: single column on narrow phones, 2-up from `sm:`,
 * up to 4-up on large screens. Used on the home, browse, and account pages.
 */
export function ListingGrid({
  listings,
  emptyMessage = "No listings yet.",
  priorityCount = 2,
}: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {listings.map((listing, index) => (
        <li key={listing.id}>
          <ListingCard listing={listing} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
