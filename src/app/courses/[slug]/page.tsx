import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { courses, getCourse, totalChapters } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import ViewTracker from "@/components/ViewTracker";
import ModuleQuiz from "@/components/ModuleQuiz";
import ModuleExplorer from "@/components/ModuleExplorer";
import FinalExam from "@/components/FinalExam";
import { MODULE_QUIZZES, FINAL_EXAM } from "@/lib/module-quizzes";
import { getCourseReads, getCourseCompletions, getProgress } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { courseReadStats } from "@/lib/coverage";
import {
  earlierModuleQuizzesPassed,
  isChapterLocked,
  isModuleGateLocked,
  moduleQuizPassed,
} from "@/lib/chapter-quizzes";
import ProGate, { chapterNeedsPro, isProPlan } from "@/components/ProGate";
import PracticeExplorer from "@/components/PracticeExplorer";
import { practiceLinksFor } from "@/lib/practice-links";
import { sessionForHref, stageForDomain } from "@/lib/lifecycle";
import { CASE_SIMS } from "@/lib/case-sims";
import CoursePath from "@/components/CoursePath";
import ExcelLabIndex from "@/components/ExcelLabIndex";
import ReaderMode from "@/components/ReaderMode";
import ReaderBar from "@/components/ReaderBar";
import { getLang } from "@/lib/i18n";
import { jsonLdScript } from "@/lib/jsonld";

export const dynamic = "force-dynamic";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";

