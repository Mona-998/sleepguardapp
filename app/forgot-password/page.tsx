"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    setSubmitting(false);

    if (res.ok) {
      setSubmitted(true);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong.");
    }
  }

  return (
    <div className="min-h-screen px-8 py-10">
      <div className="flex items-center mb-10">
        <Link href="/signin" className="p-1 -ml-1">
          <ChevronLeft size={22} />
        </Link>
        <h1 className="flex-1 text-center font-bold text-lg pr-6">Reset password</h1>
      </div>

      {submitted ? (
        <p className="text-sm text-gray-600 text-center">
          If an account exists for <strong>{email}</strong>, a reset link has been sent.
          Check the server terminal for the link if email sending isn&apos;t configured yet.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p className="text-sm text-gray-500">
            Enter your account email and we&apos;ll send you a link to reset your password.
          </p>
          <div>
            <label className="text-sm text-gray-600 block mb-1">Email address</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary mt-4">
            {submitting ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}
    </div>
  );
}
