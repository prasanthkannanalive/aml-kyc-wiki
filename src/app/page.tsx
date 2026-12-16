import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { courses, totalChapters } from "@/lib/content";
import { getSiteFlags } from "@/lib/db";
import CourseCard from "@/components/CourseCard";
import LaunchBanner from "@/components/LaunchBanner";
import HomeTriage from "@/components/HomeTriage";
import HeroIntro from "@/components/fx/HeroIntro";
import HeroPath from "@/components/HeroPath";
import AnimatedCounter from "@/components/fx/AnimatedCounter";
import { getLang, t } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getProgress, getCourseReads } from "@/lib/db";
import { courseReadStats } from "@/lib/coverage";
import { getCourse } from "@/lib/content";

export const metadata: Metadata = {
  title: "AML/KYC Wiki — Free AML Training, Cert Mocks & Labs",
  description:
    "Free AML/KYC courses, certification mocks (IIBF, NISM, CAMS, CGSS), transaction-monitoring labs and SAR-writing practice for financial-crime analysts.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "AML/KYC Wiki — Free AML Training, Cert Mocks & Labs",
    description:
      "Free AML/KYC courses, certification mocks and hands-on financial-crime labs — learn, practice and get hired.",
  },
};

const PATH = [
  { step: "1", label: "Learn", body: "Read the first module of every course free — practitioner-built.", href: "#learn" },
  { step: "2", label: "Practice", body: "Disposition real alerts, write SARs, run simulations.", href: "#practice" },
  { step: "3", label: "Go Pro", body: "Unlock scored tools, mocks and verifiable badges.", href: "#pro" },
  { step: "4", label: "Get hired", body: "Live openings matched to the skills you just built.", href: "/careers" },
];

const PRICING = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    points: [
      "First module of every course · first case of every lab, free",
      "Chapter checks & daily challenge",
      "1 Alert Sandbox scenario to try",
      "Progress tracking & leaderboard",
    ],
    cta: { label: "Start free", href: "/signup" },
    highlight: false,
  },
  {
    name: "Pro Analyst",
    price: "₹999",
    period: "/month · ₹7,999/year",
    points: [
      "Job Simulation & SAR Writer",
      "All 8 Alert Sandbox scenarios",
      "Cert Mocks & verifiable badges",
      "SQL playground & on-chain TM lab",
    ],
    cta: { label: "Get Pro", href: "/pricing" },
    highlight: true,
  },
  {
    name: "Team / Fintech",
    price: "₹4,999",
    period: "/seat /year · min 5 seats",
    points: [
      "Everything in Pro, per seat",
      "Cohort progress dashboard",
      "Custom SOP alert scenarios",
      "Seat management & priority support",
    ],
    cta: { label: "Pay for seats", href: "/pricing" },
    highlight: false,
  },
];

