"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { UserPublic } from "@/lib/types";

interface BottomNavProps {
  currentUser: UserPublic | null;
}

interface NavItem {
  href: string;
  label: string;
  icon: string;
  match: (path: string) => boolean;
}

const navItems: NavItem[] = [
  {
    href: "/browse",
    label: "Browse",
    icon: "🔍",
    match: (p) => p === "/" || p.startsWith("/browse") || p.startsWith("/listings"),
  },
  {
    href: "/sell/new",
    label: "Sell",
    icon: "➕",
    match: (p) => p.startsWith("/sell"),
  },
  {
    href: "/account",
    label: "Account",
    icon: "👤",
    match: (p) => p.startsWith("/account") || p.startsWith("/login") || p.startsWith("/register"),
  },
];

/**
 * Fixed bottom tab bar for thumb-reachable navigation on mobile. Hides at
 * `md:` and up in favor of the top-bar nav.
 */
export function BottomNav({ currentUser }: BottomNavProps) {
  const pathname = usePathname() ?? "/";

  return (
    <nav
      className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur md:hidden"
      aria-label="Primary"
    >
      <ul className="mx-auto flex max-w-3xl items-stretch justify-around">
        {navItems.map((item) => {
          const href =
            item.href === "/account" && !currentUser ? "/login" : item.href;
          const active = item.match(pathname);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={href}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-xs font-medium ${
                  active ? "text-brand" : "text-muted"
                }`}
              >
                <span aria-hidden className="text-lg leading-none">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
