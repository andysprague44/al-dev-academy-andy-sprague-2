"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import type { Category } from "@/lib/types";

interface FiltersSheetProps {
  categories: Category[];
}

/**
 * Filter drawer for `/browse`. On mobile it slides up as a bottom sheet; on
 * `md:` screens it becomes an inline panel. The drawer writes into the URL
 * query string so filter state is shareable and bookmarkable.
 */
export function FiltersSheet({ categories }: FiltersSheetProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  const activeCount = ["q", "category", "zip", "city"].filter((k) => params.get(k)).length;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next = new URLSearchParams();
    for (const key of ["q", "category", "zip", "city"]) {
      const value = String(data.get(key) ?? "").trim();
      if (value) next.set(key, value);
    }
    router.push(`/browse${next.toString() ? `?${next.toString()}` : ""}`);
    setOpen(false);
  }

  function clearAll() {
    router.push("/browse");
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium"
      >
        <span aria-hidden>⚙️</span>
        Filters{activeCount ? ` · ${activeCount}` : ""}
      </button>

      {open && (
        <div className="fixed inset-0 z-30 flex items-end md:items-center md:justify-center">
          <div
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="safe-bottom relative w-full max-w-lg rounded-t-2xl border border-border bg-surface p-5 shadow-xl md:rounded-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border md:hidden" />
            <h2 className="text-lg font-semibold">Filter listings</h2>
            <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-sm">
                Search
                <input
                  name="q"
                  type="search"
                  defaultValue={params.get("q") ?? ""}
                  placeholder="bike, trampoline…"
                  className="input"
                  inputMode="search"
                  autoComplete="off"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Category
                <select
                  name="category"
                  defaultValue={params.get("category") ?? ""}
                  className="input"
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-sm">
                  Zip
                  <input
                    name="zip"
                    type="text"
                    defaultValue={params.get("zip") ?? ""}
                    inputMode="numeric"
                    autoComplete="postal-code"
                    className="input"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  City
                  <input
                    name="city"
                    type="text"
                    defaultValue={params.get("city") ?? ""}
                    autoComplete="address-level2"
                    className="input"
                  />
                </label>
              </div>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={clearAll} className="btn btn-secondary flex-1">
                  Clear
                </button>
                <button type="submit" className="btn btn-primary flex-1">
                  Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
