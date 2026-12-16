"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TM_ALERTS, CORRELATION_CASES as CORRELATION_CASES_SRC } from "@/lib/tm-console";

/* ------------------------------------------------------------------ */
/* Correlation Lab — the senior-analyst exercise: which alerts in the  */
/* queue are the same underlying scheme? Cases mix real linked alerts   */
/* with typology-adjacent decoys. Scored on exact set match per case.   */
/* ------------------------------------------------------------------ */

export default function CorrelationLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users work the first case file only.
  const CORRELATION_CASES = preview ? CORRELATION_CASES_SRC.slice(0, 1) : CORRELATION_CASES_SRC;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);

  const c = CORRELATION_CASES[idx];
  const done = idx >= CORRELATION_CASES.length;
  const alerts = useMemo(
    () => c.suspects.map((id) => TM_ALERTS.find((a) => a.id === id)!).filter(Boolean),
    [c]
  );

  const toggle = (id: string) => {
    if (submitted) return;
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const submit = () => {
    if (!c || submitted) return;
    const correct = new Set(c.linked);
    const exact =
      picked.size === correct.size && [...picked].every((id) => correct.has(id));
    setResults((r) => [...r, exact]);
    setSubmitted(true);
  };

  const next = () => {
    setIdx((i) => i + 1);
    setPicked(new Set());
    setSubmitted(false);
  };

  const reset = () => {
    setIdx(0);
    setPicked(new Set());
    setSubmitted(false);
    setResults([]);
  };

  if (done) {
    const score = Math.round((results.filter(Boolean).length / results.length) * 100);
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Correlation review complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {score === 100 ? "Clean case linkage" : score >= 50 ? "Partial picture" : "Recheck the evidence"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {results.filter(Boolean).length}/{results.length} case files solved. The skill that separates
          senior analysts: same queue does not mean same scheme — follow the actor, corridor and
          typology, not the alert count.
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Run the case files again
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {CORRELATION_CASES_SRC.length} case files with Pro →
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Correlation Lab · case {idx + 1}/{CORRELATION_CASES.length}
        </p>
        <div className="flex gap-1">
          {CORRELATION_CASES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-4 rounded-full ${
                i < idx ? "bg-emerald-400" : i === idx ? "bg-emerald-400/60" : "bg-zinc-700"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold text-ink">{c.title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted">{c.brief}</p>
        <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Select every alert that belongs to the same scheme
        </p>

        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {alerts.map((a) => {
            const isPicked = picked.has(a.id);
            const isLinked = c.linked.includes(a.id);
            let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
            if (submitted) {
              if (isPicked && isLinked) cls = "border-emerald-400/50 bg-emerald-400/10";
              else if (isPicked && !isLinked) cls = "border-rose-400/50 bg-rose-400/10";
              else if (!isPicked && isLinked) cls = "border-amber-400/50 bg-amber-400/10";
            } else if (isPicked) {
              cls = "border-emerald-400/50 bg-emerald-400/10";
            }
            return (
              <button
                key={a.id}
                onClick={() => toggle(a.id)}
                disabled={submitted}
                className={`rounded-xl border p-3 text-left transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold text-faint">{a.id}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase ${
                      a.risk === "High"
                        ? "bg-rose-400/15 text-rose-300"
                        : a.risk === "Medium"
                          ? "bg-amber-400/15 text-amber-300"
                          : "bg-sky-400/15 text-sky-300"
                    }`}
                  >
                    {a.risk}
                  </span>
                </div>
                <p className="mt-1 text-[13px] font-semibold text-ink">{a.customer}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-muted">{a.summary}</p>
                {submitted && (
                  <p
                    className={`mt-1.5 font-mono text-[9px] font-semibold uppercase tracking-wide ${
                      isLinked ? "text-emerald-400" : isPicked ? "text-rose-400" : "text-amber-300"
                    }`}
                  >
                    {isLinked ? "linked" : isPicked ? "not linked" : "missed link"}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {!submitted ? (
          <button
            onClick={submit}
            disabled={picked.size === 0}
            className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
          >
            Submit linkage ({picked.size} selected)
          </button>
        ) : (
          <div className="mt-4 rounded-xl border border-line bg-surface/40 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Evidence
            </p>
            <ul className="mt-2 space-y-1.5">
              {c.evidence.map((e, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                  {e}
                </li>
              ))}
            </ul>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx + 1 === CORRELATION_CASES.length ? "See score" : "Next case file"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
