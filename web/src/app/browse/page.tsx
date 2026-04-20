import Link from "next/link";

import { CategoryChips } from "@/components/CategoryChips";
import { FiltersSheet } from "@/components/FiltersSheet";
import { ListingGrid } from "@/components/ListingGrid";
import { fetchCategories, fetchListings } from "@/lib/api";
import type { ListingFilters } from "@/lib/types";

interface BrowsePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function pickString(raw: string | string[] | undefined): string | undefined {
  if (Array.isArray(raw)) return raw[0] ?? undefined;
  return raw ?? undefined;
}

/**
 * The main discovery page. Filters live in the URL query string so the
 * state is shareable and survives refresh. A bottom-sheet drawer exposes
 * all filters on phones; category chips provide quick one-tap filtering.
 */
export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const params = await searchParams;
  const filters: ListingFilters = {
    q: pickString(params.q),
    category: pickString(params.category),
    zip: pickString(params.zip),
    city: pickString(params.city),
    page: Number(pickString(params.page) ?? "1") || 1,
    pageSize: 24,
  };

  const [categories, results] = await Promise.all([
    fetchCategories(),
    fetchListings(filters),
  ]);

  const hasNextPage = (filters.page ?? 1) * (filters.pageSize ?? 24) < results.total;
  const hasPrevPage = (filters.page ?? 1) > 1;

  const querySansPage = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (key === "page" || key === "pageSize" || value === undefined || value === "") continue;
    querySansPage.set(key, String(value));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Browse</h1>
        <FiltersSheet categories={categories} />
      </div>

      <CategoryChips categories={categories} activeSlug={filters.category} />

      <p className="text-sm text-muted">
        {results.total} {results.total === 1 ? "result" : "results"}
      </p>

      <ListingGrid
        listings={results.items}
        emptyMessage="No listings match these filters yet."
        priorityCount={4}
      />

      {(hasPrevPage || hasNextPage) && (
        <div className="flex items-center justify-between pt-2">
          {hasPrevPage ? (
            <Link
              href={`/browse?${buildPagedQuery(querySansPage, (filters.page ?? 1) - 1)}`}
              className="btn btn-secondary"
            >
              ← Prev
            </Link>
          ) : (
            <span />
          )}
          {hasNextPage ? (
            <Link
              href={`/browse?${buildPagedQuery(querySansPage, (filters.page ?? 1) + 1)}`}
              className="btn btn-secondary"
            >
              Next →
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </div>
  );
}

function buildPagedQuery(base: URLSearchParams, page: number): string {
  const next = new URLSearchParams(base.toString());
  if (page > 1) next.set("page", String(page));
  return next.toString();
}
