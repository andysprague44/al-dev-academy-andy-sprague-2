"use client";

import { useActionState } from "react";

import { registerAction, type AuthActionState } from "@/app/actions/auth";
import { AuthFormFeedback } from "@/components/AuthFormFeedback";

const initialState: AuthActionState = { error: null };

/** Client wrapper around the `registerAction` server action. */
export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <AuthFormFeedback error={state.error} />
      <label className="flex flex-col gap-1 text-sm">
        Display name
        <input
          type="text"
          name="display_name"
          required
          autoComplete="name"
          className="input"
        />
      </label>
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
        Phone <span className="text-muted">(optional, shown to buyers)</span>
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          className="input"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Password <span className="text-muted">(min 8 characters)</span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input"
        />
      </label>
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Creating…" : "Create account"}
      </button>
    </form>
  );
}
