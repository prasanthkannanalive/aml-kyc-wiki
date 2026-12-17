import type { Metadata } from "next";
import Link from "next/link";
import { interviewSections, type InterviewQA, type InterviewSection } from "@/lib/content";
import { JOB_FEED, type JobPost } from "@/lib/job-feed";
import InterviewBrowser from "@/components/InterviewBrowser";
import QuizMode from "@/components/QuizMode";
import MockInterview from "@/components/MockInterview";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML Interview Prep — Compliance Interview Questions",
  description:
    "AML/KYC interview questions and crisp answers — money laundering, KYC/CDD, sanctions screening, reporting and transaction monitoring alerts.",
  alternates: { canonical: "/interview-prep" },
};

/** Build a question deck tailored to a specific job posting — bank questions
 *  whose text matches the JD's keywords, plus questions synthesised from its
 *  actual responsibilities. */
function buildJobSections(job: JobPost): InterviewSection[] {
  const terms = new Set<string>();
  for (const w of job.watchFor) terms.add(w.toLowerCase());
  for (const w of `${job.title} ${job.company}`.toLowerCase().match(/[a-z]{4,}/g) ?? [])
    terms.add(w);

  const scored: { item: InterviewQA; section: InterviewSection; score: number }[] = [];
  for (const s of interviewSections)
    for (const i of s.items) {
      const hay = `${i.q} ${i.a} ${s.title}`.toLowerCase();
      let sc = 0;
      for (const t of terms) if (hay.includes(t)) sc++;
      if (sc > 0) scored.push({ item: i, section: s, score: sc });
    }
  scored.sort((a, b) => b.score - a.score);

  const bySlug = new Map<string, InterviewQA[]>();
  for (const p of scored.slice(0, 18)) {
    const arr = bySlug.get(p.section.slug) ?? [];
    arr.push(p.item);
    bySlug.set(p.section.slug, arr);
  }
  const sections: InterviewSection[] = [];
  for (const s of interviewSections) {
    const items = bySlug.get(s.slug);
    if (items?.length)
      sections.push({ ...s, title: `${s.title} — relevant to ${job.company}` });
  }

  const roleItems: InterviewQA[] = job.responsibilities.slice(0, 4).map((r) => ({
    q: `The ${job.title} JD at ${job.company} lists: "${r}". How would you handle it — walk me through your approach.`,
    a: `Strong answers name the process, the control and the documentation: what you'd check first, which typology or regulation applies, how you'd escalate, and what you'd write in the case file. Rehearse this exact motion in the ${job.prep.label} (${job.prep.href}).`,
    level: "L2",
  }));
  roleItems.push({
    q: `Why ${job.company} — and why this ${job.title} role specifically?`,
    a: `Anchor to the JD's own language: the team, the product, the regulatory scope. Then connect one concrete skill you've practised to a responsibility in the posting.`,
  });
  sections.unshift({
    slug: "this-role",
    title: `This role — ${job.company}`,
    description: `Tailored to the ${job.title} posting.`,
    items: roleItems,
  });
  return sections.length ? sections : interviewSections;
}

