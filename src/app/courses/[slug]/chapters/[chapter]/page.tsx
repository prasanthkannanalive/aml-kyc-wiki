import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { courses, getCourse, glossary } from "@/lib/content";
import {
  estimateMins,
  getChapter,
  listChapters,
  readChapterBody,
} from "@/lib/chapters";
import ChapterContent from "@/components/ChapterContent";
import ChapterScenario from "@/components/ChapterScenario";
import ChapterQuiz from "@/components/ChapterQuiz";
import { MODULE_OVERVIEWS } from "@/lib/module-overviews";
import ViewTracker from "@/components/ViewTracker";
import GuestChapterTracker from "@/components/GuestChapterTracker";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import {
  CHAPTER_QUIZ_GATE,
  getChapterQuiz,
  isChapterLocked,
  isModuleGateLocked,
  moduleQuizPassed,
  quizPassed,
} from "@/lib/chapter-quizzes";
import { chapterNeedsPro, isProPlan } from "@/components/ProGate";
import { ProWall } from "@/components/ProWall";
import ReaderMode from "@/components/ReaderMode";
import ReaderBar from "@/components/ReaderBar";
import ChapterNavBar from "@/components/ChapterNavBar";
import GuestNudge from "@/components/GuestNudge";
import { practiceLinksFor } from "@/lib/practice-links";
import PracticeExplorer from "@/components/PracticeExplorer";
import { sessionForHref } from "@/lib/lifecycle";
import NotesBox from "@/components/NotesBox";
import ReadingProgress from "@/components/ReadingProgress";
import ReadingModes from "@/components/ReadingModes";
import type { TocData, TocModule } from "@/components/ReaderBar";
import TocSidebar from "@/components/TocSidebar";
import { getLang } from "@/lib/i18n";
import { jsonLdScript } from "@/lib/jsonld";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";

