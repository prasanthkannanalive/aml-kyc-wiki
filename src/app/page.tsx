import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { courses, totalChapters } from "@/lib/content";
import { getSiteFlags } from "@/lib/db";
import CourseCard from "@/components/CourseCard";
import LaunchBanner from "@/components/LaunchBanner";
import HomeTriage from "@/components/HomeTriage";
import NeedsQuiz from "@/components/NeedsQuiz";
import CountUp from "@/components/CountUp";
import HeroIntro from "@/components/fx/HeroIntro";
import { getLang, t } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getProgress, getCourseReads } from "@/lib/db";
import { courseReadStats } from "@/lib/coverage";
import { getCourse } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "AML/KYC Wiki — Free AML Training, Cert Mocks & Labs" },
  description:
    "Free AML/KYC courses, certification mocks (IIBF, NISM, CAMS, CGSS), transaction-monitoring labs and SAR-writing practice for financial-crime analysts.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "AML/KYC Wiki — Free AML Training, Cert Mocks & Labs",
    description:
      "Free AML/KYC courses, certification mocks and hands-on financial-crime labs — learn, practice and get hired.",
  },
};

const JOB_PATH = [
  {
    title: "Learn the fundamentals",
    body: "Structured courses from AML basics to SAR writing — first module of every course is free.",
    tag: "Free",
    links: [
      ["Courses", "/courses"],
      ["AML training guide", "/aml-training"],
    ],
  },
  {
    title: "Practice the desk",
    body: "Work real alert queues, file SARs and tune TM rules — the daily job, simulated.",
    tag: "Pro",
    links: [
      ["Alert sandbox", "/sandbox"],
      ["TM console", "/tm-console"],
      ["SAR writer", "/sar-writer"],
    ],
  },
  {
    title: "Prove the skill",
    body: "Sit exam-format mocks for IIBF, NISM XXIV, CAMS and CGSS — the credentials employers filter on.",
    tag: "Pro",
    links: [
      ["Cert mocks", "/cert-mocks"],
      ["Exam prep guides", "/aml-certification-mock-tests"],
    ],
  },
  {
    title: "Build proof",
    body: "A public portfolio and skills passport — verifiable evidence of what you can actually do.",
    tag: "Pro",
    links: [
      ["Portfolio", "/portfolio"],
      ["Skills passport", "/passport"],
    ],
  },
  {
    title: "Land the job",
    body: "Live AML/KYC openings matched to your progress, plus resume checks and interview prep.",
    tag: "Free",
    links: [
      ["Open roles", "/careers"],
      ["Interview prep", "/interview-prep"],
      ["Resume check", "/resume-check"],
    ],
  },
] as const;

const SITE_OFFERS = [
  ["/courses", "11 courses, 266 chapters", "Fraud, sanctions, KYC/CDD, TM, SAR, crypto and more — structured for working analysts"],
  ["/labs", "Hands-on labs", "TM console, alert sandbox, SAR writer, SQL IDE and blockchain tracing — practice, not just reading"],
  ["/cert-mocks", "Certification mocks", "IIBF, NISM XXIV, CAMS and CGSS practice exams with explanations for every answer"],
  ["/challenge", "Daily practice", "Challenge, drills, spaced-repetition review and scored simulations to keep skills sharp"],
  ["/careers", "Career tools", "Live AML/KYC openings, resume checks, JD gap analysis and interview prep"],
  ["/quick-start", "Free to start", "First module of every course and first case of every lab — no card required"],
] as const;

