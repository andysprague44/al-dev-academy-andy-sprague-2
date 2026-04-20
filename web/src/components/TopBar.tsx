import Link from "next/link";

import type { UserPublic } from "@/lib/types";

interface TopBarProps {
  currentUser: UserPublic | null;
}

/**
 * Sticky top app bar. On mobile only the logo and a single auth action show;
 * from `md:` up, primary nav links appear inline so desktop users don't need
 * the bottom tab bar.
 */
export function TopBar({ currentUser }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/90 backdrop-blur">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold">
          <span aria-hidden className="text-lg">🧸</span>
          <span>Neighborly Kids</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/browse" className="hover:text-brand">
            Browse
          </Link>
          <Link href="/sell/new" className="hover:text-brand">
            Sell
          </Link>
          {currentUser ? (
            <Link href="/account" className="hover:text-brand">
              Account
            </Link>
          ) : (
            <Link href="/login" className="hover:text-brand">
              Sign in
            </Link>
          )}
        </nav>
        <div className="md:hidden">
          {currentUser ? (
            <Link
              href="/account"
              className="rounded-full bg-brand/10 px-3 py-1.5 text-sm font-medium text-brand"
            >
              {currentUser.display_name.split(" ")[0]}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-brand px-3 py-1.5 text-sm font-medium text-brand-contrast"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