export function generateStaticParams() {
  return courses.flatMap((c) =>
    listChapters(c.slug).map((ch) => ({ slug: c.slug, chapter: ch.num }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; chapter: string }>;
}): Promise<Metadata> {
  const { slug, chapter } = await params;
  const meta = getChapter(slug, chapter);
  const course = getCourse(slug);
  if (!meta || !course) return {};
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
  return {
    title: `${meta.num} ${meta.title} — ${course.code}`,
    description: `${meta.title} from the ${course.title} (${course.code}) study guide.`,
    alternates: {
      canonical: `${siteUrl}/courses/${slug}/chapters/${chapter}`,
    },
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string; chapter: string }>;
}) {
  const { slug, chapter } = await params;
  const course = getCourse(slug);
  const meta = getChapter(slug, chapter);
  const body = readChapterBody(slug, chapter);
  if (!course || !meta || body === null) notFound();

  const all = listChapters(slug);
  const idx = all.findIndex((c) => c.num === chapter);
  const prev = idx > 0 ? all[idx - 1] : null;
  const practiceLinks = practiceLinksFor(course.slug);
  const next = idx < all.length - 1 ? all[idx + 1] : null;
  const mins = estimateMins(body);
  const words = body.split(/\s+/).filter(Boolean).length;

  // Chapter quiz + progression gating (signed-in readers only)
  const user = await getSessionUser();
  const progress = user ? await getProgress(user.id) : null;
  const quiz = getChapterQuiz(slug, meta.num);
  const passed = quizPassed(progress, slug, meta.num);
  const chapterLocked = isChapterLocked(
    progress,
    slug,
    prev?.num ?? null,
    meta.num
  );
  const moduleLocked = isModuleGateLocked(
    progress,
    slug,
    meta.moduleNum,
    meta.num
  );
  const locked = chapterLocked || moduleLocked;
  // Paywall: modules past the free preview (module 1) require Pro —
  // guests and free members alike. Quiz-lock still applies underneath.
  const payLocked = !isProPlan(user?.plan) && chapterNeedsPro(meta.moduleNum);
  const quizLocksNext =
    CHAPTER_QUIZ_GATE && !!quiz && !!next;

  // Reader chrome — slim top bar + distraction-free mode
  const lang = await getLang();
  const readerChapters = all.map((c) => ({
    num: c.num,
    title: c.title,
    href: `/courses/${slug}/chapters/${c.num}`,
  }));
  const chaptersRead = progress
    ? Object.keys(progress).filter((k) => k.startsWith(`chapter:${slug}/`)).length
    : 0;
  const isDone = !!progress?.[`done:${slug}/${chapter}`];

  // Table of contents — chapters grouped by module with read/lock/check status
  const tocModules: TocModule[] = [];
  {
    const byMod = new Map<number, TocModule>();
    all.forEach((c, i) => {
      const mn = c.moduleNum ?? 0;
      let mod = byMod.get(mn);
      if (!mod) {
        mod = {
          num: mn,
          title: mn === 0 ? "Introduction" : (c.moduleTitle ?? `Module ${mn}`),
          chapters: [],
          read: 0,
          total: 0,
          checkPassed: mn > 0 && moduleQuizPassed(progress, slug, mn),
        };
        byMod.set(mn, mod);
        tocModules.push(mod);
      }
      const prevNum = i > 0 ? all[i - 1].num : null;
      const read = !!progress?.[`chapter:${slug}/${c.num}`];
      const locked =
        isChapterLocked(progress, slug, prevNum, c.num) ||
        isModuleGateLocked(progress, slug, c.moduleNum, c.num);
      mod.chapters.push({
        num: c.num,
        title: c.title,
        href: `/courses/${slug}/chapters/${c.num}`,
        read,
        locked,
      });
      mod.total++;
      if (read) mod.read++;
    });
  }
  const tocModulesDone = tocModules.filter(
    (m) => m.num > 0 && m.checkPassed
  ).length;
  const tocModulesTotal = tocModules.filter((m) => m.num > 0).length;

  // glossary terms that actually appear in this chapter — powers the "terms" strip
  const lower = body.toLowerCase();
  const hasTerm = (t: string) =>
    new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+")}\\b`, "i").test(
      body
    );
  const termsInChapter = glossary
    .filter((g) => hasTerm(g.term) || hasTerm(g.term.replace(/\s*\/\s*/g, " / ")))
    .slice(0, 10);

  const tocData: TocData = {
    modules: tocModules,
    modulesDone: tocModulesDone,
    modulesTotal: tocModulesTotal,
    chaptersRead,
    chaptersTotal: all.length,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${meta.num} ${meta.title}`,
    description: `${meta.title} from the ${course.title} (${course.code}) study guide.`,
    isPartOf: {
      "@type": "Course",
      name: `${course.title} (${course.code})`,
      provider: { "@type": "Organization", name: "AML/KYC Wiki" },
    },
    wordCount: words,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Courses", item: `${siteUrl}/courses` },
      {
        "@type": "ListItem",
        position: 3,
        name: course.title,
        item: `${siteUrl}/courses/${slug}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: `${meta.num} ${meta.title}`,
        item: `${siteUrl}/courses/${slug}/chapters/${chapter}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6">
      <ReaderMode />
      <ReadingProgress />
      <div aria-hidden style={{ height: "var(--audio-bar-h, 0px)" }} />
      <ReaderBar
        courseTitle={`${course.code} — ${course.title}`}
        courseHref={`/courses/${slug}`}
        chapters={readerChapters}
        currentNum={meta.num}
        read={chaptersRead}
        total={all.length}
        lang={lang}
        toc={tocData}
      />
      <TocSidebar toc={tocData} currentNum={meta.num} />
      <div className="mt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbLd) }}
      />
      {!locked && !payLocked && <ViewTracker type="chapter" id={`${slug}/${chapter}`} />}
      {!locked && !payLocked && !user && <GuestChapterTracker id={`${slug}/${chapter}`} />}
      <nav className="text-sm text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/courses" className="hover:text-ink">Courses</Link>
        <span className="mx-2">/</span>
        <Link href={`/courses/${course.slug}`} className="hover:text-ink">
          {course.code}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-body">
          {meta.num} {meta.title}
        </span>
      </nav>

      <div className="mt-8">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="rounded-md bg-emerald-400/10 px-2 py-0.5 font-mono font-medium text-emerald-300">
            CHAPTER {meta.num}
          </span>
          {meta.moduleTitle && meta.moduleNum !== 0 && (
            <span>Module {meta.moduleNum}: {meta.moduleTitle}</span>
          )}
          {meta.startPage && (
            <span>
              pp. {meta.startPage}
              {meta.endPage && meta.endPage !== meta.startPage
                ? `–${meta.endPage}`
                : ""}
            </span>
          )}
          <span>{mins} min read</span>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          {meta.title}
        </h1>
        <p className="mt-2 text-sm text-muted">
          From {course.title}
        </p>

        {termsInChapter.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
              Terms in this chapter
            </span>
            {termsInChapter.map((t) => (
              <Link
                key={t.term}
                href="/glossary"
                title={t.definition}
                className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
              >
                {t.term}
              </Link>
            ))}
          </div>
        )}

        {payLocked ? (
          <div className="mt-10">
            <ProWall
              tool={`Chapter ${meta.num} — ${meta.title}`}
              blurb={`This chapter is part of Module ${meta.moduleNum}${meta.moduleTitle ? ` (${meta.moduleTitle})` : ""}. The first module of every course is free — unlock the full ${course.code} programme plus every lab, simulation and tool with Pro.`}
            />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm">
              <Link
                href="/pricing#get-pro"
                className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
              >
                Unlock with Pro — ₹999/mo
              </Link>
              <Link
                href={`/courses/${slug}`}
                className="text-sm font-medium text-muted transition-colors hover:text-ink"
              >
                or keep reading the free module →
              </Link>
            </div>
          </div>
        ) : locked ? (
          <div className="mt-10 rounded-xl border border-amber-400/30 bg-amber-400/5 p-6 text-center">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-400">
              Chapter locked
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              {moduleLocked && !chapterLocked ? (
                <>
                  This chapter opens after you pass the module check at the
                  end of the previous module — modules unlock in order. Head
                  back to the{" "}
                  <Link href={`/courses/${slug}`} className="font-medium text-emerald-400 hover:underline">
                    course page
                  </Link>{" "}
                  to clear it.
                </>
              ) : (
                <>
                  This chapter opens after you clear the knowledge check at the
                  end of{" "}
                  <span className="font-medium text-ink">
                    {prev?.num} {prev?.title}
                  </span>
                  . Jump back, pass the check, and this chapter unlocks.
                </>
              )}
            </p>
            {prev && !moduleLocked && (
              <Link
                href={`/courses/${slug}/chapters/${prev.num}`}
                className="mt-4 inline-block rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
              >
                Go to chapter {prev.num} →
              </Link>
            )}
          </div>
        ) : (
          <>
        <ChapterScenario slug={slug} num={meta.num} title={meta.title} />

        {meta.moduleNum != null && meta.moduleNum > 0 &&
          (() => {
            const ov = MODULE_OVERVIEWS[`${slug}/${meta.moduleNum}`];
            if (!ov) return null;
            return (
              <div className="mt-6 rounded-xl border border-line bg-surface/40 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  Module {meta.moduleNum} context
                </p>
                <p className="mt-1.5 text-xs leading-5 text-muted">{ov.summary}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {ov.points.slice(0, 3).map((pt) => (
                    <span
                      key={pt}
                      className="rounded-full border border-line bg-background/60 px-2.5 py-0.5 text-[11px] text-muted"
                    >
                      {pt}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}

        <article className="mt-8">
          <ChapterContent markdown={body} />
        </article>

        <NotesBox
          slug={slug}
          chapter={meta.num}
          initial={progress?.[`note:${slug}/${meta.num}`] ?? ""}
          signedIn={!!user}
        />

        <ReadingModes />

        {!payLocked && (quiz ? (
          <ChapterQuiz
            slug={slug}
            num={meta.num}
            title={meta.title}
            questions={quiz}
            alreadyPassed={passed}
            lockedNext={quizLocksNext}
          />
        ) : (
          /* Check yourself — links back to the module quiz on the course page */
          <div className="mt-10 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Check yourself
            </p>
            <p className="mt-1.5 text-sm text-muted">
              Finished reading? Lock it in — the module check at the end of this
              module quizzes you on what you just covered, with an explanation
              for every option.
            </p>
            <Link
              href={`/courses/${course.slug}`}
              className="mt-3 inline-block rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
            >
              Take the module check →
            </Link>
          </div>
        ))}
          </>
        )}

        {/* Sticky bottom nav — prev / complete / next */}
        <ChapterNavBar
          prev={prev ? { num: prev.num, title: prev.title, href: `/courses/${slug}/chapters/${prev.num}` } : null}
          next={next ? { num: next.num, title: next.title, href: `/courses/${slug}/chapters/${next.num}` } : null}
          trackId={`${slug}/${chapter}`}
          initiallyDone={isDone}
        />

        {!user && (
          <GuestNudge chapterLabel={`${course.code} · Ch ${meta.num}`} />
        )}

        {practiceLinks.length > 0 && (
          <div className="mt-8 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-5">
            <PracticeExplorer
              sessions={practiceLinks.map((l) =>
                sessionForHref(l.href, l.label, "Lab", l.blurb)
              )}
              title="Put it into practice"
              blurb="Hands-on sessions that reinforce this chapter — grouped by the stage of the AML transaction lifecycle they train."
              compact
            />
          </div>
        )}

        <div className="mt-8 rounded-xl border border-line bg-surface/40 p-5 text-sm text-muted">
          Educational material from the {course.code} study guide — principles
          and mechanisms, not legal advice. Verify current rules with the
          regulator or source named in the text.
          {course.lastReviewed && (
            <span className="mt-2 block text-xs text-faint">
              Content last reviewed: {course.lastReviewed}
              {course.jurisdictions?.length
                ? ` · Jurisdictions covered: ${course.jurisdictions.join(", ")}`
                : ""}
            </span>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
