"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ExcelSheet from "@/components/ExcelSheet";
import {
  computeSheet,
  normAddr,
  type RawSheet,
  type Value,
} from "@/lib/excel-engine";
import { EXCEL_EXERCISES, type ExcelExercise, type ExcelTask } from "@/lib/excel-exercises";

const LS_DONE = "excellab:done:";
const LS_DRAFT = "excellab:draft:";

const RANKS = [
  { xp: 0, title: "MIS Trainee" },
  { xp: 200, title: "Reporting Analyst" },
  { xp: 500, title: "MIS Analyst" },
  { xp: 800, title: "Senior MIS Analyst" },
  { xp: 1100, title: "MIS Manager" },
];

function taskPass(ex: ExcelExercise, computed: Map<string, Value>, raw: RawSheet, t: ExcelTask): boolean {
  const addr = normAddr(t.cell);
  const v = computed.get(addr) ?? null;
  const r = (raw[addr] ?? "").trim();
  if (t.requireFormula !== false && !r.startsWith("=")) return false;
  const e = t.expect;
  if (e.kind === "num")
    return typeof v === "number" && Math.abs(v - e.value) <= (e.tol ?? 0.001);
  if (e.kind === "text") return (typeof v === "string" ? v : "") === e.value;
  if (e.kind === "bool") return v === e.value;
  return v !== null && v !== "";
}

