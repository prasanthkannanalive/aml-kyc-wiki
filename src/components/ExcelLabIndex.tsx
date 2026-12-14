import Link from "next/link";
import { EXCEL_EXERCISES } from "@/lib/excel-exercises";

const MODULE_TITLES: Record<number, string> = {
  1: "Clean data & MIS fundamentals",
  2: "Core formulas",
  3: "Lookups",
  4: "PivotTables & dashboards",
  5: "Formatting, QA & workflow",
};

/** Quest-map style index of the Excel lab exercises, embedded on the course page. */
export default function ExcelLabIndex({ doneIds = [] }: { doneIds?: string[] }) {
  const done = new Set(doneIds);
  const modules = [...new Set(EXCEL_EXERCISES.map((e) => e.module))].sort();
  const totalXp = EXCEL_EXERCISES.reduce((a, e) => a + e.xp, 0);
  const earnedXp = EXCEL_EXERCISES.reduce((a, e) => a + (done.has(e.id) ? e.xp : 0), 0);

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Practice lab
          </p>
          <h2 className="mt-1 text-lg font-bold text-ink">
            Excel quest map — build it in a real grid
          </h2>
        </div>
        <p className="font-mono text-[11px] text-muted">
          {earnedXp}/{totalXp} XP · {done.size}/{EXCEL_EXERCISES.length} exercises
        </p>
      </div>
      <p className="mt-1 text-sm text-muted">
        {EXCEL_EXERCISES.length} hands-on labs on an in-browser spreadsheet — write the
        formulas, pass every check, earn XP. Opens the full lab.
      </p>

      <div className="mt-4 space-y-3">
        {modules.map((m) => {
          const list = EXCEL_EXERCISES.filter((e) => e.module === m);
          const cleared = list.every((e) => done.has(e.id));
          return (
            <div
              key={m}
              className={`rounded-xl border p-4 ${
                cleared ? "border-emerald-400/40 bg-emerald-400/5" : "border-line bg-surface/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-ink">
                  Module {m} — {MODULE_TITLES[m]}
                </h3>
                {cleared && (
                  <span className="rounded-full border border-emerald-400/50 bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                    Cleared
                  </span>
                )}
              </div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {list.map((e) => {
                  const isDone = done.has(e.id);
                  return (
                    <li key={e.id}>
                      <Link
                        href={`/excel-lab?ex=${e.id}`}
                        className={`group flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                          isDone
                            ? "border-emerald-400/30 bg-emerald-400/5"
                            : "border-line/70 hover:border-emerald-400/40 hover:bg-surface/70"
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold ${
                            isDone
                              ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-300"
                              : "border-line text-faint"
                          }`}
                        >
                          {isDone ? "✓" : e.xp}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-body group-hover:text-ink">
                            {e.title}
                          </span>
                          <span className="block font-mono text-[9px] text-faint">
                            ch {e.chapter} · ~{e.minutes} min · {e.tasks.length} checks
                          </span>
                        </span>
                        <span className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400">
                          →
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
      <Link
        href="/excel-lab"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
      >
        Open the Excel lab →
      </Link>
    </section>
  );
}
