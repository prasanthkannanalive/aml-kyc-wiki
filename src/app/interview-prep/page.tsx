import type { Metadata } from "next";
import Link from "next/link";
import { interviewSections } from "@/lib/content";
import InterviewBrowser from "@/components/InterviewBrowser";
import QuizMode from "@/components/QuizMode";
import MockInterview from "@/components/MockInterview";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Interview Prep",
  description:
    "AML/KYC interview questions and crisp answers — money laundering, KYC/CDD, sanctions screening, reporting and transaction monitoring alerts.",
};

export default function InterviewPrepPage() {
  const count = interviewSections.reduce((n, s) => n + s.items.length, 0);
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">AML/KYC Interview Prep</h1>
      <p className="mt-3 max-w-2xl text-muted">
        {count} rapid-fire questions with concise answers — the vocabulary,
        processes and distinctions interviewers actually probe. Search or tap a
        question to reveal the answer.
      </p>
      <ViewTracker type="interview" id="all" />

      {/* skill-gap checklist — the topics JDs ask for that Q&A alone won't cover */}
      <section className="mt-8 rounded-2xl border border-line bg-surface/60 p-5">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Close these gaps first
        </p>
        <h2 className="mt-1 text-lg font-bold text-ink">
          What hiring managers actually screen for
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted">
          Beyond the question bank — the regulatory and tooling knowledge that
          separates a candidate who can talk AML from one who&apos;s done it.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-400">
              01 · Regulatory foundation
            </p>
            <h3 className="mt-1 text-sm font-bold text-ink">
              BSA/AML basics, FATF, PEPs &amp; sanctions
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Know the BSA/AML framework cold — the FATF 40 Recommendations,
              PEP/sanctions definitions and how they map to your regime. FATF
              publishes its recommendations and mutual-evaluation reports free.
            </p>
            <a
              href="https://www.fatf-gafi.org"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block text-[11px] font-medium text-emerald-400 hover:underline"
            >
              FATF materials ↗
            </a>
          </div>
          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-400">
              02 · Crypto keyword
            </p>
            <h3 className="mt-1 text-sm font-bold text-ink">
              FATF Travel Rule
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Increasingly mandatory for crypto/VASP transfers and constantly
              appearing in JDs. It&apos;s a small topic with an outsized
              keyword payoff — understand originator/beneficiary data
              requirements and where it breaks down on-chain.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-400">
              03 · Filing craft
            </p>
            <h3 className="mt-1 text-sm font-bold text-ink">
              SAR/STR narrative drafting
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Study the FinCEN SAR narrative format — who, what, when, where,
              why, how. Even without filing real SARs, practice writing
              escalation documentation and be ready to walk an interviewer
              through your SAR-ready case file.
            </p>
            <Link
              href="/sar-writer"
              className="mt-2 inline-block text-[11px] font-medium text-emerald-400 hover:underline"
            >
              Practice SAR drafting →
            </Link>
          </div>
          <div className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-4">
            <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-300">
              04 · #1 tooling gap
            </p>
            <h3 className="mt-1 text-sm font-bold text-ink">
              Chainalysis · TRM Labs · Elliptic
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Almost every crypto-compliance JD lists them. A free trial plus a
              few practice investigations lets you honestly put them on your
              CV — TRM runs free webinars, Chainalysis has free courses.
              Drill the query patterns in our{" "}
              <Link href="/sql/ide" className="text-emerald-400 hover:underline">
                SQL IDE
              </Link>{" "}
              and{" "}
              <Link href="/sql" className="text-emerald-400 hover:underline">
                on-chain scenarios
              </Link>
              .
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-400">
              05 · Credential signal
            </p>
            <h3 className="mt-1 text-sm font-bold text-ink">
              ACAMS / CAME certification
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Not mandatory, but an added advantage on nearly every senior JD —
              it signals committed AML craft. Even sitting the mock exam once
              gives you honest talking points about exam-style scenarios.
            </p>
            <Link
              href="/cert-mocks"
              className="mt-2 inline-block text-[11px] font-medium text-emerald-400 hover:underline"
            >
              Try the certification mocks →
            </Link>
          </div>
        </div>
      </section>

      {/* skills → practice map: every JD keyword, and where to prove it */}
      <section className="mt-8 rounded-2xl border border-line bg-surface/60 p-5">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Skills JDs ask for — prove them here
        </p>
        <h2 className="mt-1 text-lg font-bold text-ink">
          Turn keywords into evidence
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted">
          Interviewers don&apos;t want vocabulary — they want proof you&apos;ve
          done the work. Each skill below maps to hands-on practice on this
          site, so your answers can cite real investigations, not just theory.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              skill: "OFAC / Sanctions Screening",
              how: "Trace funds touching SDN-listed entities in the Reactor bench and chain scenarios — know the difference between a sanctions hit and a fuzzy name match.",
              href: "/sql",
              cta: "Investigate sanctions cases →",
            },
            {
              skill: "AML / BSA Compliance",
              how: "Ground every technical answer in the regulatory frame — filing guides and jurisdiction rules show you know what the alert is actually for.",
              href: "/filing",
              cta: "Filing guides →",
            },
            {
              skill: "Alert Review & Investigation",
              how: "Work the TM feed drill and alert-queue scenarios end-to-end — flag, query, verdict, document — exactly like a tier-2 queue.",
              href: "/sql",
              cta: "Run an alert shift →",
            },
            {
              skill: "Negative News / Adverse Media",
              how: "Screening isn&apos;t just lists — adverse media is where context lives. Read how typologies and cases connect entity risk to real-world events.",
              href: "/typologies",
              cta: "Study typologies →",
            },
            {
              skill: "False Positive & True Match Analysis",
              how: "Every scenario ends in a TP/FP verdict — practice the discipline of closing false positives cleanly and escalating true matches with SAR-ready docs.",
              href: "/sql/ide",
              cta: "File verdicts in the IDE →",
            },
            {
              skill: "Research & Analytical Skills",
              how: "The SQL IDE is the proof — write the queries a real analyst would, export the evidence, and narrate your reasoning like a case file.",
              href: "/sql/ide",
              cta: "Open the IDE →",
            },
          ].map((s) => (
            <div
              key={s.skill}
              className="flex flex-col rounded-xl border border-line bg-surface/40 p-4"
            >
              <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-400">
                {s.skill}
              </p>
              <p className="mt-1.5 flex-1 text-xs leading-5 text-muted">
                {s.how}
              </p>
              <Link
                href={s.href}
                className="mt-2 inline-block text-[11px] font-medium text-emerald-400 hover:underline"
              >
                {s.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8">
        <QuizMode sections={interviewSections} />
      </div>
      <div className="mt-8">
        <MockInterview sections={interviewSections} />
      </div>
      <div className="mt-8">
        <InterviewBrowser sections={interviewSections} />
      </div>
      <p className="mt-10 text-sm text-muted">
        Preparing for a real sit-down? The{" "}
        <Link href="/cert-mocks" className="font-medium text-emerald-400 hover:underline">
          certification mocks
        </Link>{" "}
        cover IIBF, NISM Series XXIV and CAMS at full exam length, and the{" "}
        <Link
          href="/cert-mocks/ops-tooling"
          className="font-medium text-emerald-400 hover:underline"
        >
          ops &amp; tooling mock
        </Link>{" "}
        drills the platform questions interviewers love.
      </p>
    </div>
  );
}
