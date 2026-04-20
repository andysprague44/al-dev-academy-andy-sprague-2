"use server";

import { redirect } from "next/navigation";

import { loginApi, registerApi, ApiError } from "@/lib/api";
import { clearSessionToken, setSessionToken } from "@/lib/session";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export interface AuthActionState {
  error: string | null;
}

/**
 * Server action backing the `/register` form.
 * Creates a user via the FastAPI, stores the issued JWT in an HttpOnly
 * cookie, and redirects the new seller to `/account`.
 */
export async function registerAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (!email || !password || !displayName) {
    return { error: "Email, password, and display name are required." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  try {
    const resp = await registerApi({
      email,
      password,
      display_name: displayName,
      phone: phone || undefined,
    });
    await setSessionToken(resp.access_token, SESSION_MAX_AGE_SECONDS);
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Registration failed." };
  }
  redirect("/account");
}

/**
 * Server action backing the `/login` form. Validates credentials through
 * the FastAPI and persists the JWT as an HttpOnly cookie on success.
 */
export async function loginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    const resp = await loginApi({ email, password });
    await setSessionToken(resp.access_token, SESSION_MAX_AGE_SECONDS);
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Login failed." };
  }
  redirect("/account");
}

/** Clear the session cookie and return to the home page. */
export async function logoutAction(): Promise<void> {
  await clearSessionToken();
  redirect("/");
}
