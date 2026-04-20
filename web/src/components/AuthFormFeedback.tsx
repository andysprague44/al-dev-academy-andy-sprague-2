"use client";

interface AuthFormFeedbackProps {
  error: string | null;
}

/** Simple inline error banner shown on auth + listing forms. */
export function AuthFormFeedback({ error }: AuthFormFeedbackProps) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger"
    >
      {error}
    </p>
  );
}
