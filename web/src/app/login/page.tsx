import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/app/login/LoginForm";
import { meApi } from "@/lib/api";

/**
 * Sign-in page. Already-authenticated visitors are redirected to /account so
 * the nav "Sign in" action never lands on this page for logged-in users.
 */
export default async function LoginPage() {
  const user = await meApi();
  if (user) redirect("/account");

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 py-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="text-sm text-muted">Sign in to view contact info and sell items.</p>
      </header>
      <LoginForm />
      <p className="text-sm text-muted">
        New here?{" "}
        <Link href="/register" className="text-brand underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
