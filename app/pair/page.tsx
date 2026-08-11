"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { pairDeviceSchema } from "@/lib/validation";

export default function PairPage() {
  const router = useRouter();
  const [serial, setSerial] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handlePair(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const result = pairDeviceSchema.safeParse({ serial });
    if (!result.success) {
      setError(result.error.issues[0]?.message || "Invalid serial number");
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/pair-device", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.data),
    });

    let data: { error?: string; device?: unknown } = {};
    try {
      data = await res.json();
    } catch {
      setError("Server error — check the terminal running `npm run dev` for details.");
      setSubmitting(false);
      return;
    }

    setSubmitting(false);

    if (!res.ok) {
      setError(data.error || "Could not pair device.");
      return;
    }

    router.push("/welcome");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-8 py-16 auth-bg">
      <Image
        src="/images/logo.png"
        alt="Sleep Guard"
        width={280}
        height={200}
        className="w-32 h-auto mb-6 logo-animate"
      />

      <h1 className="text-xl font-medium mb-4">Let&apos;s pair your device</h1>
      <p className="text-gray-500 text-center mb-8 max-w-xs">
        Find the serial number printed on the base of your Sleep Guard device —
        it starts with SPG, followed by 3 digits.
      </p>

      <form onSubmit={handlePair} className="w-full flex flex-col gap-4">
        <input
          type="text"
          value={serial}
          onChange={(e) => setSerial(e.target.value)}
          placeholder="SPG-001"
          className="input text-center"
        />
        {error && <p className="text-xs text-red-600 text-center">{error}</p>}

        <button type="submit" disabled={submitting} className="btn-primary mt-4">
          {submitting ? "Pairing..." : "Pair"}
        </button>
      </form>
    </div>
  );
}
