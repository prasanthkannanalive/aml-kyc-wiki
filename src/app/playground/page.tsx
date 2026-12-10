import type { Metadata } from "next";
import Link from "next/link";
import ScenarioRunner from "@/components/ScenarioRunner";
import CaseSimulator from "@/components/CaseSimulator";
import ProGate from "@/components/ProGate";
import { PLAYGROUND_SCENARIOS, SCENARIO_CATS } from "@/lib/playground";
import { CASE_SIMS } from "@/lib/case-sims";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Playground — Interactive AML/KYC Challenges",
  description:
    "Every interactive experience in one place — 145 hard AML scenarios, the alert sandbox, data lab, mock exams, daily review, tools, simulations and arcade.",
};

const EXPERIENCES = [
  {
    href: "/sandbox",
    title: "Alert Sandbox",
    tag: "TM triage",
    desc: "Work a queue of transaction-monitoring alerts and file your dispositions.",
    accent: "border-sky-400/30",
  },
  {
    href: "/labs",
    title: "Transaction Data Lab",
    tag: "Rule tuning",
    desc: "Build detection rules and run them against a synthetic ledger with planted typologies.",
    accent: "border-violet-400/30",
  },
  {
    href: "/exams",
    title: "Mock Exam Simulator",
    tag: "Timed assessment",
    desc: "15-minute randomized papers across all courses with per-module breakdowns.",
    accent: "border-emerald-400/30",
  },
  {
    href: "/review",
    title: "Daily Review",
    tag: "Spaced repetition",
    desc: "Ten questions a day from every course — keep the forgetting curve at bay.",
    accent: "border-amber-400/30",
  },
  {
    href: "/tools",
    title: "Analyst Tools",
    tag: "Calculators",
    desc: "CDD risk calculator, UBO calculator, SAR deadline timer, Travel Rule checker and more.",
    accent: "border-rose-400/30",
  },
  {
    href: "/job-simulation",
    title: "Job Simulation",
    tag: "Roleplay shift",
    desc: "Live an analyst's shift — triage, EDD, SAR drafting — with scored decisions.",
    accent: "border-cyan-400/30",
  },
  {
    href: "/arcade",
    title: "AML Arcade",
    tag: "Daily games",
    desc: "Typology sorting, word puzzles, timed recognition and more — streaks included.",
    accent: "border-fuchsia-400/30",
  },
  {
    href: "/stack",
    title: "Compliance Stack",
    tag: "Vendor landscape",
    desc: "Guided console walkthrough, hop explorer and DeFi flow graph of real platforms.",
    accent: "border-indigo-400/30",
  },
  {
    href: "/sar-writer",
    title: "SAR Writing Practice",
    tag: "Field craft",
    desc: "Draft suspicious-activity narratives from real case briefs — fact-coverage scoring + model answers.",
    accent: "border-rose-400/30",
  },
  {
    href: "/doc-spotter",
    title: "Document Red-Flag Spotter",
    tag: "Field craft",
    desc: "Spot planted issues in realistic LC, KYB, Travel Rule and SAR documents — among decoys.",
    accent: "border-rose-400/30",
  },
  {
    href: "/filing",
    title: "Filing Walkthroughs",
    tag: "Field craft",
    desc: "How SARs/STRs are actually filed — US BSA, UK DAML, goAML, FINTRAC, FIU-IND, STRO.",
    accent: "border-rose-400/30",
  },
  {
    href: "/tm-console",
    title: "US TM Console",
    tag: "Alert queue",
    desc: "Disposition 15 real-regime alerts — US FinCEN, UK POCA and EU goAML — with SAR clock and AI grading.",
    accent: "border-red-400/30",
  },
  {
    href: "/tm-console/cases",
    title: "Correlation Lab",
    tag: "Case files",
    desc: "Decide which alerts in the queue are the same underlying scheme — the senior-analyst skill.",
    accent: "border-orange-400/30",
  },
  {
    href: "/lookback",
    title: "Lookback Review Lab",
    tag: "Big 4 / consulting",
    desc: "Re-review closed alerts and opine on prior dispositions — missed SARs, over-filing, doc gaps.",
    accent: "border-teal-400/30",
  },
  {
    href: "/examiner",
    title: "Examiner Findings Lab",
    tag: "Regulator practice",
    desc: "Find the reportable findings in TM-program evidence — and reject the plausible decoys.",
    accent: "border-cyan-400/30",
  },
  {
    href: "/structure-lab",
    title: "UBO Lab",
    tag: "KYB practice",
    desc: "Unwrap ownership trees — find beneficial owners, compute indirect stakes, spot nominees and 50%-rule aggregation.",
    accent: "border-violet-400/30",
  },
  {
    href: "/risk-lab",
    title: "Risk Rating Lab",
    tag: "RBA practice",
    desc: "Band customer profiles Low/Medium/High — PEPs, VASPs, vulnerable customers — and pick the proportionate control.",
    accent: "border-amber-400/30",
  },
  {
    href: "/capstone",
    title: "Capstone Case File",
    tag: "Full investigation",
    desc: "One case end-to-end — KYC review, alert triage, SAR narrative, examiner Q&A. Every skill compounding.",
    accent: "border-rose-400/30",
  },
  {
    href: "/osint-lab",
    title: "OSINT & Adverse Media Lab",
    tag: "Investigation",
    desc: "Triage screening hits — material risk vs namesake noise vs needs-verification.",
    accent: "border-sky-400/30",
  },
  {
    href: "/rfi-lab",
    title: "RFI & Production-Order Lab",
    tag: "Investigation writing",
    desc: "Draft RFIs, subpoena responses and FIU replies — graded on legal element coverage.",
    accent: "border-indigo-400/30",
  },
  {
    href: "/pipeline-lab",
    title: "Pipeline Spot-the-Bug Lab",
    tag: "Fincrime tech",
    desc: "Review AML pipelines and AI components — find the real defects among the nitpicks.",
    accent: "border-lime-400/30",
  },
];

export default async function PlaygroundPage({
  searchParams,
}: {
  searchParams: Promise<{ sim?: string; cat?: string }>;
}) {
  const { sim, cat } = await searchParams;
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
          <ProGate
            tool="Hard scenario bank"
            blurb="Timed judgment calls across every AML typology — structuring, TBML, sanctions evasion, mule networks — scored with analyst-grade reasoning."
          >
            <ScenarioRunner key={activeCat} initialCat={activeCat} />
          </ProGate>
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
        <div className="mt-5">
          <ProGate
            tool="Case file simulator"
            blurb="Work a case the way a real analyst does — evidence lands step by step, you follow the money trail, make the call at each decision point, then see the filing and rationale."
          >
            <CaseSimulator initialCourse={initialCourse} />
          </ProGate>
        </div>
      </section>

      {/* experiences grid */}
      <section className="mt-12">
        <h2 className="text-xl font-bold">More playgrounds</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERIENCES.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className={`group rounded-xl border ${e.accent} bg-surface/50 p-4 transition-colors hover:bg-surface-2/60`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                {e.tag}
              </span>
              <h3 className="mt-1 text-sm font-bold text-ink group-hover:text-emerald-300">{e.title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted">{e.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
