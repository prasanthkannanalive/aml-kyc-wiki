import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found — AML/KYC Wiki",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-24 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        404 — off the chart
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">
        This page doesn&apos;t exist
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        The link may be old, or the page moved. Everything below is one click
        away — including all 7 free courses.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/courses"
          className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          Browse 7 free courses →
        </Link>
        <Link
          href="/search"
          className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
        >
          Search the wiki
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
