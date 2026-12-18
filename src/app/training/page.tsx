import type { Metadata } from "next";
import Link from "next/link";
import { courses, totalChapters } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import { getLang, t, ti } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Training Dashboard — Guided AML/KYC Course Sessions",
  description:
    "Your AML/KYC training dashboard — work through certification courses chapter by chapter with progress tracking and resume-anywhere sessions.",
};
export const dynamic = "force-dynamic";

export default async function TrainingPage() {
  const lang = await getLang();
  const user = await getSessionUser();
  const progress = user ? await getProgress(user.id) : {};
  const doneKeys = new Set(Object.keys(progress).filter((k) => k.startsWith("done:")));

  const rows = courses.map((c, i) => {
    const nums = listChapters(c.slug).map((ch) => ch.num);
    const done = nums.filter((n) => doneKeys.has(`done:${c.slug}/${n}`)).length;
    const pct = nums.length ? Math.round((done / nums.length) * 100) : 0;
    return { course: c, idx: i, nums, done, pct, status: done === 0 ? "new" : pct === 100 ? "done" : "prog" };
  });

  const totalAll = rows.reduce((s, r) => s + r.nums.length, 0);
  const doneAll = rows.reduce((s, r) => s + r.done, 0);
  const overall = totalAll ? Math.round((doneAll / totalAll) * 100) : 0;
  const nextUp = rows.find((r) => r.status !== "done") ?? rows[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">{t(lang, "train.title")}</h1>
      <p className="mt-3 max-w-2xl text-muted">{t(lang, "train.sub")}</p>

      {/* overall progress + resume CTA */}
      <div className="mt-8 rounded-2xl border border-line bg-surface/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-muted">
              {t(lang, "train.overall")}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-400">
              {doneAll}/{totalAll} · {overall}%
            </div>
          </div>
          {nextUp && (
            <Link
              href={`/training/${nextUp.course.slug}`}
              className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
            >
              {nextUp.status === "new"
                ? t(lang, "train.start")
                : nextUp.status === "prog"
                  ? t(lang, "train.resume")
                  : t(lang, "train.resume")}{" "}
              · {nextUp.course.code} →
            </Link>
          )}
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all"
            style={{ width: `${overall}%` }}
          />
        </div>
      </div>

      {/* guided programme — ordered steps */}
      <h2 className="mt-10 text-xl font-bold tracking-tight">{t(lang, "train.programme")}</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-2/60 text-left text-xs uppercase tracking-wide text-muted">
              <th className="w-12 px-4 py-3.5 font-medium">#</th>
              <th className="px-4 py-3.5 font-medium">Course</th>
              <th className="hidden px-4 py-3.5 font-medium md:table-cell">Progress</th>
              <th className="px-4 py-3.5 text-right font-medium">Status</th>
              <th className="w-32 px-4 py-3.5 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {rows.map((r) => (
              <tr key={r.course.slug} className="group transition-colors hover:bg-surface-2/50">
                <td className="px-4 py-4">
                  <span className="font-mono text-sm font-bold text-faint group-hover:text-emerald-300">
                    {String(r.idx + 1).padStart(2, "0")}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <Link
                    href={`/training/${r.course.slug}`}
                    className="font-semibold text-ink hover:text-emerald-300"
                  >
                    {r.course.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted">
                    {r.course.code} · {r.course.level} ·{" "}
                    {ti(lang, "train.chapterslessons", {
                      c: totalChapters(r.course),
                      l: r.nums.length,
                    })}
                  </p>
                </td>
                <td className="hidden px-4 py-4 md:table-cell">
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-28 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all"
                        style={{ width: `${r.pct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs text-muted">
                      {r.done}/{r.nums.length}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 text-right">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      r.status === "done"
                        ? "bg-emerald-400/10 text-emerald-300"
                        : r.status === "prog"
                          ? "bg-amber-400/10 text-amber-300"
                          : "bg-surface-2 text-muted"
                    }`}
                  >
                    {r.status === "done"
                      ? t(lang, "train.status.completed")
                      : r.status === "prog"
                        ? t(lang, "train.status.inprogress")
                        : t(lang, "train.notstarted")}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <Link
                    href={`/training/${r.course.slug}`}
                    className="text-sm font-medium text-emerald-400 hover:text-emerald-300"
                  >
                    {r.status === "new"
                      ? t(lang, "train.start")
                      : r.status === "prog"
                        ? t(lang, "train.resume")
                        : "↺"}{" "}
                    →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* differentiation note */}
      <div className="mt-8 rounded-2xl border border-line bg-surface/40 p-5 text-sm text-muted">
        {t(lang, "train.vscourses")}{" "}
        <Link href="/courses" className="font-medium text-emerald-400 hover:text-emerald-300">
          Courses →
        </Link>
      </div>
    </div>
  );
}
