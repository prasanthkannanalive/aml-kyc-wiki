import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getProgress, getSyncMeta } from "@/lib/db";
import { syncMetaToStats } from "@/lib/sync-stats";
import { courses } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import { careerRoles, certifications, decisionChain } from "@/lib/careers";
import CareerReadiness from "@/components/CareerReadiness";
import CareerLadderTabs from "@/components/CareerLadderTabs";
import CertificationGuide from "@/components/CertificationGuide";
import JobFeed from "@/components/JobFeed";
import RoleDiagnostic from "@/components/RoleDiagnostic";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML/KYC Careers — Roles, Requirements & Certifications",
  description:
    "The AML/KYC compliance career ladder — entry analyst to MLRO/CCO: responsibilities, requirements, certifications and a personal readiness tracker.",
};
export const dynamic = "force-dynamic";

const JUMP_LINKS = [
  { href: "#readiness", label: "Readiness" },
  { href: "#tips", label: "Job tips" },
  { href: "#open-roles", label: "Open roles" },
  { href: "#ladder", label: "Career ladder" },
  { href: "#certifications", label: "Certifications" },
];

export default async function CareersPage({
  searchParams,
}: {
  searchParams: Promise<{ disc?: string }>;
}) {
  const sp = await searchParams;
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

  const courseTitle = Object.fromEntries(courses.map((c) => [c.slug, c.title]));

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

      {/* sticky jump-bar — one click to the section you need */}
      <nav className="sticky top-16 z-40 -mx-4 mt-8 border-y border-line/70 bg-background/85 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {JUMP_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[12px] font-medium text-muted transition-colors hover:text-emerald-300"
            >
              {l.label}
            </a>
          ))}
          <span className="ml-auto hidden font-mono text-[10px] text-faint sm:block">
            filters save automatically
          </span>
        </div>
      </nav>

      <section id="readiness" className="mt-8 scroll-mt-32">
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <CareerReadiness
            perCourse={perCourse}
            loggedIn={!!user}
            serverStats={syncMetaToStats(syncMeta)}
          />
          <RoleDiagnostic />
        </div>
      </section>

      {/* where the jobs are posted — tucked behind a toggle */}
      <details id="tips" className="group mt-10 scroll-mt-32 rounded-2xl border border-line bg-surface/40 open:bg-surface/60">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Job hunting tips
            </p>
            <h2 className="mt-0.5 text-base font-bold text-ink">
              Where AML ops jobs actually get posted
            </h2>
          </div>
          <span className="shrink-0 text-xs font-medium text-muted transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <div className="border-t border-line/60 px-5 pb-5 pt-4">
          <p className="text-sm text-muted">
            Alert-investigation roles rarely appear on generic job boards under
            obvious names — they hide inside compliance, financial-crime and
            banking-operations categories.
          </p>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {/* high-volume India portals */}
            <div className="rounded-xl border border-line bg-surface/60 p-4">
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
            <div className="rounded-xl border border-line bg-surface/60 p-4">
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
            <div className="rounded-xl border border-line bg-surface/60 p-4">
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
        </div>
      </details>

      {/* live openings feed — capped list, filters persist, disciplines merged */}
      <section id="open-roles" className="mt-12 scroll-mt-32">
        <h2 className="text-2xl font-bold tracking-tight">Open roles right now</h2>
        <p className="mt-1 text-sm text-muted">
          Curated from live postings — Chennai, other Indian hubs and remote.
          Every card shows the post date and application window, the actual
          roles &amp; responsibilities, and a prep link into the tool that
          matches the JD. Filters save automatically between visits.
        </p>
        <div className="mt-5">
          <JobFeed initialDisc={sp.disc} />
        </div>
        <p className="mt-3 text-[11px] leading-5 text-faint">
          India reqs are hand-curated and verified against the source; the
          remote layer above is pulled live from public job APIs. Req close
          dates move fast — always confirm on the original posting, and
          walk-in dates especially. Applying somewhere else?{" "}
          <Link href="/jd-gap" className="font-medium text-emerald-400 hover:underline">
            Paste the JD → instant skill-gap checklist
          </Link>
          {" · "}
          <Link href="/resume-check" className="font-medium text-emerald-400 hover:underline">
            ATS-check your resume →
          </Link>
          {" · "}
          <Link href="/sprint" className="font-medium text-emerald-400 hover:underline">
            Prove speed on the weekly triage sprint →
          </Link>
          .
        </p>
      </section>

      {/* escalation chain — compact horizontal step cards */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">Who makes the final call</h2>
        <p className="mt-1 text-sm text-muted">
          The escalation chain — analysts recommend, the MLRO decides, the board
          oversees. SAR filing is mandatory once suspicion exists; the MLRO
          cannot &ldquo;decide&rdquo; not to file a valid one. Tap a step for
          what that level actually decides.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {decisionChain.map((d, i) => (
            <details
              key={d.step}
              className="group rounded-xl border border-line bg-surface/50 p-3 open:border-emerald-400/40 open:bg-emerald-400/5"
            >
              <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-bold text-emerald-400">{d.step}</span>
                  <span className="text-[9px] text-faint transition-transform group-open:rotate-180">▾</span>
                </div>
                <p className="mt-1 text-[11px] font-semibold leading-4 text-ink">{d.actor}</p>
                <p className={`mt-1 text-[9.5px] leading-4 ${i === 2 ? "font-semibold text-emerald-300" : "text-muted"}`}>
                  {d.call}
                </p>
              </summary>
              <p className="mt-2 border-t border-line/60 pt-2 text-[10.5px] leading-4 text-muted">
                {d.decides}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* career ladder — tabbed by level */}
      <section id="ladder" className="mt-14 scroll-mt-32">
        <h2 className="text-2xl font-bold tracking-tight">Career ladder</h2>
        <p className="mt-1 text-sm text-muted">
          Ten roles across three levels — pick your stage to see what the job
          actually involves, what employers screen for, and the course path.
        </p>
        <div className="mt-6">
          <CareerLadderTabs roles={careerRoles} courseTitle={courseTitle} />
        </div>
      </section>

      {/* certifications */}
      <section id="certifications" className="mt-14 scroll-mt-32">
        <h2 className="text-2xl font-bold tracking-tight">Certification guide</h2>
        <p className="mt-1 text-sm text-muted">
          Honest weighting — CAMS and ICA dominate; everything else is situational.
          Filter by region and level to skip credentials that don&apos;t apply to
          you.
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