export function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) return {};
  return {
    title: `${course.title} (${course.code})`,
    description: course.description.slice(0, 160),
    alternates: { canonical: `${siteUrl}/courses/${course.slug}` },
  };
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  const chapters = totalChapters(course);
  const others = courses.filter((c) => c.slug !== course.slug);
  const liveReads = await getCourseReads(course.slug);
  const liveCompletions = await getCourseCompletions(course.slug);
  const chList = listChapters(course.slug);
  const practiceLinks = practiceLinksFor(course.slug);
  const readable = new Set(chList.map((c) => c.num));
  const user = await getSessionUser();
  const isPro = isProPlan(user?.plan);
  const progress = user ? await getProgress(user.id) : null;
  const myStats = progress ? courseReadStats(progress, course.slug) : null;
  // Chapters gated behind an unpassed chapter quiz (signed-in readers only)
  const lockedChapters = new Set<string>();
  if (progress) {
    chList.forEach((c, i) => {
      const prevNum = i > 0 ? chList[i - 1].num : null;
      if (
        isChapterLocked(progress, course.slug, prevNum, c.num) ||
        isModuleGateLocked(progress, course.slug, c.moduleNum, c.num)
      ) {
        lockedChapters.add(c.num);
      }
    });
  }
  // Reader chrome + resume target (first unread chapter)
  const lang = await getLang();
  const readNums = new Set(
    progress
      ? Object.keys(progress)
          .filter((k) => k.startsWith(`chapter:${course.slug}/`))
          .map((k) => k.slice(`chapter:${course.slug}/`.length))
      : []
  );
  const startChapter =
    chList.find((c) => !readNums.has(c.num))?.num ?? chList[0]?.num ?? "0.0";
  const ctaLabel =
    user && myStats && myStats.read > 0 ? "Resume learning" : "Start learning";
  const readerChapters = chList.map((c) => ({
    num: c.num,
    title: c.title,
    href: `/courses/${course.slug}/chapters/${c.num}`,
  }));

  // guided path — per-module progress for the CoursePath map
  const pathModules = course.modules.map((m) => {
    const nums = m.chapters.map((c) => c.num);
    const quiz = m.quiz ?? MODULE_QUIZZES[course.slug]?.[m.num];
    return {
      num: m.num,
      title: m.title,
      chapters: nums.length,
      read: nums.filter((n) => readNums.has(n)).length,
      hasQuiz: !!quiz && quiz.length > 0,
      quizPassed: moduleQuizPassed(progress, course.slug, m.num),
      locked:
        (!isPro && chapterNeedsPro(m.num)) ||
        (!!progress &&
          nums.length > 0 &&
          isModuleGateLocked(progress, course.slug, m.num, nums[0])),
    };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${course.title} (${course.code})`,
    description: course.description,
    provider: { "@type": "Organization", name: "AML/KYC Wiki" },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6">
      <ReaderMode />
      <ReaderBar
        courseTitle={`${course.code} — ${course.title}`}
        courseHref={`/courses/${course.slug}`}
        chapters={readerChapters}
        read={myStats?.read ?? 0}
        total={chList.length}
        lang={lang}
      />
      <ViewTracker type="course" id={course.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: `${siteUrl}/`,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Courses",
                item: `${siteUrl}/courses`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: `${course.title} (${course.code})`,
                item: `${siteUrl}/courses/${course.slug}`,
              },
            ],
          }),
        }}
      />
      {/* Header */}
      <nav className="text-sm text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/courses" className="hover:text-ink">Courses</Link>
        <span className="mx-2">/</span>
        <span className="text-body">{course.title}</span>
      </nav>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="rounded-md bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
          {course.code}
        </span>
        <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs text-muted">
          {course.level}
        </span>
      </div>

      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        {course.title}
      </h1>
      <p className="mt-1 text-lg text-emerald-400/90">{course.tagline}</p>

      <div className="mt-6 flex flex-wrap gap-6 text-sm text-muted">
        <span><strong className="text-ink">{course.modules.length}</strong> modules</span>
        <span><strong className="text-ink">{chapters}</strong> chapters</span>
        <span><strong className="text-ink">{course.pages}</strong> pages</span>
        {liveReads > 0 && (
          <>
            <span><strong className="text-ink">{liveReads.toLocaleString()}</strong> reads</span>
            <span><strong className="text-ink">{liveCompletions.toLocaleString()}</strong> completions</span>
          </>
        )}
      </div>

      {/* Primary CTA — start or resume */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href={`/courses/${course.slug}/chapters/${startChapter}`}
          className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          {ctaLabel} →
        </Link>
        <a
          href="#syllabus"
          className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
        >
          Browse syllabus
        </a>
      </div>

      {myStats && myStats.read > 0 && (
        <div className="mt-5 max-w-md">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Your progress in this course</span>
            <span className="font-mono font-semibold text-emerald-300">
              {myStats.read}/{myStats.total} chapters · {myStats.pct}%
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all"
              style={{ width: `${myStats.pct}%` }}
            />
          </div>
          {myStats.pct === 100 && (
            <Link
              href={`/courses/${course.slug}/chapters/0.0`}
              className="mt-2 inline-block text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Course complete — review from the start →
            </Link>
          )}
        </div>
      )}

      {(course.lastReviewed || course.jurisdictions) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-faint">
          {course.lastReviewed && <span>Last reviewed: {course.lastReviewed}</span>}
          {course.jurisdictions && (
            <span>Jurisdictions: {course.jurisdictions.join(" · ")}</span>
          )}
        </div>
      )}

      {/* Guided path — where you are in this course */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Your path
            </p>
            <h2 className="mt-1 text-lg font-bold text-ink">Module by module</h2>
          </div>
          <p className="hidden text-[11px] text-faint sm:block">
            emerald = done · blue = in progress · amber = up next · grey = locked
          </p>
        </div>
        <div className="mt-4">
          <CoursePath modules={pathModules} />
        </div>
      </section>

      {/* Hands-on Excel lab quest map — this course has a real in-browser sheet */}
      {course.slug === "mis-excel-reporting" && (
        <ExcelLabIndex
          doneIds={
            progress
              ? Object.keys(progress)
                  .filter((k) => k.startsWith("excelpass:excel-lab/"))
                  .map((k) => k.slice("excelpass:excel-lab/".length))
              : []
          }
        />
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        {/* Main column */}
        <div className="lg:col-span-2">
          <section>
            <h2 className="text-xl font-semibold">Overview</h2>
            <p className="mt-3 leading-8 text-muted">{course.description}</p>
            {course.accreditation && (
              <p className="mt-3 text-sm text-muted">{course.accreditation}</p>
            )}
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-semibold">Who this is for</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {course.audience.map((a) => (
                <li key={a} className="flex items-start gap-2 text-sm text-muted">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  {a}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-semibold">What you&apos;ll learn</h2>
            <ul className="mt-3 space-y-2">
              {course.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-3 text-sm leading-6 text-muted">
                  <span className="mt-0.5 text-emerald-400">✓</span>
                  {o}
                </li>
              ))}
            </ul>
          </section>

          {/* Table of contents */}
          <section id="syllabus" className="mt-12 scroll-mt-20">
            <h2 className="text-xl font-semibold">Table of Contents</h2>
            <p className="mt-1 text-sm text-muted">
              {course.modules.length} modules · {chapters} chapters
            </p>
            <div className="mt-5 space-y-6">
              {readable.has("0.0") && (
                <div className="overflow-hidden rounded-2xl border border-line bg-surface/40">
                  <ul className="divide-y divide-line/60">
                    <li>
                      <Link
                        href={`/courses/${course.slug}/chapters/0.0`}
                        className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-surface/70"
                      >
                        <span className="w-10 shrink-0 font-mono text-sm text-emerald-400/80">
                          0.0
                        </span>
                        <span className="text-sm text-body">
                          Introduction &amp; how to use this guide
                        </span>
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
              {course.modules.map((m, mi) => {
                const quizQuestions =
                  m.quiz ?? MODULE_QUIZZES[course.slug]?.[m.num];
                // Module check unlocks once every readable chapter is read
                // (guests can't be tracked, so the check stays open for them).
                const moduleNums = m.chapters
                  .filter((c) => readable.has(c.num))
                  .map((c) => c.num);
                const chaptersRead =
                  !!progress && moduleNums.every((n) => readNums.has(n));
                const earlierPassed = earlierModuleQuizzesPassed(
                  progress,
                  course.slug,
                  m.num
                );
                // Module checks are never rendered for guests or readers who
                // haven't finished the module — questions/answers stay server-side.
                const moduleDone = !!progress && chaptersRead && earlierPassed;
                const mPassed = moduleQuizPassed(progress, course.slug, m.num);
                const nextMod = course.modules[mi + 1];
                const nextFirst =
                  nextMod?.chapters.find((c) => readable.has(c.num)) ??
                  nextMod?.chapters[0];
                const nextHref = nextFirst
                  ? `/courses/${course.slug}/chapters/${nextFirst.num}`
                  : "/courses";
                const nextLabel = nextMod
                  ? `Move to Module ${nextMod.num}`
                  : "Course complete — browse more";
                const modChapters = m.chapters.map((ch) => ({
                  num: ch.num,
                  title: ch.title,
                  href: `/courses/${course.slug}/chapters/${ch.num}`,
                }));
                // Modules past the free preview (module 1) are Pro-only
                const modulePaid = !isPro && chapterNeedsPro(m.num);
                return (
                <div
                  key={m.num}
                  className="overflow-hidden rounded-2xl border border-line bg-surface/40"
                >
                  <ModuleExplorer
                    slug={course.slug}
                    moduleNum={m.num}
                    moduleTitle={m.title}
                    chapters={modChapters}
                    hideChapters
                    bare
                    defaultOpen={mi === 0}
                  >
                  <ul className="mt-4 divide-y divide-line/60 rounded-lg border border-line/60">
                    {m.chapters.map((ch) => (
                      <li key={ch.num}>
                        {modulePaid ? (
                          <div
                            className="flex items-center gap-4 px-5 py-3"
                            title="Part of the paid programme — unlock with Pro"
                          >
                            <span className="w-10 shrink-0 font-mono text-sm text-faint">
                              {ch.num}
                            </span>
                            <span className="text-sm text-muted">{ch.title}</span>
                            <span className="ml-auto rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                              🔒 Pro
                            </span>
                          </div>
                        ) : readable.has(ch.num) && lockedChapters.has(ch.num) ? (
                          <div
                            className="flex items-center gap-4 px-5 py-3"
                            title="Clear the previous chapter's knowledge check to unlock"
                          >
                            <span className="w-10 shrink-0 font-mono text-sm text-faint">
                              {ch.num}
                            </span>
                            <span className="text-sm text-muted">{ch.title}</span>
                            <span className="ml-auto rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-400">
                              🔒 quiz to unlock
                            </span>
                          </div>
                        ) : readable.has(ch.num) ? (
                          <Link
                            href={`/courses/${course.slug}/chapters/${ch.num}`}
                            className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-surface/70"
                          >
                            <span className="w-10 shrink-0 font-mono text-sm text-emerald-400/80">
                              {ch.num}
                            </span>
                            <span className="text-sm text-body">{ch.title}</span>
                          </Link>
                        ) : (
                          <div className="flex items-center gap-4 px-5 py-3">
                            <span className="w-10 shrink-0 font-mono text-sm text-faint">
                              {ch.num}
                            </span>
                            <span className="text-sm text-muted">{ch.title}</span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                  {quizQuestions && quizQuestions.length > 0 &&
                    (modulePaid ? (
                    <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-emerald-400/25 bg-emerald-400/5 px-4 py-3 text-xs text-muted">
                      <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                        🔒 Pro
                      </span>
                      Module {m.num} check unlocks with Pro — along with every
                      chapter in this module.{" "}
                      <Link href="/pricing#get-pro" className="font-medium text-emerald-400 hover:underline">
                        See plans →
                      </Link>
                    </div>
                    ) : moduleDone ? (
                    <details className="mt-4 rounded-lg border border-emerald-400/30">
                      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-emerald-300 transition-colors hover:text-emerald-200 [&::-webkit-details-marker]:hidden">
                        <span>{mPassed ? "✅" : "📝"}</span>
                        Module {m.num} check — 3 rounds · perfect to clear
                        {mPassed && (
                          <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                            passed
                          </span>
                        )}
                        <span className="ml-auto text-faint">▸</span>
                      </summary>
                      <div className="border-t border-line/60 p-4">
                        <ModuleQuiz
                          moduleTitle={m.title}
                          questions={quizQuestions}
                          trackId={`${course.slug}/m${m.num}`}
                          nextHref={nextHref}
                          nextLabel={nextLabel}
                          gauntlet
                        />
                      </div>
                    </details>
                    ) : (
                    <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-line/60 px-4 py-3 text-xs text-muted">
                      <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-400">
                        🔒
                      </span>
                      {!progress ? (
                        <>
                          Sign in and read all {moduleNums.length} chapters to
                          unlock the module check.{" "}
                          <Link href="/login" className="font-medium text-emerald-400 hover:underline">
                            Sign in →
                          </Link>
                        </>
                      ) : !chaptersRead ? (
                        `Finish all ${moduleNums.length} chapters in this module to unlock the check.`
                      ) : (
                        "Pass the previous module's check first — modules unlock in order."
                      )}
                    </div>
                    ))}
                  </ModuleExplorer>
                </div>
                );
              })}
            </div>
          </section>

          {/* Practice this course — explorer-style sessions by lifecycle stage */}
          <section className="mt-12">
            <h2 className="text-xl font-semibold">Practice this course</h2>
            <p className="mt-1 text-sm text-muted">
              Work the case files built from this course&apos;s curriculum, then test yourself — filter sessions by where they sit in the AML transaction lifecycle.
            </p>
            {(() => {
              const courseSims = CASE_SIMS.filter((s) => s.course === course.slug);
              const stageCounts = new Map<string, number>();
              for (const s of courseSims) {
                const st = stageForDomain(s.domain);
                stageCounts.set(st, (stageCounts.get(st) ?? 0) + 1);
              }
              const topStage = [...stageCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "investigation";
              const sessions = [
                sessionForHref(
                  "/practice",
                  "Animated lifecycle sessions",
                  "Watch + exam",
                  "Follow a transaction through onboarding → screening → monitoring → filing, step by step — then test yourself.",
                  "animated · inspectable"
                ),
                {
                  href: `/playground?sim=${course.slug}`,
                  title: "Case-file simulations",
                  tag: "Guided cases",
                  desc: "Evidence → decision → filing walkthroughs mapped to this course.",
                  stage: topStage,
                  meta: courseSims.length > 0 ? `${courseSims.length} case files · ~5 min each` : undefined,
                },
                sessionForHref(
                  `/exams?course=${course.slug}`,
                  "Mock exam",
                  "Timed assessment",
                  "Timed paper from this course's question bank with module breakdown.",
                  "~15 min"
                ),
                sessionForHref(
                  "/review",
                  "Daily review",
                  "Spaced repetition",
                  "Spaced-repetition questions drawn from every course you've read.",
                  "10 questions / day"
                ),
                ...practiceLinks.map((l) =>
                  sessionForHref(l.href, l.label, "Lab", l.blurb)
                ),
              ];
              return (
                <div className="mt-4 rounded-2xl border border-line bg-surface/40 p-5">
                  <PracticeExplorer
                    sessions={sessions}
                    title="Sessions for this course"
                    blurb="Pick a lifecycle stage — onboarding through filing — then open a session."
                  />
                </div>
              );
            })()}
          </section>

          {/* Sources & further reading */}
          {course.sources && course.sources.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-semibold">Sources &amp; further reading</h2>
              <p className="mt-1 text-sm text-muted">
                Primary regulatory guidance and industry standards behind this programme.
              </p>
              <div className="mt-5 space-y-6">
                {course.sources.map((s) => (
                  <div key={s.module}>
                    <h3 className="text-sm font-semibold text-emerald-400">{s.module}</h3>
                    <ul className="mt-2 space-y-1.5">
                      {s.items.map((item) => (
                        <li key={item.url} className="text-sm">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-body underline decoration-line underline-offset-2 transition-colors hover:text-emerald-400"
                          >
                            {item.title}
                          </a>
                          {item.note && (
                            <span className="ml-2 text-xs text-faint">({item.note})</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Final exam — Pro feature (pricing lists exams & badges under Pro) */}
          {FINAL_EXAM[course.slug] && (
            <ProGate
              tool="Final assessment & certificate"
              blurb="Timed final exam for this course — pass at 70%+ to earn a verifiable certificate you can share with employers."
            >
              <FinalExam
                courseSlug={course.slug}
                courseTitle={course.title}
                questions={FINAL_EXAM[course.slug]}
              />
            </ProGate>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-line bg-surface/50 p-5">
            <h3 className="text-sm font-semibold text-ink">Course details</h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Level</dt>
                <dd className="text-body">{course.level}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Length</dt>
                <dd className="text-body">{course.pages} pages</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Completion rate</dt>
                <dd className="text-body">
                  {liveReads > 0
                    ? `${Math.round((liveCompletions / liveReads) * 100)}%`
                    : "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-surface/50 p-5">
            <h3 className="text-sm font-semibold text-ink">More courses</h3>
            <ul className="mt-3 space-y-3">
              {others.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="block rounded-lg border border-transparent px-3 py-2 transition-colors hover:border-line hover:bg-surface"
                  >
                    <div className="text-sm font-medium text-ink">{c.title}</div>
                    <div className="mt-0.5 text-xs text-muted">
                      {totalChapters(c)} chapters · {c.pages} pages
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
