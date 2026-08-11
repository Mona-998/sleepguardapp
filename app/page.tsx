import Image from "next/image";
import Link from "next/link";

export default function SplashPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-between px-8 py-16 auth-bg">
      <div />

      <div className="flex flex-col items-center">
        <Image
          src="/images/logo.png"
          alt="Sleep Guard"
          width={280}
          height={200}
          className="w-48 h-auto logo-animate"
          priority
        />
      </div>

      <div className="w-full flex flex-col items-center gap-4 fade-up" style={{ animationDelay: "0.4s", opacity: 0 }}>
        <p className="text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/signin" className="underline font-medium">
            sign in
          </Link>
        </p>
        <Link href="/signup" className="btn-primary text-center block">
          Start Now
        </Link>
      </div>
    </div>
  );
}
