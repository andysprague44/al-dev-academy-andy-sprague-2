import Link from "next/link";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/app/register/RegisterForm";
import { meApi } from "@/lib/api";

/** Account creation page. Authenticated visitors skip straight to /account. */
export default async function RegisterPage() {
  const user = await meApi();
  if (user) redirect("/account");

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 py-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="text-sm text-muted">
          We&apos;ll use your email for sign-in and show it to buyers who open your listings.
        </p>
      </header>
      <RegisterForm />
      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-brand underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
