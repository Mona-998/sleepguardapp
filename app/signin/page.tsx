"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { signinSchema, type SigninData } from "@/lib/validation";

export default function SigninPage() {
  const router = useRouter();
  const [form, setForm] = useState<SigninData>({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof SigninData, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const result = signinSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof SigninData;
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    setSubmitting(false);

    if (res?.ok) {
      router.push("/dashboard");
    } else {
      setServerError("Incorrect email or password.");
    }
  }

  return (
    <div className="min-h-screen px-8 py-10 auth-bg">
      <div className="flex items-center mb-10">
        <Link href="/" className="p-1 -ml-1">
          <ChevronLeft size={22} />
        </Link>
        <h1 className="flex-1 text-center font-bold text-lg pr-6">Sign in</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-gray-600 block mb-1">Email address</label>
          <input
            type="email"
            className="input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
        </div>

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
          {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
        </div>

        <Link href="/forgot-password" className="text-sm underline text-center mt-2">
          Forget your password?
        </Link>

        {serverError && <p className="text-sm text-red-600 text-center">{serverError}</p>}

        <button type="submit" disabled={submitting} className="btn-primary mt-6">
          {submitting ? "Signing in..." : "Next"}
        </button>
      </form>
    </div>
  );
}