export default async function InterviewPrepPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string; company?: string }>;
}) {
  const sp = await searchParams;
  const job = sp.job ? JOB_FEED.find((j) => j.id === sp.job) : undefined;
  const jobSections = job ? buildJobSections(job) : null;

  /* company playbook — aggregate every live posting from one employer into a
     single tailored deck (Barclays, JPMorgan, TCS, Guidehouse…) */
  const company = sp.company?.trim();
  const companyJobs = company
    ? JOB_FEED.filter((j) => j.company.toLowerCase() === company.toLowerCase())
    : [];
  const companySections =
    !job && companyJobs.length
      ? buildJobSections({
          ...companyJobs[0],
          id: `company-${company!.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          title: `${company} — ${companyJobs.length} open role${companyJobs.length === 1 ? "" : "s"}`,
          responsibilities: companyJobs
            .flatMap((j) => j.responsibilities)
            .slice(0, 6),
          watchFor: [...new Set(companyJobs.flatMap((j) => j.watchFor))].slice(0, 10),
        })
      : null;
  const companies = [...new Set(JOB_FEED.map((j) => j.company))]
    .sort((a, b) => JOB_FEED.filter((j) => j.company === b).length - JOB_FEED.filter((j) => j.company === a).length)
    .slice(0, 10);
  const count = interviewSections.reduce((n, s) => n + s.items.length, 0);
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">AML/KYC Interview Prep</h1>
      <p className="mt-3 max-w-2xl text-muted">
        {count} rapid-fire questions with concise answers — the vocabulary,
        processes and distinctions interviewers actually probe. Search or tap a
        question to reveal the answer.
      </p>
      <ViewTracker type="interview" id={job?.id ?? company ?? "all"} />

      {/* company playbooks — curated decks per employer on the live feed */}
      <div className="mt-6 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[9px] font-bold uppercase tracking-widest text-faint">
          Company playbooks:
        </span>
        {companies.map((c) => (
          <Link
            key={c}
            href={`/interview-prep?company=${encodeURIComponent(c)}`}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              company?.toLowerCase() === c.toLowerCase()
                ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                : "border-line text-muted hover:border-emerald-400/40 hover:text-ink"
            }`}
          >
            {c}
          </Link>
        ))}
      </div>

      {/* company playbook — tailored deck across all of this employer's reqs */}
      {companySections && company && (
        <section className="mt-8 rounded-2xl border border-sky-400/30 bg-gradient-to-br from-sky-400/10 to-transparent p-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-300">
            Company playbook · {companyJobs.length} live req{companyJobs.length === 1 ? "" : "s"}
          </p>
          <h2 className="mt-1 text-xl font-bold text-ink">
            Interview deck for {company}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Built from every {company} posting on the feed — shared keywords plus
            questions generated from their combined responsibilities.
          </p>
          <div className="mt-6">
            <MockInterview sections={companySections} />
          </div>
          <div className="mt-6">
            <InterviewBrowser sections={companySections} />
          </div>
          <p className="mt-6 border-t border-line/60 pt-4 text-[11px] text-faint">
            Deck built from {companySections.reduce((n, s) => n + s.items.length, 0)}{" "}
            questions across {companyJobs.length} {company} reqs. The full bank is below.
          </p>
        </section>
      )}

      {/* per-role mock — arrives from a job-feed card */}
      {job && jobSections && (
        <section className="mt-8 rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Mock interview · tailored to this posting
          </p>
          <h2 className="mt-1 text-xl font-bold text-ink">
            {job.title} — {job.company}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {job.location} · {job.expMin === job.expMax ? `${job.expMin}+ yrs` : `${job.expMin}–${job.expMax} yrs`} ·{" "}
            {job.watchFor.slice(0, 4).join(" · ")}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[12px]">
            <Link href={job.prep.href} className="font-medium text-emerald-400 hover:underline">
              Drill this role: {job.prep.label} →
            </Link>
            <a href={job.source.url} target="_blank" rel="noreferrer" className="font-medium text-muted hover:text-ink">
              Original posting ↗
            </a>
            <Link href="/careers" className="font-medium text-muted hover:text-ink">
              ← All openings
            </Link>
          </div>
          <div className="mt-6">
            <MockInterview sections={jobSections} />
          </div>
          <div className="mt-6">
            <InterviewBrowser sections={jobSections} />
          </div>
          <p className="mt-6 border-t border-line/60 pt-4 text-[11px] text-faint">
            Deck built from {jobSections.reduce((n, s) => n + s.items.length, 0)}{" "}
            questions — the bank items matching this JD&apos;s keywords plus
            questions generated from its responsibilities. The full bank is
            below.
          </p>
        </section>
      )}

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
