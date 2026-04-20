import Link from "next/link";
import { redirect } from "next/navigation";

import { logoutAction } from "@/app/actions/auth";
import { markListingSoldAction } from "@/app/actions/listings";
import { fetchListings, meApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";

/**
 * Signed-in seller dashboard. Lists the user's own listings with quick
 * actions (edit, mark sold) plus sign-out. Mobile layout is a single column
 * of row-cards; each row surfaces a thumbnail, price, and the owner tools.
 */
export default async function AccountPage() {
  const user = await meApi();
  if (!user) redirect("/login");

  const results = await fetchListings({ mine: true, pageSize: 50 });

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Hi, {user.display_name.split(" ")[0]}</h1>
          <p className="text-sm text-muted">{user.email}</p>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="btn btn-secondary">
            Sign out
          </button>
        </form>
      </header>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold">Your listings</h2>
          <Link href="/sell/new" className="text-sm font-medium text-brand">
            + New listing
          </Link>
        </div>

        {results.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-6 text-center text-sm text-muted">
            You haven&apos;t posted anything yet.{" "}
            <Link href="/sell/new" className="text-brand underline">
              Post your first listing
            </Link>
            .
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {results.items.map((listing) => (
              <li
                key={listing.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3"
              >
                <Link
                  href={`/listings/${listing.id}`}
                  className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-border/50"
                >
                  {listing.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={listing.thumbnail_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xl">
                      📦
                    </span>
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/listings/${listing.id}`}
                    className="block truncate text-sm font-semibold"
                  >
                    {listing.title}
                  </Link>
                  <p className="text-xs text-muted">
                    {formatPrice(listing.price_cents)} ·{" "}
                    <span
                      className={
                        listing.status === "active"
                          ? "text-brand"
                          : listing.status === "sold"
                            ? "text-muted"
                            : "text-muted"
                      }
                    >
                      {listing.status}
                    </span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Link
                    href={`/sell/${listing.id}/edit`}
                    className="text-sm font-medium text-brand"
                  >
                    Edit
                  </Link>
                  {listing.status === "active" && (
                    <form action={markListingSoldAction}>
                      <input type="hidden" name="listing_id" value={listing.id} />
                      <button type="submit" className="text-xs text-muted underline">
                        Mark sold
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
