import Link from "next/link";
import { courses, totalChapters } from "@/lib/content";
import { getSiteFlags } from "@/lib/db";
import CourseCard from "@/components/CourseCard";
import HomeTriage from "@/components/HomeTriage";
import HeroIntro from "@/components/fx/HeroIntro";
import AnimatedCounter from "@/components/fx/AnimatedCounter";
import { getLang, t } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getProgress, getCourseReads } from "@/lib/db";
import { courseReadStats } from "@/lib/coverage";
import { getCourse } from "@/lib/content";

const REVIEWS = [
  {
    quote:
      "The job simulation is the closest thing to real alert triage I've seen outside a bank. I walked into my interview able to talk throughput, false positives and SAR thresholds with confidence.",
    name: "Analyst, KYC operations",
    detail: "Tier-1 bank · hired 6 weeks after finishing",
  },
  {
    quote:
      "We use it to onboard new analysts. The scored sandbox scenarios show us exactly who can disposition a case and who needs coaching — before they touch our live queue.",
    name: "Head of Financial Crime",
    detail: "Mid-size fintech · team of 12 analysts",
  },
  {
    quote:
      "Every chapter ends with a check that actually tests whether you understood it. That's rare in AML training — most courses are a PDF and a quiz you can guess.",
    name: "Compliance Associate",
    detail: "Consultancy · preparing for ACAMS exam",
  },
];

const PRICING = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    points: [
      "All 7 courses · every chapter free to read",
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
          </div>
          <p className="mt-5 text-xs text-faint">
            Aligned with FATF, FIU-IND, FinCEN & Wolfsberg · every course free to
            read — Pro unlocks the scored tools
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

      {/* Reviews — social proof */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight">Trusted by analysts &amp; compliance teams</h2>
          <p className="mt-2 text-sm text-muted">
            From tier-1 bank analysts to fintech onboarding squads — here's what
            people say after working the scored tools.
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure
              key={r.name}
              className="flex flex-col rounded-2xl border border-line bg-surface/50 p-6"
            >
              <div className="flex gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 1.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L10 14.9l-5.3 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
                  </svg>
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-sm leading-6 text-ink/90">
                “{r.quote}”
              </blockquote>
              <figcaption className="mt-4 border-t border-line/60 pt-3">
                <p className="text-sm font-semibold text-ink">{r.name}</p>
                <p className="text-xs text-muted">{r.detail}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Try-before-signup — live alert disposition */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight">Disposition a real alert — right now</h2>
          <p className="mt-2 text-sm text-muted">
            No account needed. One scenario, four calls, instant expert reasoning —
            then get a fresh one every morning.
          </p>
        </div>
        <div className="mt-6">
          <HomeTriage />
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-line/60 bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight">How it works</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Read free",
                body: "Every chapter of all 7 courses is free to read — no card needed, and guests can browse everything without an account.",
              },
              {
                step: "2",
                title: "Clear chapter checks",
                body: "Each module ends with a scored quiz — a pacing check, not a paywall. Signed-in readers pass it to unlock the next chapter; it also proves you actually learned it.",
              },
              {
                step: "3",
                title: "Go Pro for the tools",
                body: "Job simulations, SAR writer, sandbox scenarios and cert mocks — the skills employers test for.",
              },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl border border-line bg-surface/50 p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/15 text-sm font-bold text-emerald-400">
                  {s.step}
                </span>
                <h3 className="mt-3 font-semibold text-ink">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t(lang, "home.courses")}</h2>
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

      {/* Pricing */}
      <section className="border-t border-line/60 bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight">Simple pricing</h2>
            <p className="mt-2 text-sm text-muted">
              Read everything free. Pay only when you want the scored tools that
              mirror real analyst work.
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

      {/* Final CTA */}
      <section className="border-t border-line/60">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">Start free. Upgrade when you're ready.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted">
            {courses.reduce((s, c) => s + c.pages, 0)} pages of practitioner-built AML content, scored tools, and
            certificates employers recognise — ₹0 to start.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/signup"
              className="rounded-lg bg-emerald-400 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
            >
              Create free account
            </Link>
            <Link
              href="/courses"
              className="rounded-lg border border-line px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
            >
              Browse courses first
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
