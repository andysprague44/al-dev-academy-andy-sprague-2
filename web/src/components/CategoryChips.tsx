import Link from "next/link";

import type { Category } from "@/lib/types";

interface CategoryChipsProps {
  categories: Category[];
  activeSlug?: string;
}

const ICONS: Record<string, string> = {
  bikes: "🚲",
  trampolines: "🤸",
  strollers: "🛒",
  toys: "🧸",
  clothing: "👕",
  furniture: "🪑",
  sports: "⚽️",
  other: "📦",
};

/**
 * Horizontally-scrolling category selector. On mobile users swipe sideways
 * to discover more; at `md:` the row wraps to a flex grid.
 */
export function CategoryChips({ categories, activeSlug }: CategoryChipsProps) {
  return (
    <nav aria-label="Browse by category" className="-mx-4 sm:mx-0">
      <ul className="flex gap-2 overflow-x-auto px-4 pb-1 sm:flex-wrap sm:overflow-visible sm:px-0">
        <li>
          <Link
            href="/browse"
            className={chipClass(!activeSlug)}
          >
            <span aria-hidden>✨</span>
            <span>All</span>
          </Link>
        </li>
        {categories.map((cat) => (
          <li key={cat.id}>
            <Link
              href={`/browse?category=${cat.slug}`}
              className={chipClass(activeSlug === cat.slug)}
            >
              <span aria-hidden>{ICONS[cat.slug] ?? "📦"}</span>
              <span>{cat.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function chipClass(active: boolean): string {
  const base =
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium whitespace-nowrap min-h-[44px]";
  return active
    ? `${base} border-brand bg-brand text-brand-contrast`
    : `${base} border-border bg-surface text-foreground`;
}
