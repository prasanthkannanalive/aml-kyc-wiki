import Link from "next/link";
import { categories, courses, featuredReads, interviewSections, leaderboard, totalChapters } from "@/lib/content";
import { getSiteFlags } from "@/lib/db";
import CourseCard from "@/components/CourseCard";
import HeroIntro from "@/components/fx/HeroIntro";
import ScrollReveal from "@/components/fx/ScrollReveal";
import AnimatedCounter from "@/components/fx/AnimatedCounter";
import LaunderingFlow from "@/components/fx/LaunderingFlow";
import Explainers from "@/components/Explainers";
import { getLang, t } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getProgress, getCourseReads } from "@/lib/db";
import { courseReadStats } from "@/lib/coverage";
import { getCourse } from "@/lib/content";
import { disciplines } from "@/lib/disciplines";

export default async function Home() {
  const lang = await getLang();
  const flags = await getSiteFlags();
  const pinned = new Set(flags.featuredCourses);
  const courseOrder = [...courses].sort(
    (a, b) =>
      Number(b.featured || pinned.has(b.slug)) - Number(a.featured || pinned.has(a.slug))
  );
  const orderedReads = [...featuredReads].sort((a, b) => {
    const pa = flags.pinnedReads.includes(a.courseSlug) ? 0 : 1;
    const pb = flags.pinnedReads.includes(b.courseSlug) ? 0 : 1;
    return pa - pb;
  });
  const readCounts = Object.fromEntries(
    await Promise.all(courses.map(async (c) => [c.slug, await getCourseReads(c.slug)]))
  );

  // resume banner — most recently viewed chapter across all courses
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
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-line/60">
        <HeroIntro />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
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
            <Link
              href="/courses"
              className="hero-anim-cta rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
            >
              {t(lang, "hero.explore")}
            </Link>
            <Link
              href="/leaderboard"
              className="hero-anim-cta rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-muted"
            >
              {t(lang, "hero.leaderboard")}
            </Link>
            <Link
              href="/walkthrough"
              className="hero-anim-cta rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/60 hover:text-emerald-300"
            >
              {t(lang, "hero.tour")}
            </Link>
          </div>
          <p className="mt-5 text-xs text-faint">
            Built by AML/KYC &amp; crypto-fraud practitioners · every course free
            to read — Pro unlocks simulations, exams &amp; tools
          </p>
          <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              { n: courses.length, l: t(lang, "home.stats.courses") },
              { n: courses.reduce((s, c) => s + totalChapters(c), 0), l: t(lang, "home.stats.chapters") },
              { n: courses.reduce((s, c) => s + c.pages, 0), l: t(lang, "home.stats.pages") },
              { n: categories.length, l: t(lang, "home.stats.categories") },
            ].map((s) => (
              <div key={s.l} className="hero-anim-stat">
                <div className="text-2xl font-bold text-emerald-400">
                  <AnimatedCounter to={s.n} format={s.n > 999 ? "locale" : "plain"} />
                </div>
                <div className="mt-1 text-sm text-muted">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How money laundering works — animated explainer */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <ScrollReveal>
          <h2 className="text-2xl font-bold tracking-tight">{t(lang, "concept.title")}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">{t(lang, "concept.sub")}</p>
          <div className="mt-6">
            <LaunderingFlow lang={lang} />
          </div>
        </ScrollReveal>
      </section>

      {/* Animated explainers */}
      <Explainers />

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <ScrollReveal>
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight">{t(lang, "home.categories")}</h2>
          <Link href="/courses" className="text-sm text-emerald-400 hover:text-emerald-300">
            {t(lang, "home.viewall")} →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={cat.slug === "glossary" ? "/glossary" : `/courses`}
              className="rounded-2xl border border-line bg-surface/50 p-5 transition-all hover:border-emerald-400/40 hover:bg-surface"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-ink">{cat.name}</h3>
                <span className="text-xs text-muted">{cat.count} entries</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted">{cat.description}</p>
            </Link>
          ))}
        </div>
        </ScrollReveal>
      </section>

      {/* Practice disciplines */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <ScrollReveal>
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Practice disciplines</h2>
            <p className="mt-2 text-sm text-muted">
              Focused operating guides for the AML/KYC disciplines behind the courses.
            </p>
          </div>
          <Link href="/disciplines" className="text-sm text-emerald-400 hover:text-emerald-300">
            All disciplines →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {disciplines.map((d) => (
            <Link
              key={d.slug}
              href={`/disciplines/${d.slug}`}
              className="rounded-2xl border border-line bg-surface/50 p-5 transition-all hover:border-emerald-400/40 hover:bg-surface"
            >
              <h3 className="font-semibold text-ink">{d.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted line-clamp-3">{d.overview}</p>
            </Link>
          ))}
        </div>
        </ScrollReveal>
      </section>

      {/* Interactive practice */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <ScrollReveal>
        <h2 className="text-2xl font-bold tracking-tight">Learn by doing</h2>
        <p className="mt-2 text-sm text-muted">
          Interactive tools, simulations, vendor landscape and daily games — not just reading.{" "}
          <span className="text-emerald-400">No account needed — try them right now.</span>
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {[
            {
              href: "/job-simulation",
              title: "Job Simulation",
              sub: "Work a real analyst shift — triage alerts, run EDD, file SARs. Every decision scored.",
              tag: "Roleplay",
            },
            {
              href: "/tools",
              title: "Interactive Tools",
              sub: "CDD risk calculator, UBO threshold calculator and SAR deadline timer — run them in your browser.",
              tag: "Calculators",
            },
            {
              href: "/sandbox",
              title: "Alert Sandbox",
              sub: "Work mock KYC, UBO and SAR scenarios and get instant disposition feedback.",
              tag: "Simulation",
            },
            {
              href: "/arcade",
              title: "AML Arcade",
              sub: "Five daily brain games — typology sorting, AMLdle, timed recognition and more.",
              tag: "Daily games",
            },
            {
              href: "/challenge",
              title: "Daily Challenge",
              sub: "Five AML calls a day, same for everyone — submit your score to today's leaderboard.",
              tag: "Daily competition",
            },
            {
              href: "/stack",
              title: "Compliance Stack",
              sub: "The platforms teams actually use — blockchain analytics, KYC screening, SAR workflow and guided demos.",
              tag: "Vendor landscape",
            },
          ].map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group rounded-2xl border border-line bg-surface/50 p-5 transition-all hover:border-emerald-400/40 hover:bg-surface"
            >
              <span className="rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                {t.tag}
              </span>
              <h3 className="mt-2 font-semibold text-ink group-hover:text-emerald-300">{t.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted">{t.sub}</p>
            </Link>
          ))}
        </div>
        </ScrollReveal>
      </section>

      {/* Featured courses */}
      <section className="border-y border-line/60 bg-surface/30">
        <ScrollReveal className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight">{t(lang, "home.courses")}</h2>
          <p className="mt-2 text-sm text-muted">
            {t(lang, "home.courses.sub")}
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {courseOrder.map((c) => (
              <CourseCard key={c.slug} course={c} liveReads={readCounts[c.slug]} progressPct={progressPct[c.slug]} />
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* Training sessions */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <ScrollReveal>
        <Link
          href="/training"
          className="group flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-emerald-400/10 to-transparent p-8 transition-colors hover:border-emerald-400/60 sm:flex-row sm:items-center"
        >
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              {t(lang, "training.banner.title")}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {t(lang, "training.banner.sub")}
            </p>
          </div>
          <span className="shrink-0 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors group-hover:bg-emerald-300">
            {t(lang, "training.banner.cta")} →
          </span>
        </Link>
        </ScrollReveal>
      </section>

      {/* Enforcement cases banner */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <ScrollReveal>
        <Link
          href="/cases"
          className="group flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-400/30 bg-gradient-to-r from-red-400/10 to-transparent p-8 transition-colors hover:border-red-400/60 sm:flex-row sm:items-center"
        >
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              {t(lang, "cases.banner.title")}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {t(lang, "cases.banner.sub")}
            </p>
          </div>
          <span className="shrink-0 rounded-lg bg-red-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors group-hover:bg-red-300">
            {t(lang, "cases.banner.cta")} →
          </span>
        </Link>
        </ScrollReveal>
      </section>

      {/* Resume last lesson */}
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

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <ScrollReveal>
        <Link
          href="/interview-prep"
          className="group flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-emerald-400/10 to-transparent p-8 transition-colors hover:border-emerald-400/60 sm:flex-row sm:items-center"
        >
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              {t(lang, "interview.banner.title")}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {interviewSections.reduce((n, s) => n + s.items.length, 0)}{" "}
              {t(lang, "interview.banner.sub")}
            </p>
          </div>
          <span className="shrink-0 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors group-hover:bg-emerald-300">
            {t(lang, "interview.banner.cta")} →
          </span>
        </Link>
        </ScrollReveal>
      </section>

      {/* Leaderboard + featured reads */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <ScrollReveal>
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-bold tracking-tight">{t(lang, "home.mostreads")}</h2>
              <Link href="/leaderboard" className="text-sm text-emerald-400 hover:text-emerald-300">
                {t(lang, "home.fulleaderboard")} →
              </Link>
            </div>
            <div className="mt-6 space-y-3">
              {leaderboard.slice(0, 5).map((e) => (
                <Link
                  key={e.title}
                  href={`/courses/${e.courseSlug}`}
                  className="flex items-center gap-4 rounded-xl border border-line bg-surface/50 p-4 transition-colors hover:border-emerald-400/40"
                >
                  <span className="w-8 text-center text-lg font-bold text-faint">
                    {e.rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-medium text-ink">{e.title}</h3>
                      <span
                        className={`text-xs ${
                          e.trend === "up"
                            ? "text-emerald-400"
                            : e.trend === "down"
                              ? "text-red-400"
                              : "text-muted"
                        }`}
                      >
                        {e.trend === "up" ? "▲" : e.trend === "down" ? "▼" : "—"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {e.category} · {e.reads.toLocaleString()} reads · {e.mins} min
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold tracking-tight">{t(lang, "home.featured")}</h2>
            <div className="mt-6 space-y-4">
              {orderedReads.map((r) => (
                <Link
                  key={r.title}
                  href={`/courses/${r.courseSlug}`}
                  className="block rounded-xl border border-line bg-surface/50 p-5 transition-colors hover:border-emerald-400/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wide text-emerald-400">
                      {r.tag}
                    </span>
                    <span className="text-xs text-muted">{r.mins} min read</span>
                  </div>
                  <h3 className="mt-2 font-semibold text-ink">{r.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{r.blurb}</p>
                  <p className="mt-2 text-xs text-muted">{r.course} course</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
        </ScrollReveal>
      </section>

      {/* About the curriculum — credibility */}
      <section className="border-t border-line/60 bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight">About the curriculum</h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              Built by practitioners with hands-on experience in AML/KYC operations,
              transaction monitoring, sanctions screening and on-chain crypto
              compliance. Content is aligned with{" "}
              <span className="text-ink">FATF Recommendations</span>,{" "}
              <span className="text-ink">FIU-IND</span> reporting guidance,{" "}
              <span className="text-ink">FinCEN</span> SAR practice and{" "}
              <span className="text-ink">Wolfsberg</span> group principles — then
              pressure-tested in scored simulations, not just read.
            </p>
            <p className="mt-3 text-sm leading-7 text-muted">
              Unlike static PDF courses, every chapter ships with animated
              explainers, and the platform scores live analyst decision-making
              through the Job Simulation, Alert Sandbox and Cert Mocks.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing strip */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight">Simple pricing</h2>
        <p className="mt-2 text-sm text-muted">
          Every course is free to read. Pay only when you want the scored tools.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            {
              name: "Free",
              price: "₹0",
              period: "forever",
              points: [
                "All 7 certification courses · 756 pages",
                "Daily Challenge & public glossary",
                "1 sample Alert Sandbox scenario",
                "Leaderboard & community tools",
              ],
              cta: { label: "Start free", href: "/signup" },
              highlight: false,
            },
            {
              name: "Pro Analyst",
              price: "₹999",
              period: "/month · ₹7,999/year",
              points: [
                "Unlimited Alert Sandbox & Job Simulations",
                "All Cert Mocks & course badges",
                "86 interview-prep Q&As with explanations",
                "50% off automatically at 10% coverage",
              ],
              cta: { label: "Get Pro", href: "/pricing" },
              highlight: true,
            },
            {
              name: "Team / Fintech",
              price: "Custom",
              period: "cohort licensing",
              points: [
                "Seat management & cohort tracking",
                "Custom SOP alert scenarios",
                "Team leaderboard & progress reports",
                "Priority onboarding call",
              ],
              cta: { label: "Request a demo", href: "/contact" },
              highlight: false,
            },
          ].map((t) => (
            <div
              key={t.name}
              className={`flex flex-col rounded-2xl border p-6 ${
                t.highlight
                  ? "border-emerald-400/50 bg-emerald-400/5"
                  : "border-line bg-surface/50"
              }`}
            >
              <h3 className="text-sm font-semibold uppercase tracking-wide text-ink">{t.name}</h3>
              <p className="mt-2 text-2xl font-bold text-ink">
                {t.price}
                <span className="ml-1 text-xs font-normal text-muted">{t.period}</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-muted">
                {t.points.map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span className="text-emerald-400">✓</span>
                    {pt}
                  </li>
                ))}
              </ul>
              <Link
                href={t.cta.href}
                className={`mt-6 block rounded-xl py-2.5 text-center text-sm font-semibold transition-colors ${
                  t.highlight
                    ? "bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
                    : "border border-line text-ink hover:border-emerald-400/40"
                }`}
              >
                {t.cta.label}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* B2B — teams & fintechs */}
      <section className="border-t border-line/60 bg-gradient-to-b from-emerald-400/5 to-transparent">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                For compliance teams &amp; fintechs
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                Train analysts on real alert scenarios before they touch your
                queue. AML/KYC Wiki works as a turnkey onboarding assessment and
                continuous upskilling platform for banks, KPOs, consultancies and
                VASPs — cohort tracking, shared leaderboards and custom SOP-based
                alert scenarios included.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-muted">
                {[
                  "Cohort progress dashboards & team leaderboard",
                  "Custom alert scenarios mapped to your SOPs",
                  "Seat licensing with volume pricing",
                  "Verified completion certificates per analyst",
                ].map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span className="text-emerald-400">✓</span>
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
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
            <div className="rounded-2xl border border-line bg-surface/60 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
                Why teams pick us
              </p>
              <p className="mt-3 text-sm leading-7 text-muted">
                Most AML training is a PDF and a quiz. Here, every analyst works
                scored shifts against realistic alerts — you see exactly who can
                disposition a case and who needs coaching, per typology, per
                week.
              </p>
              <p className="mt-3 text-sm leading-7 text-muted">
                Built for fintechs onboarding lean compliance teams and
                consultancies placing analysts — one platform, measurable
                outcomes.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
