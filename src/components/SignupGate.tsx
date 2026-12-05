"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

/** Blur-gate for free-tool results: anonymous visitors see a teaser, signed-in
 *  users get the full breakdown. Analysis itself stays client-side. */
export default function SignupGate({
  children,
  teaser = "Create a free account to see the full breakdown",
}: {
  children: ReactNode;
  teaser?: string;
}) {
  const [state, setState] = useState<"loading" | "in" | "out">("loading");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setState(d?.user ? "in" : "out"))
      .catch(() => setState("out"));
  }, []);

  if (state !== "out") return <>{children}</>;

  return (
    <div className="relative">
      <div className="pointer-events-none max-h-56 select-none overflow-hidden blur-[5px]">
        {children}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-gradient-to-t from-surface via-surface/90 to-transparent px-4 pb-5 pt-16 text-center">
        <p className="text-sm font-semibold text-ink">{teaser}</p>
        <p className="text-[11px] text-muted">
          Free account — 10 seconds, no card. Your analyses stay tied to your
          profile.
        </p>
        <Link
          href="/signup"
          className="rounded-xl bg-emerald-400 px-5 py-2 text-[12px] font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          Create free account →
        </Link>
      </div>
    </div>
  );
}
