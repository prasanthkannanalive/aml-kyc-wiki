import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getProgress, getSyncMeta } from "@/lib/db";
import { syncMetaToStats } from "@/lib/sync-stats";
import { courses } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import { careerRoles, certifications, decisionChain } from "@/lib/careers";
import { JOB_FEED } from "@/lib/job-feed";
import { getRegFeed } from "@/lib/reg-feed";
import { jsonLdScript } from "@/lib/jsonld";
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
  alternates: { canonical: "/careers" },
};
export const dynamic = "force-dynamic";

const JUMP_LINKS = [
  { href: "#open-roles", label: "Open roles" },
  { href: "#readiness", label: "Your readiness" },
  { href: "#ladder", label: "Career ladder" },
  { href: "#certifications", label: "Certifications" },
  { href: "#tips", label: "Job tips" },
];

function relDate(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const days = Math.floor((Date.now() - t) / 864e5);
  if (days <= 0) return "today";
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const QUICK_PATH = [
  {
    step: "1",
    title: "See what's hiring",
    body: "Live AML/KYC openings — Chennai, other hubs and remote. Every card links to the real posting plus the exact course chapter that preps for it.",
    href: "#open-roles",
    cta: "Browse openings",
  },
  {
    step: "2",
    title: "Check your readiness",
    body: "A score computed from your real progress on this site — chapters done, exam, simulations — mapped to the roles you're closest to.",
    href: "#readiness",
    cta: "See my score",
  },
  {
    step: "3",
    title: "Start the right course",
    body: "Pick your track below — each role card lists the course path and a one-click jump into chapter one.",
    href: "#ladder",
    cta: "Pick a track",
  },
];

export default async function CareersPage({
  searchParams,
}: {
  searchParams: Promise<{ disc?: string; level?: string }>;
}) {
  const sp = await searchParams;
  // ?level=entry|mid|senior deep-links the open-roles feed to that band
  const LEVEL_EXP: Record<string, string> = { entry: "0-2", mid: "2-5", senior: "5+" };
  const initialExp = sp.level ? LEVEL_EXP[sp.level.toLowerCase()] : undefined;
  const user = await getSessionUser();
  const feed = await getRegFeed();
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
  const courseStart = Object.fromEntries(
    courses
      .map((c) => [c.slug, listChapters(c.slug)[0]?.num] as const)
      .filter((e): e is readonly [string, string] => !!e[1])
  );

  const jobPostings = JOB_FEED.map((j) => ({
    "@type": "JobPosting",
    title: j.title,
    description:
      j.responsibilities.join(" ") +
      ` Skills screened: ${j.watchFor.join(", ")}.` +
      ` Source: ${j.source.label} — ${j.source.url}`,
    url: j.source.url,
    datePosted: j.postedAt,
    ...(j.lastDate ? { validThrough: j.lastDate } : {}),
    employmentType: "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: j.company },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: j.location,
        addressCountry: "IN",
      },
    },
    ...(j.workMode === "Remote" ? { jobLocationType: "TELECOMMUTE" } : {}),
    experienceRequirements: {
      "@type": "OccupationalExperienceRequirements",
      monthsOfExperience: j.expMin * 12,
    },
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: jobPostings.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: p,
            })),
          }),
        }}
      />
      <h1 className="text-3xl font-bold tracking-tight">AML/KYC Careers</h1>
      <p className="mt-3 max-w-3xl text-muted">
        Compliance jobs — from first alert queue to MLRO. Three steps: see what&apos;s
        hiring, check how ready you are, start the course for your track.
      </p>
      <ViewTracker type="search" id="careers" />

      {/* 3-step quick path — the whole page in one glance */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {QUICK_PATH.map((s) => (
          <a
            key={s.step}
            href={s.href}
            className="group rounded-2xl border border-line bg-surface/50 p-4 transition-colors hover:border-emerald-400/40 hover:bg-emerald-400/5"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15 font-mono text-[11px] font-bold text-emerald-300">
                {s.step}
              </span>
              <span className="text-sm font-bold text-ink">{s.title}</span>
            </div>
            <p className="mt-2 text-[12px] leading-5 text-muted">{s.body}</p>
            <span className="mt-2.5 inline-block text-[11px] font-semibold text-emerald-400 group-hover:underline">
              {s.cta} →
            </span>
          </a>
        ))}
      </div>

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

      {/* live openings feed — capped list, filters persist, disciplines merged */}
      <section id="open-roles" className="mt-12 scroll-mt-32">
        <h2 className="text-2xl font-bold tracking-tight">Open roles right now</h2>
        <p className="mt-1 text-sm text-muted">
          Live postings — expand any card for responsibilities, the matching
          course chapters, and a 7-day prep kit. Filters save automatically.
        </p>
        <div className="mt-5">
          <JobFeed initialDisc={sp.disc} initialExp={initialExp} />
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

      {/* industry pulse — live regulatory headlines that drive hiring */}
      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Industry pulse</h2>
            <p className="mt-1 text-sm text-muted">
              Regulatory moves are what create compliance headcount — these are
              the headlines employers are reacting to right now. Refreshed hourly.
            </p>
          </div>
          <Link href="/regulators" className="text-xs font-semibold text-emerald-400 hover:underline">
            Full regulatory watch →
          </Link>
        </div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {feed.slice(0, 6).map((item, i) => (
            <a
              key={i}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-line bg-surface/50 px-4 py-3 transition-colors hover:border-emerald-400/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-line bg-background/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  {item.source}
                </span>
                <span className="font-mono text-[10px] text-faint">{relDate(item.date)}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-[13px] font-medium leading-5 text-ink group-hover:text-emerald-300">
                {item.title}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* career ladder — tabbed by level */}
      <section id="ladder" className="mt-14 scroll-mt-32">
        <h2 className="text-2xl font-bold tracking-tight">Career ladder</h2>
        <p className="mt-1 text-sm text-muted">
          Pick your level — each role shows the day-to-day, what employers screen
          for, the certs that matter, and the course path. Tap &ldquo;open roles&rdquo;
          to see live jobs at that stage.
        </p>
        <div className="mt-6">
          <CareerLadderTabs roles={careerRoles} courseTitle={courseTitle} courseStart={courseStart} />
        </div>
      </section>

      {/* certifications */}
      <section id="certifications" className="mt-14 scroll-mt-32">
        <h2 className="text-2xl font-bold tracking-tight">Certification guide</h2>
        <p className="mt-1 text-sm text-muted">
          Which credentials employers actually weight — filter by region and
          level. Practise with{" "}
          <Link href="/cert-mocks" className="font-medium text-emerald-400 hover:underline">
            full-length mocks
          </Link>{" "}
          for IIBF, NISM XXIV and CAMS.
        </p>
        <div className="mt-6">
          <CertificationGuide certifications={certifications} />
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

      {/* escalation chain — compact horizontal step cards */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">Who makes the final call</h2>
        <p className="mt-1 text-sm text-muted">
          Analysts recommend, the MLRO decides, the board oversees. Tap a step
          to see what that level actually decides.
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
