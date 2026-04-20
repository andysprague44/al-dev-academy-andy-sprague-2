import Link from "next/link";

import { CategoryChips } from "@/components/CategoryChips";
import { ListingGrid } from "@/components/ListingGrid";
import { fetchCategories, fetchListings } from "@/lib/api";

/**
 * Landing page: hero, category chips, and the newest few listings. Mobile
 * layout is a single column; at `sm:` the listing grid becomes multi-column.
 */
export default async function HomePage() {
  const [categories, listingsResponse] = await Promise.all([
    fetchCategories(),
    fetchListings({ pageSize: 8 }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl bg-brand/10 p-5 sm:p-7">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">
          Shop local
        </p>
        <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">
          Gently-used kids gear from your neighbors
        </h1>
        <p className="mt-2 text-sm text-muted">
          Bikes, trampolines, strollers, toys — everything your kid grew out of.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/browse" className="btn btn-primary">
            Browse listings
          </Link>
          <Link href="/sell/new" className="btn btn-secondary">
            Sell something
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Browse by category</h2>
        <CategoryChips categories={categories} />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold">Newest listings</h2>
          <Link href="/browse" className="text-sm font-medium text-brand">
            See all →
          </Link>
        </div>
        <ListingGrid
          listings={listingsResponse.items}
          emptyMessage="No listings yet — be the first to post!"
        />
      </section>
    </div>
  );
}
