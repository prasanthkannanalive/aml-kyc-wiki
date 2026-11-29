import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import type { ReactNode } from "react";

export function isProPlan(plan?: string): boolean {
  return plan === "pro" || plan === "team";
}

/** The upgrade wall shown to non-Pro users. */
export function ProWall({
  tool,
  blurb,
}: {
  tool: string;
  blurb: string;
}) {
  return (
    <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/15 text-xl">
        🔒
      </div>
      <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
        Pro tool
      </p>
      <h3 className="mt-1 text-lg font-bold text-ink">{tool}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{blurb}</p>
      <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/pricing#get-pro"
          className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          Unlock with Pro — ₹999/mo
        </Link>
        <span className="text-xs text-faint">
          All course reading, chapter checks and the daily challenge stay free
        </span>
      </div>
    </div>
  );
}

/**
 * Server-side paywall wrapper. Pro/Team users see `children`; everyone else
 * sees an upgrade wall describing the tool. Reading, chapter checks, the
 * daily challenge and review stay free — this gates the simulations,
 * exams and pro tools only.
 */
export default async function ProGate({
  tool,
  blurb,
  children,
}: {
  tool: string;
  blurb: string;
  children: ReactNode;
}) {
  const user = await getSessionUser();
  if (isProPlan(user?.plan)) return <>{children}</>;
  return <ProWall tool={tool} blurb={blurb} />;
}
