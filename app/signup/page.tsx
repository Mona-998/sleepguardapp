"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { signupSchema, type SignupData } from "@/lib/validation";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState<SignupData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof SignupData, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const result = signupSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof SignupData;
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.data),
    });

    let data: { error?: string; id?: string; email?: string } = {};
    try {
      data = await res.json();
    } catch {
      setServerError("Server error — check the terminal running `npm run dev` for details.");
      setSubmitting(false);
      return;
    }

    if (!res.ok) {
      setServerError(data.error || "Something went wrong. Please try again.");
      setSubmitting(false);
      return;
    }

    // Auto sign-in right after account creation, so the user doesn't have
    // to immediately re-enter their email/password on a separate screen.
    const signInResult = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    setSubmitting(false);

    if (signInResult?.ok) {
      router.push("/pair");
    } else {
      router.push("/signin");
    }
  }

  return (
    <div className="min-h-screen px-8 py-10 auth-bg">
      <div className="flex items-center mb-8">
        <Link href="/" className="p-1 -ml-1">
          <ChevronLeft size={22} />
        </Link>
        <h1 className="flex-1 text-center font-bold text-lg pr-6">Create New Account</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="First name" error={errors.firstName}>
          <input
            type="text"
            className="input"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          />
        </Field>

        <Field label="Last name" error={errors.lastName}>
          <input
            type="text"
            className="input"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          />
        </Field>

        <Field label="Email address" error={errors.email}>
          <input
            type="email"
            className="input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm text-gray-600">Password</label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="flex items-center gap-1 text-sm text-gray-500"
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            type={showPassword ? "text" : "password"}
            className="input"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <p className="text-xs text-gray-400 mt-1">
            Use 8 or more characters with a mix of letters, numbers &amp; symbols
          </p>
          {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
        </div>

        <Field label="Confirm password" error={errors.confirmPassword}>
          <input
            type={showPassword ? "text" : "password"}
            className="input"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          />
        </Field>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <p className="text-sm text-gray-600 text-center mt-4">
          Already have an account?{" "}
          <Link href="/signin" className="underline font-medium">
            sign in
          </Link>
        </p>

        <button type="submit" disabled={submitting} className="btn-primary mt-2">
          {submitting ? "Creating account..." : "Next"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-sm text-gray-600 block mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
