import "server-only";

import { cookies } from "next/headers";

/**
 * Name of the HttpOnly cookie holding the FastAPI-issued JWT. The cookie is
 * never readable from client JavaScript; server components and server actions
 * attach it to outbound API calls as a Bearer token.
 */
export const SESSION_COOKIE = "km_session";

/** Read the current user's JWT from the session cookie (server-side only). */
export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

/** Persist a newly issued JWT for the session (sets HttpOnly cookie). */
export async function setSessionToken(token: string, maxAgeSeconds: number): Promise<void> {
  const store = await cookies();
  store.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

/** Clear the session cookie (logout). */
export async function clearSessionToken(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
