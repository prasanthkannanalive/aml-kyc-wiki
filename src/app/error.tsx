"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-24 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-red-400">
        Something broke
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">
        This page hit an error
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        Our team gets notified automatically. Try again, or head somewhere
        useful while we look into it.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          onClick={reset}
          className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          Try again
        </button>
        <Link
          href="/courses"
          className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
        >
          Browse courses
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