export default async function Home() {
  const lang = await getLang();
  const flags = await getSiteFlags();
  const cookieMode = (await cookies()).get("akw-mode")?.value;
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

  const totalPages = courses.reduce((s, c) => s + c.pages, 0);

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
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

          {/* primary entry — signup or resume */}
          <div className="hero-anim-cta mt-8 flex flex-wrap items-center gap-3">
            {user ? (
              <>
                <Link
                  href={resume ? `/training/${resume.slug}` : "/courses"}
                  className="rounded-lg bg-emerald-400 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                >
                  {resume ? "Continue learning →" : "Open your dashboard →"}
                </Link>
                <Link
                  href="/courses"
                  className="rounded-lg border border-line px-5 py-3 text-sm font-semibold text-body transition-colors hover:border-emerald-400/40"
                >
                  Browse all courses
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="rounded-lg bg-emerald-400 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                >
                  Create free account →
                </Link>
                <Link
                  href="#try"
                  className="rounded-lg border border-emerald-400/50 px-5 py-3 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/10"
                >
                  Try a real alert first
                </Link>
                <Link
                  href="/login"
                  className="px-2 py-3 text-sm font-medium text-muted transition-colors hover:text-ink"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>

          <LaunchBanner
            referralPct={flags.referralPromo?.active ? flags.referralPromo.discountPct : null}
            referralEndsAt={flags.referralPromo?.endsAt}
            foundingPct={flags.foundingPromo?.active ? flags.foundingPromo.discountPct : null}
          />

          <p className="mt-5 text-xs text-faint">
            Aligned with FATF, FIU-IND, FinCEN &amp; Wolfsberg · first module of
            every course free — no card needed
          </p>

          {/* stats — one quiet row */}
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <span className="hero-anim-stat text-muted">
              <strong className="text-ink"><CountUp value={courses.length} /></strong> courses
            </span>
            <span className="hero-anim-stat text-muted">
              <strong className="text-ink"><CountUp value={courses.reduce((s, c) => s + totalChapters(c), 0)} /></strong> chapters
            </span>
            <span className="hero-anim-stat text-muted">
              <strong className="text-ink"><CountUp value={totalPages} /></strong> pages of curriculum
            </span>
            <span className="hero-anim-stat text-muted">
              <strong className="text-ink">₹0</strong> to start
            </span>
          </div>
        </div>
      </section>

      {/* ── Needs router ────────────────────────────────── */}
      <section className="border-b border-line/60">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Not sure where to start?
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            What do you need right now?
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Pick one — we&apos;ll point you at the exact starting point.
          </p>
          <div className="mt-6">
            <NeedsQuiz />
          </div>
        </div>
      </section>

      {/* ── Try before signup ────────────────────────────── */}
      <section id="try" className="border-b border-line/60 bg-surface/30">
        <div className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Try it — 30 seconds
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            Disposition a real alert before you sign up
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            One scenario, four calls, instant expert reasoning. This is the same
            judgment the TM console drills daily.
          </p>
          <div className="mt-6">
            <HomeTriage />
          </div>
          <div className="mt-4 text-[12px] text-faint">
            More practice:{" "}
            {[
              ["Daily challenge", "/challenge"],
              ["Alert sandbox", "/sandbox"],
              ["TM console", "/tm-console"],
              ["Certification mocks", "/cert-mocks"],
            ].map(([label, href], i) => (
              <span key={href}>
                {i > 0 && " · "}
                <Link href={href} className="font-medium text-emerald-400 hover:underline">
                  {label}
                </Link>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── What the site gives you ──────────────────────── */}
      <section className="border-b border-line/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            What you get
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            Everything an AML/KYC analyst needs to learn and prove it.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SITE_OFFERS.map(([href, title, body]) => (
              <Link
                key={href}
                href={href}
                className="group rounded-2xl border border-line/70 bg-surface/40 p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-400/50 hover:bg-emerald-400/5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-ink">{title}</h3>
                  <span className="text-emerald-400 opacity-0 transition-opacity group-hover:opacity-100">→</span>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted">{body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Courses — the learning page entry ─────────────── */}
      <section id="learn" className="border-b border-line/60 bg-surface/30">
        <div className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                Course library
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">{t(lang, "home.courses")}</h2>
              <p className="mt-2 text-sm text-muted">{t(lang, "home.courses.sub")}</p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/aml-training" className="text-sm text-muted hover:text-emerald-300">
                What is AML training? →
              </Link>
              <Link href="/courses" className="text-sm text-emerald-400 hover:text-emerald-300">
                View all →
              </Link>
            </div>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {courseOrder.map((c) => (
              <CourseCard key={c.slug} course={c} liveReads={readCounts[c.slug]} progressPct={progressPct[c.slug]} />
            ))}
          </div>

          {/* guides strip — keyword landing pages, collapsed by default */}
          <details className="group mt-8 border-t border-line/60 pt-4">
            <summary className="cursor-pointer list-none text-xs text-muted transition-colors hover:text-ink">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">Guides &amp; references</span>
              <span className="ml-2 text-faint">— 16 topics</span>
            </summary>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            {[
              ["/aml-training", "AML training"],
              ["/transaction-monitoring-training", "Transaction monitoring training"],
              ["/kyc-training", "KYC training"],
              ["/sar-writing-practice", "SAR writing practice"],
              ["/alert-investigation", "Alert investigation"],
              ["/edd-guide", "EDD guide"],
              ["/pep-screening", "PEP screening"],
              ["/aml-jobs", "AML jobs"],
              ["/aml-certification-mock-tests", "AML certification mocks"],
              ["/cams-training", "CAMS training"],
              ["/iibf-training", "IIBF training"],
              ["/nism-training", "NISM XXIV training"],
              ["/cgss-training", "CGSS training"],
              ["/tm-scenarios", "TM scenarios"],
              ["/sar-writing", "SAR writing guide"],
              ["/compare", "vs other AML tools"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-emerald-300 hover:underline">
                {label}
              </Link>
            ))}
            </div>
          </details>
        </div>
      </section>

      {/* ── Path to job ──────────────────────────────────── */}
      <section id="path" className="scroll-mt-20 border-b border-line/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            The analyst path
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            From beginner to hired — five steps.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Learn the craft, practice the desk, prove the skill, then walk into
            interviews with evidence. Steps 1 and 5 are free — steps 2–4 are
            where Pro practice pays off.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {JOB_PATH.map((s, i) => (
              <div
                key={s.title}
                className="relative rounded-2xl border border-line/70 bg-surface/40 p-5 transition-colors hover:border-emerald-400/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-emerald-400">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      s.tag === "Pro"
                        ? "bg-emerald-400 px-2.5 py-0.5 text-zinc-950"
                        : "bg-line/60 text-muted"
                    }`}
                  >
                    {s.tag}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-ink">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-muted">{s.body}</p>
                <div className="mt-4 flex flex-col gap-1.5">
                  {s.links.map(([label, href]) => (
                    <Link
                      key={href}
                      href={href}
                      className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                    >
                      {label} →
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────── */}
      <section className="border-t border-line/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-12 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Start where the alert queue starts.</h2>
            <p className="mt-1 text-sm text-muted">
              {courses.reduce((s, c) => s + c.pages, 0)} pages of practitioner curriculum — free account, ₹0 to start.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            {user ? (
              <Link
                href="/courses"
                className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
              >
                Go to learning →
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                >
                  Create free account
                </Link>
                <Link
                  href="/quick-start"
                  className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
                >
                  90-min quick start
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
