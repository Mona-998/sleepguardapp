"use client";

import { useEffect, useState } from "react";

export default function TypingText({
  text,
  speedMs = 60,
  className = "",
}: {
  text: string;
  speedMs?: number;
  className?: string;
}) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, speedMs);
    return () => clearInterval(interval);
  }, [text, speedMs]);

  return (
    <span className={className}>
      {displayed}
      <span className="inline-block w-[2px] h-[1em] bg-black align-middle ml-0.5 animate-pulse" />
    </span>
  );
}