export default function ExcelLab({
  exercises = EXCEL_EXERCISES,
  doneIds = [],
  initialId,
}: {
  exercises?: ExcelExercise[];
  doneIds?: string[];
  initialId?: string;
}) {
  const [activeId, setActiveId] = useState(
    initialId && exercises.some((e) => e.id === initialId)
      ? initialId
      : exercises[0]?.id ?? ""
  );
  const [done, setDone] = useState<Set<string>>(() => new Set(doneIds));
  const [sheets, setSheets] = useState<Record<string, RawSheet>>({});
  const [justDone, setJustDone] = useState<string | null>(null);
  const celebrated = useRef<Set<string>>(new Set());

  // merge guest localStorage completions + sheet drafts after mount
  // (avoids hydration mismatch — first client render matches the server)
  useEffect(() => {
    const t = setTimeout(() => {
      setDone((p) => {
        const next = new Set(p);
        exercises.forEach((e) => {
          try {
            if (localStorage.getItem(LS_DONE + e.id)) next.add(e.id);
          } catch {}
        });
        return next;
      });
      setSheets(() => {
        const drafts: Record<string, RawSheet> = {};
        exercises.forEach((e) => {
          try {
            const raw = localStorage.getItem(LS_DRAFT + e.id);
            if (raw) drafts[e.id] = JSON.parse(raw) as RawSheet;
          } catch {}
        });
        return drafts;
      });
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ex = exercises.find((e) => e.id === activeId) ?? exercises[0];

  const sheetFor = useCallback(
    (id: string): RawSheet => {
      if (sheets[id]) return sheets[id];
      return { ...exercises.find((e) => e.id === id)!.data };
    },
    [sheets, exercises]
  );

  const setSheet = (id: string, d: RawSheet) => {
    setSheets((p) => ({ ...p, [id]: d }));
    try {
      localStorage.setItem(LS_DRAFT + id, JSON.stringify(d));
    } catch {}
  };

  const computed = useMemo(
    () => (ex ? computeSheet(sheetFor(ex.id)) : new Map()),
    [ex, sheetFor]
  );
  const raw = useMemo(() => (ex ? sheetFor(ex.id) : {}), [ex, sheetFor]);

  const taskStates = useMemo(
    () =>
      ex
        ? ex.tasks.map((t) => ({
            task: t,
            pass: taskPass(ex, computed, raw, t),
          }))
        : [],
    [ex, computed, raw]
  );
  const allPass = !!ex && taskStates.length > 0 && taskStates.every((t) => t.pass);

  useEffect(() => {
    if (!ex || !allPass || done.has(ex.id) || celebrated.current.has(ex.id)) return;
    celebrated.current.add(ex.id);
    setDone((p) => new Set(p).add(ex.id));
    try {
      localStorage.setItem(LS_DONE + ex.id, "1");
    } catch {}
    setJustDone(ex.id);
    setTimeout(() => setJustDone(null), 5000);
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "quiz", id: `excel-lab/${ex.id}` }),
    }).catch(() => {});
  }, [ex, allPass, done]);

  const marks = useMemo(() => {
    const m: Record<string, "ok" | "todo"> = {};
    for (const { task, pass } of taskStates) m[normAddr(task.cell)] = pass ? "ok" : "todo";
    return m;
  }, [taskStates]);

  /* quest-map stats */
  const totalXp = exercises.reduce((a, e) => a + e.xp, 0);
  const earnedXp = exercises.reduce((a, e) => a + (done.has(e.id) ? e.xp : 0), 0);
  const rankIdx = RANKS.reduce((acc, r, i) => (earnedXp >= r.xp ? i : acc), 0);
  const rank = RANKS[rankIdx];
  const nextRank = RANKS[rankIdx + 1];
  const nextEx = exercises.find((e) => !done.has(e.id));

  const modules = useMemo(() => {
    const map = new Map<number, ExcelExercise[]>();
    for (const e of exercises) {
      const arr = map.get(e.module) ?? [];
      arr.push(e);
      map.set(e.module, arr);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [exercises]);

  if (!ex) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6">
      {/* header + rank */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
            MIS Excel practice lab
          </p>
          <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">
            Build the pack in a real grid
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            A working spreadsheet in your browser — type values, write{" "}
            <code className="rounded bg-surface-2 px-1 font-mono text-[11px] text-emerald-300">=SUMIFS</code>,{" "}
            <code className="rounded bg-surface-2 px-1 font-mono text-[11px] text-emerald-300">=VLOOKUP</code>,{" "}
            <code className="rounded bg-surface-2 px-1 font-mono text-[11px] text-emerald-300">=INDEX/MATCH</code> and watch
            it calculate. Complete every check to clear the exercise.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface/60 px-4 py-3 text-right">
          <p className="font-mono text-[10px] uppercase tracking-widest text-faint">Rank</p>
          <p className="text-lg font-bold text-ink">{rank.title}</p>
          <p className="font-mono text-[11px] text-muted">
            {earnedXp}/{totalXp} XP
            {nextRank ? ` · ${nextRank.xp - earnedXp} to ${nextRank.title}` : " · max rank"}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* exercise sidebar */}
        <aside className="space-y-4 lg:max-h-[75vh] lg:overflow-y-auto lg:pr-1">
          {modules.map(([mod, list]) => {
            const modDone = list.every((e) => done.has(e.id));
            return (
              <div key={mod} className="rounded-xl border border-line bg-surface/40 p-3">
                <p className="px-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                  Module {mod} {modDone ? "· cleared" : ""}
                </p>
                <ul className="mt-2 space-y-1">
                  {list.map((e) => {
                    const isDone = done.has(e.id);
                    const isActive = e.id === activeId;
                    return (
                      <li key={e.id}>
                        <button
                          onClick={() => setActiveId(e.id)}
                          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                            isActive
                              ? "border border-emerald-400/40 bg-emerald-400/10 text-ink"
                              : "text-muted hover:bg-surface/70 hover:text-body"
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[9px] font-bold ${
                              isDone
                                ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-300"
                                : "border-line text-faint"
                            }`}
                          >
                            {isDone ? "✓" : e.xp}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">{e.title}</span>
                            <span className="block font-mono text-[9px] text-faint">
                              ch {e.chapter} · ~{e.minutes} min
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          <Link
            href="/courses/mis-excel-reporting"
            className="block rounded-xl border border-line bg-surface/40 px-4 py-3 text-xs text-muted transition-colors hover:border-emerald-400/40 hover:text-body"
          >
            📖 Read the course chapters first →
          </Link>
        </aside>

        {/* workspace */}
        <div className="min-w-0 space-y-4">
          {justDone === ex.id && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
              <strong>Exercise cleared — {ex.xp} XP earned.</strong> Every check passed.
              {nextEx && (
                <button
                  onClick={() => setActiveId(nextEx.id)}
                  className="ml-2 font-semibold text-emerald-300 underline underline-offset-2"
                >
                  Next: {nextEx.title} →
                </button>
              )}
            </div>
          )}

          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">{ex.title}</h2>
                <p className="mt-1 text-sm leading-6 text-muted">{ex.brief}</p>
              </div>
              <button
                onClick={() => {
                  setSheet(ex.id, { ...ex.data });
                  celebrated.current.delete(ex.id);
                }}
                className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-red-400/40 hover:text-red-300"
              >
                Reset sheet
              </button>
            </div>
            <ol className="mt-3 space-y-1.5">
              {ex.steps.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-6 text-body">
                  <span className="mt-0.5 font-mono text-[11px] font-bold text-emerald-400">
                    {i + 1}.
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
            <div className="h-[560px]">
              <ExcelSheet
                key={ex.id}
                data={raw}
                onChange={(d) => setSheet(ex.id, d)}
                marks={marks}
              />
            </div>
            <div className="rounded-xl border border-line bg-surface/40 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                Checks · {taskStates.filter((t) => t.pass).length}/{ex.tasks.length}
              </p>
              <ul className="mt-3 space-y-2">
                {taskStates.map(({ task, pass }) => (
                  <li
                    key={task.id}
                    className={`rounded-lg border px-3 py-2 text-xs leading-5 transition-colors ${
                      pass
                        ? "border-emerald-400/30 bg-emerald-400/5 text-emerald-200"
                        : "border-line/70 text-muted"
                    }`}
                  >
                    <span className="mr-1.5 font-mono font-bold">
                      {pass ? "✓" : "○"}
                    </span>
                    <span className="font-mono text-[10px] text-faint">{task.cell}</span>{" "}
                    {task.prompt}
                  </li>
                ))}
              </ul>
              {!allPass && (
                <p className="mt-3 text-[11px] leading-5 text-faint">
                  Amber-ringed cells are the ones being checked. Cells marked{" "}
                  <span className="font-mono">=</span> must contain a formula.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
