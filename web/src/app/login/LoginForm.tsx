"use client";

import { useActionState } from "react";

import { loginAction, type AuthActionState } from "@/app/actions/auth";
import { AuthFormFeedback } from "@/components/AuthFormFeedback";

const initialState: AuthActionState = { error: null };

/** Client wrapper around the `loginAction` server action (progressive-enhanced form). */
export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <AuthFormFeedback error={state.error} />
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          className="input"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          minLength={8}
          className="input"
        />
      </label>
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
