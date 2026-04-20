---
name: nextjs-app
description: Mobile-first Next.js App Router conventions for this repo's `web/` app. Use when adding pages, components, or server actions to the web frontend.
---

# Next.js App Conventions (web/)

## Stack

- Next.js 16 App Router, React 19, TypeScript strict
- Tailwind CSS v4 via `@import "tailwindcss"` in `globals.css`
- No `.js`/`.jsx` source files — use `.ts`/`.tsx` only
- Import alias `@/*` maps to `web/src/*`

## Mobile-first rules

1. Design every page at 360–414px width first, then add `sm:`/`md:`/`lg:` to enhance for wider screens.
2. Touch targets are at least 44px tall. Buttons and inputs use the `.btn` / `.input` / `.textarea` utility classes in `globals.css`.
3. Primary navigation lives in `BottomNav` (fixed, mobile) and `TopBar` (sticky, inline at `md:`). Never put critical actions in hover-only menus.
4. Heavy/sticky bottom CTAs use the `safe-bottom` class so they clear the iOS home indicator.
5. All images go through `next/image` with explicit `sizes` (e.g. `"(max-width: 640px) 50vw, 25vw"`). Register any new API image host in `next.config.ts` `images.remotePatterns`.
6. Forms use `inputMode`, `autoComplete`, and mobile-friendly types (`type="email"`, `type="tel"`, `type="number"`, `type="file" accept="image/*" capture="environment"`).

## Data access

- **Reads**: server components call helpers in `@/lib/api.ts` directly. These helpers are `server-only` and attach the session cookie as a Bearer token.
- **Writes**: use server actions under `@/app/actions/*.ts`. They validate input, call the API, then `revalidatePath` + `redirect` as appropriate.
- **Client-side fetch**: avoid it. If you need interactivity, prefer server actions + `useActionState`.

## Auth

- JWT is stored in an HttpOnly cookie via `@/lib/session.ts` (`setSessionToken`, `clearSessionToken`, `getSessionToken`).
- `meApi()` returns `null` on 401 — use it in server components to gate rendering.
- Never read the cookie from the client.

## Adding a page

1. Create `web/src/app/<route>/page.tsx` as an async server component.
2. Fetch data with `@/lib/api.ts` helpers using `Promise.all` where possible.
3. For interactivity, extract a small `"use client"` component under `@/components/` or a colocated file.
4. Mutations → server action in `@/app/actions/` + a client form using `useActionState`.
