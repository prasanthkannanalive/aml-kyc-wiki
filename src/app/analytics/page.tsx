import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getProgress, getQuizStats } from "@/lib/db";
import { courses } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import PracticeReport from "@/components/PracticeReport";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Skill Analytics — AML/KYC Wiki",
  description:
    "Your AML/KYC skill report — course coverage, quiz accuracy by topic, weakest areas, and hands-on practice scores across the TM Console, SQL IDE and simulation tools.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ViewTracker type="search" id="analytics" />
        <h1 className="text-3xl font-bold tracking-tight">Skill Analytics</h1>
        <div className="mt-8 rounded-xl border border-line bg-surface/50 p-8 text-center">
          <p className="text-sm text-muted">
            Sign in to see your skill report — course coverage, quiz accuracy and practice scores.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  const progress = await getProgress(user.id);
  const quizStats = await getQuizStats(user.id);

  const keys = Object.keys(progress);
  const chaptersRead = keys.filter((k) => k.startsWith("chapter:")).length;
  const lessonsDone = keys.filter((k) => k.startsWith("done:")).length;
  const checksCleared = keys.filter((k) => k.startsWith("quizpass:")).length;
  const examsPassed = keys.filter((k) => k.startsWith("passed:")).length;
  const sqlPasses = keys.filter((k) => k.startsWith("sqlpass:")).length;

  // per-course chapter coverage
  const courseRows = courses.map((c) => {
    const total = listChapters(c.slug).length;
    const read = keys.filter((k) => k.startsWith(`chapter:${c.slug}/`)).length;
    return { slug: c.slug, title: c.title, read, total };
  }).filter((r) => r.total > 0);

  // quiz accuracy by course/section — weakest first
  const byArea = new Map<string, { c: number; w: number }>();
  for (const e of Object.values(quizStats)) {
    const area = e.course ?? e.s ?? "General";
    const cur = byArea.get(area) ?? { c: 0, w: 0 };
    cur.c += e.c;
    cur.w += e.w;
    byArea.set(area, cur);
  }
  const areas = [...byArea.entries()]
    .map(([name, v]) => ({ name, total: v.c + v.w, acc: v.c + v.w ? Math.round((v.c / (v.c + v.w)) * 100) : null }))
    .filter((a) => a.total >= 3)
    .sort((a, b) => (a.acc ?? 100) - (b.acc ?? 100));
  const weakest = areas.slice(0, 4);
  const strongest = [...areas].sort((a, b) => (b.acc ?? 0) - (a.acc ?? 0)).slice(0, 3);

  const totalChapters = courseRows.reduce((s, r) => s + r.total, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="analytics" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Skill report
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Analytics</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Where you stand across the curriculum and the practice tools — coverage, accuracy and the
        areas worth another pass.
      </p>

      <div className="mt-8">
        <PracticeReport />
      </div>

      <h2 className="mt-10 text-lg font-bold text-ink">Course coverage</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          ["Chapters read", `${chaptersRead}`],
          ["Lessons done", `${lessonsDone}`],
          ["Checks cleared", `${checksCleared}`],
          ["Exams passed", `${examsPassed}`],
          ["SQL passes", `${sqlPasses}`],
        ].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-line bg-surface/60 px-4 py-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">{l}</p>
            <p className="mt-1 text-xl font-bold text-ink">{v}</p>
          </div>
        ))}
      </div>

      {courseRows.length > 0 && (
        <div className="mt-4 space-y-2">
          {courseRows
            .sort((a, b) => b.read / b.total - a.read / a.total)
            .map((r) => {
              const pct = r.total ? Math.round((r.read / r.total) * 100) : 0;
              return (
                <div key={r.slug} className="rounded-xl border border-line bg-surface/60 px-4 py-3">
                  <div className="flex items-center justify-between text-sm">
                    <Link href={`/courses/${r.slug}`} className="font-medium text-ink hover:text-emerald-300">
                      {r.title}
                    </Link>
                    <span className="font-mono text-xs text-muted">
                      {r.read}/{r.total} · {pct}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full rounded-full ${pct >= 80 ? "bg-emerald-400" : pct >= 40 ? "bg-amber-400" : "bg-sky-400"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {areas.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-bold text-ink">Quiz accuracy by topic</h2>
          {weakest.length > 0 && (
            <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/5 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                Worth another pass
              </p>
              <ul className="mt-2 space-y-1.5">
                {weakest.map((a) => (
                  <li key={a.name} className="flex items-center justify-between text-sm">
                    <span className="text-body">{a.name}</span>
                    <span className="font-mono text-xs text-amber-300">{a.acc}% · {a.total} Qs</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {strongest.length > 0 && (
            <div className="mt-3 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
                Strongest areas
              </p>
              <ul className="mt-2 space-y-1.5">
                {strongest.map((a) => (
                  <li key={a.name} className="flex items-center justify-between text-sm">
                    <span className="text-body">{a.name}</span>
                    <span className="font-mono text-xs text-emerald-300">{a.acc}% · {a.total} Qs</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {totalChapters === 0 && chaptersRead === 0 && (
        <p className="mt-8 text-sm text-muted">
          Start with the{" "}
          <Link href="/courses" className="text-emerald-400 hover:underline">courses</Link> or jump
          straight into practice on the{" "}
          <Link href="/tm-console" className="text-emerald-400 hover:underline">TM Console</Link>.
        </p>
      )}
    </div>
  );
}
