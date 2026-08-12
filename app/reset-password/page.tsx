"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPasswordSchema } from "@/lib/validation";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const result = resetPasswordSchema.safeParse({ token, password, confirmPassword });
    if (!result.success) {
      setError(result.error.issues[0]?.message || "Invalid details");
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.data),
    });
    const data = await res.json().catch(() => ({}));
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }

    setDone(true);
    setTimeout(() => router.push("/signin"), 2000);
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center px-8">
        <p className="text-sm text-gray-600 text-center">
          This link is missing a reset token. Please request a new one from the{" "}
          <a href="/forgot-password" className="underline">
            forgot password
          </a>{" "}
          page.
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-8">
        <p className="text-sm text-gray-600 text-center">
          Password updated. Redirecting you to sign in...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-8 py-10">
      <h1 className="font-bold text-lg text-center mb-8">Set a new password</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-gray-600 block mb-1">New password</label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm text-gray-600 block mb-1">Confirm new password</label>
          <input
            type="password"
            className="input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={submitting} className="btn-primary mt-4">
          {submitting ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}