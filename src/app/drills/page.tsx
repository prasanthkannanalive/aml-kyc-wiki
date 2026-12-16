import type { Metadata } from "next";
import DrillBank from "@/components/DrillBank";
import { ProWall } from "@/components/ProWall";
import { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AML/KYC Drill Bank — 200 Disposition Drills",
  description:
    "200 generated AML/KYC disposition drills across 10 typology domains, leveled Novice to Hero — structuring, layering, TBML, sanctions evasion, PEP/EDD, money mules, crypto off-ramps, real estate, MSBs and the fraud boundary. Pick suspicious, legitimate or unclear and read the analyst debrief.",
};

export default async function DrillsPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  const progress = user ? await getProgress(user.id) : {};
  // First drills are free for everyone; the wall appears once the learner has
  // passed a module check (same trigger as every other Pro tool).
  const showWall =
    !pro &&
    Object.keys(progress).some((k) => k.startsWith("mquizpass:"));
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="drill-bank" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          200 drills · 10 domains · Novice → Hero
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <DrillBank preview={!pro} />
        {showWall && (
          <div className="mt-6">
            <ProWall
              tool="Drill Bank"
              blurb="Two hundred disposition drills across ten typology domains — structuring, layering, TBML, sanctions evasion, PEP/EDD, mules, crypto off-ramps, real estate, MSBs and the fraud boundary — leveled Novice to Hero. Every call graded against the senior-analyst key."
            />
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        {pro ? "Full bank unlocked — " : "First drills free — "}
        the level ladder mirrors real analyst progression:{" "}
        <Link href="/courses/typologies-alerts" className="text-emerald-400 hover:underline">
          Typologies &amp; Alerts
        </Link>{" "}
        for the theory, then{" "}
        <Link href="/tm-console" className="text-emerald-400 hover:underline">
          TM Console
        </Link>{" "}
        for live alert work. All cases are fictionalised teaching examples.
      </p>
    </div>
  );
}