export default async function Home() {
  const lang = await getLang();
  const flags = await getSiteFlags();
  const cookieMode = (await cookies()).get("akw-mode")?.value;
  // practice is the default — theory requires the explicit toggle
  const practiceMode = cookieMode !== "theory" && cookieMode !== "read";
  const pinned = new Set(flags.featuredCourses);
  const courseOrder = [...courses].sort(
    (a, b) =>
      Number(b.featured || pinned.has(b.slug)) - Number(a.featured || pinned.has(a.slug))
  );
  const readCounts = Object.fromEntries(
    await Promise.all(courses.map(async (c) => [c.slug, await getCourseReads(c.slug)]))
  );

  const user = await getSessionUser();
  const prog = user ? await getProgress(user.id) : {};
  const progressPct: Record<string, number> = {};
  let resume: { slug: string; title: string } | null = null;
  if (user) {
    for (const c of courses) progressPct[c.slug] = courseReadStats(prog, c.slug).pct;
    let bestKey = "";
    let bestTs = "";
    for (const [k, v] of Object.entries(prog)) {
      if (k.startsWith("chapter:") && v > bestTs) {
        bestTs = v;
        bestKey = k;
      }
    }
    if (bestKey) {
      const slug = bestKey.slice("chapter:".length).split("/")[0];
      const c = getCourse(slug);
      if (c) resume = { slug, title: c.title };
    }
  }

  // mode-aware section order — practice visitors see labs before courses
  const learnSection = (
    <section id="learn" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            {practiceMode ? "Step 2" : "Step 1"} · Learn the material
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">{t(lang, "home.courses")}</h2>
          <p className="mt-2 text-sm text-muted">{t(lang, "home.courses.sub")}</p>
        </div>
        <Link href="/courses" className="text-sm text-emerald-400 hover:text-emerald-300">
          View all →
        </Link>
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {courseOrder.map((c) => (
          <CourseCard key={c.slug} course={c} liveReads={readCounts[c.slug]} progressPct={progressPct[c.slug]} />
        ))}
      </div>
    </section>
  );

  const practiceSection = (
    <section id="practice" className="border-t border-line/60 bg-surface/30">
      <div className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          {practiceMode ? "Step 1" : "Step 2"} · Practice like an analyst
        </p>
        <div className="mt-1 max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight">Disposition a real alert — right now</h2>
          <p className="mt-2 text-sm text-muted">
            No account needed. One scenario, four calls, instant expert reasoning —
            then get a fresh one every morning.
          </p>
        </div>
        <div className="mt-6">
          <HomeTriage />
        </div>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px]">
          {[
            ["Animated lifecycle sessions — watch a transaction end-to-end", "/practice"],
            ["Full job simulation — a whole analyst shift", "/job-simulation"],
            ["Lookback lab — audit closed alerts like Big 4", "/lookback"],
            ["Examiner lab — find the reportable findings", "/examiner"],
            ["Alert sandbox — 8 scored scenarios", "/sandbox"],
            ["US TM console — work a real alert queue", "/tm-console"],
            ["SAR writer — draft narratives that pass QA", "/sar-writer"],
            ["Certification mocks — IIBF, NISM, CAMS", "/cert-mocks"],
            ["SQL IDE — the data skills JDs ask for", "/sql"],
          ].map(([label, href]) => (
            <Link key={href} href={href} className="font-medium text-emerald-400 hover:underline">
              {label} →
            </Link>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-line/60">
        <HeroIntro />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="hero-anim-badge text-sm font-medium uppercase tracking-widest text-emerald-400">
            {t(lang, "hero.badge")}
          </p>
          <h1 className="hero-anim-title mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            {t(lang, "hero.title")}
          </h1>
          <p className="hero-anim-sub mt-5 max-w-2xl text-lg leading-8 text-muted">
            {t(lang, "hero.sub")}
          </p>
          <form action="/search" method="get" className="hero-anim-cta mt-8 max-w-xl">
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface/70 px-4 py-3 shadow-lg shadow-black/5 backdrop-blur transition-colors focus-within:border-emerald-400/60">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0 text-faint">
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="m12.5 12.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                name="q"
                placeholder={t(lang, "hero.search.ph")}
                className="w-full bg-transparent text-sm text-ink placeholder-faint outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
              >
                {t(lang, "nav.search")}
              </button>
            </div>
          </form>
          <div className="mt-6 flex flex-wrap gap-3">
            {practiceMode ? (
              <>
                <Link
                  href="/challenge"
                  className="hero-anim-cta rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                >
                  Try today's challenge →
                </Link>
                <Link
                  href="/sandbox"
                  className="hero-anim-cta rounded-lg border border-emerald-400/50 px-5 py-2.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/10"
                >
                  Open the Alert Sandbox
                </Link>
                <Link
                  href="/courses"
                  className="hero-anim-cta rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-body transition-colors hover:border-emerald-400/40"
                >
                  Or browse courses
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/courses"
                  className="hero-anim-cta rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                >
                  Start learning free →
                </Link>
                <Link
                  href="/pricing"
                  className="hero-anim-cta rounded-lg border border-emerald-400/50 px-5 py-2.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/10"
                >
                  See Pro pricing
                </Link>
                <Link
                  href="/quick-start"
                  className="hero-anim-cta rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-body transition-colors hover:border-emerald-400/40"
                >
                  ⚡ 90-min Quick Start
                </Link>
              </>
            )}
          </div>

          {practiceMode && (
            <p className="mt-4 rounded-lg border border-emerald-400/25 bg-emerald-400/5 px-3.5 py-2 text-xs text-emerald-200/90">
              Practice mode — labs, drills and mocks first. Flip the
              <span className="mx-1 font-semibold text-emerald-300">Practice | Theory</span>
              switch in the header anytime to open the courses &amp; chapters.
            </p>
          )}

          {/* launch banner — appears automatically while a promo is live */}
          <LaunchBanner
            referralPct={flags.referralPromo?.active ? flags.referralPromo.discountPct : null}
            referralEndsAt={flags.referralPromo?.endsAt}
            foundingPct={flags.foundingPromo?.active ? flags.foundingPromo.discountPct : null}
          />

          {/* the loop — animated path through the whole product */}
          <HeroPath />

          <p className="mt-5 text-xs text-faint">
            Aligned with FATF, FIU-IND, FinCEN & Wolfsberg · first module of
            every course free — Pro unlocks the full programmes and scored tools
          </p>
          <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              { n: courses.length, l: t(lang, "home.stats.courses") },
              { n: courses.reduce((s, c) => s + totalChapters(c), 0), l: t(lang, "home.stats.chapters") },
              { n: courses.reduce((s, c) => s + c.pages, 0), l: t(lang, "home.stats.pages") },
            ].map((s) => (
              <div key={s.l} className="hero-anim-stat">
                <div className="text-2xl font-bold text-emerald-400">
                  <AnimatedCounter to={s.n} format={s.n > 999 ? "locale" : "plain"} />
                </div>
                <div className="mt-1 text-sm text-muted">{s.l}</div>
              </div>
            ))}
          </div>

          {/* the journey — knowledge → pro → hired */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(practiceMode ? [PATH[1], PATH[2], PATH[3]] : PATH).map((p) => (
              <a
                key={p.step}
                href={p.href}
                className="group rounded-xl border border-line bg-surface/50 p-4 transition-colors hover:border-emerald-400/40 hover:bg-emerald-400/5"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15 font-mono text-[11px] font-bold text-emerald-300">
                    {p.step}
                  </span>
                  <span className="text-sm font-bold text-ink">{p.label}</span>
                </div>
                <p className="mt-1.5 text-[12px] leading-5 text-muted">{p.body}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* How it works — the plain-English version of the loop */}
      <section className="border-b border-line/60 bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                How it works
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">Three moves from zero to job-ready</h2>
            </div>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {[
              {
                n: "1",
                title: "Read free",
                body: "The first module of every course is free to read — no card needed, and guests can browse it without an account. Pro unlocks the full programmes.",
                href: "/courses",
                cta: "Browse courses",
                icon: (
                  <path d="M-6 -4c-2.5 0-4 1-4 2.5v8c0-1.5 1.5-2.5 4-2.5 2.5 0 4 1 4 2.5v-8C8-3 5.5-4 2-4Zm0 0v8" />
                ),
              },
              {
                n: "2",
                title: "Clear chapter checks",
                body: "Each module ends with a scored quiz — a pacing check, not a paywall. Signed-in readers pass it to unlock the next chapter; it also proves you actually learned it.",
                href: "/exams",
                cta: "See the checks",
                icon: <path d="M-6 0.5-2.5 4 6-3.5" />,
              },
              {
                n: "3",
                title: "Go Pro for the tools",
                body: "Job simulations, SAR writer, sandbox scenarios and cert mocks — the skills employers test for.",
                href: "/pricing",
                cta: "Compare plans",
                icon: (
                  <>
                    <rect x="-8" y="-4" width="16" height="11" rx="1.6" />
                    <path d="M-4-4V-6A1.5 1.5 0 0 1-2.5-7.5h5A1.5 1.5 0 0 1 4-6v2" />
                  </>
                ),
              },
            ].map((s) => (
              <div
                key={s.n}
                className="group flex flex-col rounded-2xl border border-line bg-surface/60 p-5 transition-colors hover:border-emerald-400/40"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-400">
                    <svg width="16" height="16" viewBox="-10 -10 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      {s.icon}
                    </svg>
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-faint">
                    Move {s.n}
                  </span>
                </div>
                <h3 className="mt-3 font-semibold text-ink">{s.title}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-6 text-muted">{s.body}</p>
                <Link href={s.href} className="mt-3 text-[12px] font-semibold text-emerald-400 hover:underline">
                  {s.cta} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resume banner — signed-in readers */}
      {resume && (
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
          <Link
            href={`/training/${resume.slug}`}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-emerald-400/10 to-transparent px-5 py-4 transition-colors hover:border-emerald-400/60"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-400">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8.5V3.5A1.5 1.5 0 0 1 4.5 2H13v9.5H4.5A1.5 1.5 0 0 0 3 13V8.5Z" />
                  <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7H13" />
                </svg>
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Resume training
                </p>
                <p className="text-sm font-medium text-ink">{resume.title} — pick up where you left off</p>
              </div>
            </div>
            <span className="text-sm font-semibold text-emerald-400 transition-transform group-hover:translate-x-1">
              Continue →
            </span>
          </Link>
        </section>
      )}

      {/* Learn + Practice — strict modes: practice visitors see labs only */}
      {practiceMode ? (
        practiceSection
      ) : (
        <>
          {learnSection}
          {practiceSection}
        </>
      )}

      {/* Step 3 — Go Pro */}
      <section id="pro" className="border-t border-line/60">
        <div className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Step 3 · Go Pro
          </p>
          <div className="mt-1 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight">Simple pricing</h2>
            <p className="mt-2 text-sm text-muted">
              The first module of every course is free. Pay only when you want
              the full programmes and the scored tools that mirror real analyst
              work.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {PRICING.map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col rounded-2xl border p-6 ${
                  tier.highlight
                    ? "border-emerald-400/50 bg-emerald-400/5"
                    : "border-line bg-surface/50"
                }`}
              >
                <h3 className="text-sm font-semibold uppercase tracking-wide text-ink">{tier.name}</h3>
                <p className="mt-2 text-2xl font-bold text-ink">
                  {tier.price}
                  <span className="ml-1 text-xs font-normal text-muted">{tier.period}</span>
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-muted">
                  {tier.points.map((pt) => (
                    <li key={pt} className="flex gap-2">
                      <span className="text-emerald-400">✓</span>
                      {pt}
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.cta.href}
                  className={`mt-6 block rounded-xl py-2.5 text-center text-sm font-semibold transition-colors ${
                    tier.highlight
                      ? "bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
                      : "border border-line text-ink hover:border-emerald-400/40"
                  }`}
                >
                  {tier.cta.label}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Step 4 — Get hired */}
      <section className="border-t border-line/60 bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Step 4 · Get hired
          </p>
          <div className="mt-1 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Live AML/KYC openings — matched to your skills</h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Every posting links to the real req plus the exact course chapters
                that prep for it. Track applications, run mock interviews, and see
                which roles your progress already qualifies you for.
              </p>
            </div>
            <Link
              href="/careers"
              className="shrink-0 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
            >
              Browse open roles →
            </Link>
          </div>

          {/* career toolkit — what the site actually does for a job seeker */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                href: "/careers",
                title: "Live AML/KYC openings",
                body: "Real reqs refreshed daily — each posting links to the exact chapters that prep for it and the skills it tests.",
                cta: "Browse roles",
              },
              {
                href: "/job-simulation",
                title: "Job simulation",
                body: "Sit the actual analyst workflow — alert queue, investigation notes, SAR draft — scored like a hiring manager would.",
                cta: "Try a simulation",
              },
              {
                href: "/interview-prep",
                title: "Interview prep",
                body: "Role-specific question banks with model answers for KYC analyst, TM analyst, compliance and fintech roles.",
                cta: "Practice answers",
              },
              {
                href: "/jd-gap",
                title: "JD gap analyzer",
                body: "Paste a real job description — see exactly which skills you have, which you're missing, and which chapters close the gap.",
                cta: "Analyze a JD",
              },
              {
                href: "/resume-check",
                title: "Resume check",
                body: "Upload your resume — get it scored against what AML employers actually screen for, with fixes.",
                cta: "Check my resume",
              },
              {
                href: "/portfolio",
                title: "Proof-of-work portfolio",
                body: "Your completed chapters, labs and certs become a public verifiable portfolio page you can link on LinkedIn.",
                cta: "See mine →",
              },
            ].map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="group rounded-xl border border-line/70 bg-surface/40 p-4 transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-ink">{t.title}</h3>
                  <span className="text-emerald-400 transition-transform group-hover:translate-x-0.5">→</span>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted">{t.body}</p>
                <p className="mt-2 text-[11px] font-semibold text-emerald-400">{t.cta}</p>
              </Link>
            ))}
          </div>

          {/* proof strip — factual, not testimonials */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { stat: `${courses.length}`, label: "certification-aligned courses" },
              { stat: `${courses.reduce((s, c) => s + totalChapters(c), 0)}`, label: "chapters with scored checks" },
              { stat: "Live", label: "openings refreshed from real postings" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-line/70 bg-surface/40 p-4">
                <div className="text-xl font-bold text-emerald-400">{s.stat}</div>
                <div className="mt-1 text-xs text-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* B2B strip */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-line bg-gradient-to-r from-emerald-400/10 to-transparent p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold tracking-tight">For compliance teams &amp; fintechs</h2>
            <p className="mt-1 max-w-xl text-sm text-muted">
              Onboard analysts on real alert scenarios before they touch your
              queue — cohort dashboards, custom SOP scenarios and seat licensing.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <Link
              href="/contact"
              className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
            >
              Request a team demo →
            </Link>
            <Link
              href="/teams"
              className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
            >
              How teams work
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA — slim close */}
      <section className="border-t border-line/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-10 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Ready when you are.</h2>
            <p className="mt-1 text-sm text-muted">
              {courses.reduce((s, c) => s + c.pages, 0)} pages of practitioner curriculum — first module of every course free, ₹0 to start.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <Link
              href="/signup"
              className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
            >
              Create free account
            </Link>
            <Link
              href="/pricing"
              className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
            >
              See pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
