import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getProgress, getSyncMeta } from "@/lib/db";
import { syncMetaToStats } from "@/lib/sync-stats";
import { courses } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import { careerRoles, certifications, decisionChain } from "@/lib/careers";
import CareerReadiness from "@/components/CareerReadiness";
import CertificationGuide from "@/components/CertificationGuide";
import JobFeed from "@/components/JobFeed";
import ViewTracker from "@/components/ViewTracker";
import {
  DISCIPLINES,
  JOB_FEED,
  disciplineOf,
  type Discipline,
} from "@/lib/job-feed";

export const metadata: Metadata = {
  title: "AML/KYC Careers — Roles, Requirements & Certifications",
  description:
    "The AML/KYC compliance career ladder — entry analyst to MLRO/CCO: responsibilities, requirements, certifications and a personal readiness tracker.",
};
export const dynamic = "force-dynamic";

export default async function CareersPage({
  searchParams,
}: {
  searchParams: Promise<{ disc?: string }>;
}) {
  const sp = await searchParams;
  const activeDisc =
    sp.disc && sp.disc in DISCIPLINES ? (sp.disc as Discipline) : null;
  const user = await getSessionUser();
  const progress = user ? await getProgress(user.id) : {};
  const syncMeta = user ? await getSyncMeta(user.id) : null;
  const readKeys = Object.keys(progress);

  const perCourse = courses.map((c) => {
    const nums = new Set(listChapters(c.slug).map((ch) => ch.num));
    const read = readKeys.filter((k) => {
      const [type, rest] = k.split(":");
      if (type !== "chapter") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
    const done = readKeys.filter((k) => {
      const [type, rest] = k.split(":");
      if (type !== "done") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
    return { slug: c.slug, title: c.title, read, done, total: nums.size };
  });

  const levels: { key: CareerLevelKey; title: string; blurb: string }[] = [
    { key: "Entry", title: "Entry level — 0–2 years", blurb: "Learn the queue. Master CDD, alert triage and filing basics." },
    { key: "Mid", title: "Mid level — 2–5 years", blurb: "Own investigations. SAR/STR quality, EDD, second-line QA." },
    { key: "Senior", title: "Senior & leadership — 5+ years", blurb: "Statutory accountability, program design, regulator interface." },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">AML/KYC Careers</h1>
      <p className="mt-3 max-w-3xl text-muted">
        The compliance career ladder — from first alert queue to MLRO. What each
        role does, what employers actually ask for, and which certifications
        carry weight. Your readiness score below is computed from your real
        progress on this site.
      </p>
      <ViewTracker type="search" id="careers" />

      <div className="mt-8">
        <CareerReadiness
          perCourse={perCourse}
          loggedIn={!!user}
          serverStats={syncMetaToStats(syncMeta)}
        />
      </div>

      {/* where the jobs are posted — portals, boards, walk-ins */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">
          Where AML ops jobs actually get posted
        </h2>
        <p className="mt-1 text-sm text-muted">
          Alert-investigation roles rarely appear on generic job boards under
          obvious names — they hide inside compliance, financial-crime and
          banking-operations categories. These are the portals worth watching,
          and how to catch walk-ins and drives.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {/* high-volume India portals */}
          <div className="rounded-2xl border border-line bg-surface/60 p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              High-volume India portals
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-body">
              {[
                ["Naukri.com", "https://www.naukri.com", "Largest India volume — search \"transaction monitoring\", \"AML analyst\", \"financial crime\", \"alert investigation\" + city."],
                ["LinkedIn", "https://www.linkedin.com/jobs", "Set alerts for the exact JD title — \"Process Associate TMS\", \"TM Analyst\", \"Alert Management\" — and turn on #OpenToWork for recruiter inbound."],
                ["Foundit (Monster India)", "https://www.foundit.in", "Same filters as Naukri; catches reqs the big two miss."],
                ["Instahyre + Cutshort", "https://www.instahyre.com", "Compliance & risk roles at startups/fintechs — less noise, faster loops."],
                ["TimesJobs + Shine", "https://www.timesjobs.com", "Backup volume; good for walk-in aggregations."],
              ].map(([name, url, tip]) => (
                <li key={name} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>
                    <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-ink hover:text-emerald-400">
                      {name}
                    </a>
                    <span className="block text-xs leading-5 text-muted">{tip}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* niche + remote boards */}
          <div className="rounded-2xl border border-line bg-surface/60 p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-400">
              Niche &amp; remote boards
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-body">
              {[
                ["We Work Remotely + RemoteOK", "https://weworkremotely.com", "Fintech compliance roles — filter \"finance\" / \"compliance\"."],
                ["CryptoJobsList + web3.career", "https://cryptojobslist.com", "VASP/crypto compliance — where blockchain-analytics skills pay off most."],
                ["Wellfound (AngelList)", "https://wellfound.com", "Startup compliance hires — SAR drafting + TM rules at fintechs."],
                ["AML RightSource + AML Incubator careers", "https://amlrightsource.com", "Entry-level remote investigator roles — some train from zero."],
                ["Company career pages", "https://guidehouse.wd1.myworkdayjobs.com", "Guidehouse, NTT DATA, Capgemini, Accenture, TCS DLF, Genpact, Barclays, Deutsche, JPM, GS — follow each directly; agency reposts lag by days."],
              ].map(([name, url, tip]) => (
                <li key={name} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                  <span>
                    <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-ink hover:text-sky-400">
                      {name}
                    </a>
                    <span className="block text-xs leading-5 text-muted">{tip}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* walk-ins, drives, referrals */}
          <div className="rounded-2xl border border-line bg-surface/60 p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
              Walk-ins, drives &amp; referrals
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-body">
              {[
                ["apna.co + Freshersworld", "https://apna.co", "Blue-collar-style app with ops/compliance walk-in drives — entry-level TM associate roles appear here first."],
                ["College placement cells", "—", "Chennai clusters (SSN, Loyola, SRM, Anna University) get TCS/Accenture/Genpact/Guidehouse drive notifications before they hit portals."],
                ["Staffing agencies", "https://www.randstad.in", "TeamLease, Quess, Randstad, Adecco, Teamware, MANITEC — banks outsource alert queues to these; they hire continuously."],
                ["Employee referrals", "—", "The highest-conversion channel for bank FCC roles — message analysts on LinkedIn; most reqs never reach portals."],
                ["IBPS / PSU notifications", "https://www.ibps.in", "SBI, BoB, Canara etc. hire compliance officers via IBPS/SO circulars — different track, worth monitoring."],
              ].map(([name, url, tip]) => (
                <li key={name} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                  <span>
                    {url === "—" ? (
                      <span className="font-semibold text-ink">{name}</span>
                    ) : (
                      <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-ink hover:text-amber-300">
                        {name}
                      </a>
                    )}
                    <span className="block text-xs leading-5 text-muted">{tip}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-4 text-xs leading-5 text-emerald-100/90">
          <span className="font-semibold">Alert setup that works:</span> on
          LinkedIn and Naukri, save searches for{" "}
          <span className="font-mono">transaction monitoring</span>,{" "}
          <span className="font-mono">alert investigation</span>,{" "}
          <span className="font-mono">financial crime analyst</span> and{" "}
          <span className="font-mono">AML associate</span> across Chennai,
          Hyderabad, Bengaluru, Mumbai and Remote — fresh postings for this
          role family appear daily, and early applicants get the interview.
        </div>
      </section>

      {/* compliance disciplines — the adjacent fields beyond the alert queue */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">
          Financial crime &amp; compliance — the disciplines
        </h2>
        <p className="mt-1 text-sm text-muted">
          &ldquo;AML analyst&rdquo; is only one seat at the table. These are the
          neighbouring disciplines employers hire for — each with its own JD
          language, progression path and skills screen. Pick one to filter the
          openings feed below.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(DISCIPLINES) as Discipline[]).map((d) => {
            const meta = DISCIPLINES[d];
            const count = JOB_FEED.filter((j) => disciplineOf(j) === d).length;
            const active = activeDisc === d;
            return (
              <Link
                key={d}
                href={`/careers?disc=${d}#open-roles`}
                className={`group rounded-xl border p-4 transition-colors ${
                  active
                    ? "border-emerald-400/60 bg-emerald-400/10"
                    : "border-line bg-surface/60 hover:border-emerald-400/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink group-hover:text-emerald-300">
                    {meta.label}
                  </h3>
                  <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[9px] font-bold text-faint">
                    {count} open
                  </span>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-5 text-muted">
                  {meta.blurb}
                </p>
                <p className="mt-2.5 text-[10.5px] font-medium text-emerald-400/90">
                  Prep: {meta.tool.label} →
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* live openings feed — curated real postings with dates + prep links */}
      <section id="open-roles" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight">Open roles right now</h2>
        <p className="mt-1 text-sm text-muted">
          Curated from live postings — Chennai, other Indian hubs and remote.
          Every card shows the post date and application window, the actual
          roles &amp; responsibilities, and a prep link into the tool that
          matches the JD. Filter by region, mode, type and experience.
        </p>
        <div className="mt-5">
          <JobFeed initialDisc={activeDisc ?? undefined} />
        </div>
        <p className="mt-3 text-[11px] leading-5 text-faint">
          India reqs are hand-curated and verified against the source; the
          remote layer above is pulled live from public job APIs. Req close
          dates move fast — always confirm on the original posting, and
          walk-in dates especially.
        </p>
      </section>

      {/* decision chain */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">Who makes the final call</h2>
        <p className="mt-1 text-sm text-muted">
          The escalation chain — analysts recommend, the MLRO decides, the board
          oversees. SAR filing is mandatory once suspicion exists; the MLRO
          cannot &ldquo;decide&rdquo; not to file a valid one.
        </p>
        <div className="mt-6 space-y-2">
          {decisionChain.map((d, i) => (
            <div
              key={d.step}
              className={`flex flex-col gap-2 rounded-xl border px-5 py-4 sm:flex-row sm:items-center ${
                i === 2
                  ? "border-emerald-400/50 bg-emerald-400/5"
                  : "border-line bg-surface/50"
              }`}
            >
              <span className="font-mono text-xs font-bold text-emerald-400">{d.step}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink">{d.actor}</p>
                <p className="text-xs leading-5 text-muted">{d.decides}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                  i === 2
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "bg-surface-2 text-muted"
                }`}
              >
                {d.call}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ladder */}
      {levels.map((lv) => {
        const roles = careerRoles.filter((r) => r.level === lv.key);
        return (
          <section key={lv.key} className="mt-14">
            <h2 className="text-2xl font-bold tracking-tight">{lv.title}</h2>
            <p className="mt-1 text-sm text-muted">{lv.blurb}</p>
            <div className="mt-6 space-y-5">
              {roles.map((r) => (
                <article key={r.slug} className="rounded-2xl border border-line bg-surface/60 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-ink">{r.title}</h3>
                      <p className="mt-0.5 text-xs font-medium text-emerald-400">{r.aliases}</p>
                      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300/90">
                        Final call: {r.authority}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                      {r.level}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-5 md:grid-cols-3">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Day to day</h4>
                      <ul className="mt-2 space-y-1.5">
                        {r.responsibilities.map((x) => (
                          <li key={x} className="flex gap-2 text-sm leading-6 text-body">
                            <span className="text-emerald-400">▸</span>{x}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">To get hired</h4>
                      <ul className="mt-2 space-y-1.5">
                        {r.requirements.map((x) => (
                          <li key={x} className="flex gap-2 text-sm leading-6 text-body">
                            <span className="text-sky-400">▸</span>{x}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Certifications that help</h4>
                      <ul className="mt-2 space-y-1.5">
                        {r.certifications.map((x) => (
                          <li key={x} className="flex gap-2 text-sm leading-6 text-body">
                            <span className="text-violet-400">▸</span>{x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {r.courses && r.courses.length > 0 && (
                    <div className="mt-4 border-t border-line/60 pt-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">
                        Course path for this role
                      </h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {r.courses.map((slug, i) => {
                          const c = courses.find((x) => x.slug === slug);
                          return c ? (
                            <Link
                              key={slug}
                              href={`/courses/${slug}`}
                              className="rounded-full border border-sky-400/30 bg-sky-400/5 px-3 py-1 text-[11px] font-medium text-sky-300 transition-colors hover:border-sky-400/60"
                            >
                              {i + 1}. {c.title}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}

      {/* certifications */}
      <section className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight">Certification guide</h2>
        <p className="mt-1 text-sm text-muted">
          Honest weighting — CAMS and ICA dominate; everything else is situational.
        </p>
        <div className="mt-6">
          <CertificationGuide certifications={certifications} />
        </div>
        <p className="mt-4 text-sm text-muted">
          Practise for the big three with our{" "}
          <Link href="/cert-mocks" className="font-medium text-emerald-400 hover:underline">
            full-length certification mocks
          </Link>{" "}
          — IIBF AML/KYC, NISM Series XXIV and ACAMS CAMS, built to the real
          exam format.
        </p>
      </section>

      {/* CTA */}
      <section className="mt-14 rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6 text-center">
        <h2 className="text-xl font-bold text-ink">Ready to practice?</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
          The certification course, sandbox scenarios and job simulations on this
          site map directly to the skills these roles test.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link href="/courses/kyc-cdd-tm-analyst" className="rounded-xl bg-emerald-400 px-5 py-2 text-sm font-semibold text-emerald-950 hover:scale-[1.02] transition-transform">
            Start the certification course
          </Link>
          <Link href="/job-simulation" className="rounded-xl border border-line px-5 py-2 text-sm font-medium text-ink hover:border-emerald-400/50">
            Try a job simulation
          </Link>
          <Link href="/interview-prep" className="rounded-xl border border-line px-5 py-2 text-sm font-medium text-ink hover:border-emerald-400/50">
            Interview prep
          </Link>
          <Link href="/stack" className="rounded-xl border border-line px-5 py-2 text-sm font-medium text-ink hover:border-emerald-400/50">
            Compliance stack
          </Link>
          <Link href="/tech" className="rounded-xl border border-line px-5 py-2 text-sm font-medium text-ink hover:border-emerald-400/50">
            Tech skills track
          </Link>
        </div>
      </section>
    </div>
  );
}

type CareerLevelKey = "Entry" | "Mid" | "Senior";
