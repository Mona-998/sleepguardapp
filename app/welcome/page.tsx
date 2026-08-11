import Image from "next/image";
import Link from "next/link";
import TypingText from "../components/TypingText";

export default function WelcomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-between px-8 py-16 auth-bg">
      <div className="flex flex-col items-center mt-8">
        <Image
          src="/images/logo.png"
          alt="Sleep Guard"
          width={280}
          height={200}
          className="w-40 h-auto mb-8 logo-animate"
        />
        <h1 className="text-xl font-medium text-center min-h-[1.5em]">
          <TypingText text="Welcome to Sleep Guard!" speedMs={70} />
        </h1>
      </div>

      <Link href="/dashboard" className="btn-primary text-center block w-full">
        Next
      </Link>
    </div>
  );
}
