import type { Metadata } from "next";
import Link from "next/link";
import ScenarioRunner from "@/components/ScenarioRunner";
import CaseSimulator from "@/components/CaseSimulator";
import ScreeningWorkspace from "@/components/ScreeningWorkspace";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import { PLAYGROUND_SCENARIOS, SCENARIO_CATS } from "@/lib/playground";
import { CASE_SIMS } from "@/lib/case-sims";
import PracticeExplorer from "@/components/PracticeExplorer";
import { sessionForHref } from "@/lib/lifecycle";
import { PRACTICE_TOOLS } from "@/lib/practice-tools";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Playground — Interactive AML/KYC Challenges",
  description:
    "Every interactive experience in one place — 145 hard AML scenarios, the alert sandbox, data lab, mock exams, daily review, tools, simulations and arcade.",
  alternates: { canonical: "/playground" },
};

export default async function PlaygroundPage({
  searchParams,
}: {
  searchParams: Promise<{ sim?: string; cat?: string }>;
}) {
  const { sim, cat } = await searchParams;
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  const initialCourse = CASE_SIMS.some((c) => c.course === sim) ? (sim as string) : "all";
  const activeCat = SCENARIO_CATS.includes(cat as (typeof SCENARIO_CATS)[number])
    ? (cat as string)
    : "All";
  const byCat = SCENARIO_CATS.map((c) => ({
    cat: c,
    n: PLAYGROUND_SCENARIOS.filter((s) => s.cat === c).length,
    maxDiff: Math.max(...PLAYGROUND_SCENARIOS.filter((s) => s.cat === c).map((s) => s.diff)),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="playground" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Playground
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Interactive AML/KYC challenges</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Everything hands-on in one place — scenario judgment, rule tuning, timed
        exams and daily drills. Start with the scenarios below, then
        take the skills into the sandbox and simulations.
      </p>

      {/* 100 challenging scenarios */}
      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold">100 most challenging scenarios</h2>
          <span className="text-xs text-muted">
            {PLAYGROUND_SCENARIOS.length} scenarios · {SCENARIO_CATS.length} typologies · difficulties 1–5
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Link
            href="/playground"
            className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors ${
              activeCat === "All"
                ? "border-emerald-400/50 bg-emerald-400/10 font-semibold text-emerald-300"
                : "border-line bg-surface/50 text-muted hover:border-emerald-400/40 hover:text-ink"
            }`}
          >
            All <span className="font-semibold text-ink">{PLAYGROUND_SCENARIOS.length}</span>
          </Link>
          {byCat.map((c) => (
            <Link
              key={c.cat}
              href={`/playground?cat=${encodeURIComponent(c.cat)}`}
              className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors ${
                activeCat === c.cat
                  ? "border-emerald-400/50 bg-emerald-400/10 font-semibold text-emerald-300"
                  : "border-line bg-surface/50 text-muted hover:border-emerald-400/40 hover:text-ink"
              }`}
            >
              {c.cat} <span className="font-semibold text-ink">{c.n}</span>
            </Link>
          ))}
        </div>
        <div className="mt-5 rounded-2xl border border-line bg-surface/40 p-5 sm:p-6">
          <ScenarioRunner key={activeCat} initialCat={activeCat} preview={!pro} />
          {!pro && (
            <div className="mt-5">
              <ProGate
                tool="Hard scenario bank"
                blurb="Timed judgment calls across every AML typology — structuring, TBML, sanctions evasion, mule networks — scored with analyst-grade reasoning."
              >
                <></>
              </ProGate>
            </div>
          )}
        </div>
      </section>

      {/* guided case files */}
      <section className="mt-12">
        <h2 className="text-xl font-bold">Case file simulator</h2>
        <p className="mt-1 text-sm text-muted">
          Work a case the way a real analyst does — evidence lands step by step,
          you follow the money trail, make the call at each decision point, then
          see the filing and rationale the case produces.
        </p>
        <p className="mt-1 text-[11px] text-faint">
          Each case file maps to a stage of the transaction lifecycle — onboarding → screening → monitoring → investigation → filing → oversight.
        </p>
        <div className="mt-5">
          <CaseSimulator initialCourse={initialCourse} preview={!pro} />
          {!pro && (
            <div className="mt-5">
              <ProGate
                tool="Case file simulator"
                blurb="Work a case the way a real analyst does — evidence lands step by step, you follow the money trail, make the call at each decision point, then see the filing and rationale."
              >
                <></>
              </ProGate>
            </div>
          )}
        </div>
      </section>

      {/* screening workspace — analyst-desk disposition workflow */}
      <section className="mt-12">
        <h2 className="text-xl font-bold">Screening workspace</h2>
        <p className="mt-1 text-sm text-muted">
          Work the hit queue the way a screening analyst does — compare
          identifiers against the listed entry, check adverse media, classify
          PEP exposure, then make the disposition call. Five cases, scored at
          the end of the shift.
        </p>
        <div className="mt-5">
          <ScreeningWorkspace preview={!pro} />
          {!pro && (
            <div className="mt-5">
              <ProGate
                tool="Screening workspace"
                blurb="Disposition screening hits like an analyst desk — sanctions true/false match, PEP classification, adverse media and EDD calls, scored with rationales."
              >
                <></>
              </ProGate>
            </div>
          )}
        </div>
      </section>

      {/* experiences explorer — sessions grouped by lifecycle stage */}
      <section className="mt-12">
        <h2 className="text-xl font-bold">More playgrounds</h2>
        <p className="mt-1 text-sm text-muted">
          Every hands-on tool, organised by where it sits in the AML transaction lifecycle.
        </p>
        <div className="mt-5 rounded-2xl border border-line bg-surface/40 p-5">
          <PracticeExplorer
            sessions={PRACTICE_TOOLS.map((e) =>
              sessionForHref(e.href, e.title, e.tag, e.desc, undefined, e.sector, e.role)
            )}
            title="All sessions"
            blurb="Filter by lifecycle stage — from customer onboarding through SAR filing and examiner oversight."
          />
        </div>
      </section>
    </div>
  );
}
