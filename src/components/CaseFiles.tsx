"use client";

import { useState } from "react";
import { CASE_FILES } from "@/lib/case-files";

/** Fintech Case Files — real enforcement cases as interactive decision
 *  exercises. Pick a case, work each decision point, see why the real
 *  outcome happened. */

export default function CaseFiles() {
  const [caseId, setCaseId] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const cf = CASE_FILES.find((c) => c.id === caseId) ?? null;

  const open = (id: string) => {
    setCaseId(id);
    setStepIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  const choose = (oi: number, correct: boolean) => {
    if (picked !== null) return;
    setPicked(oi);
    if (correct) setScore((s) => s + 1);
    setTimeout(() => {
      setPicked(null);
      if (stepIdx + 1 >= (cf?.steps.length ?? 0)) setDone(true);
      else setStepIdx((i) => i + 1);
    }, 1600);
  };

  if (!cf) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {CASE_FILES.map((c) => (
          <button
            key={c.id}
            onClick={() => open(c.id)}
            className="rounded-2xl border border-line bg-surface/50 p-5 text-left transition-colors hover:border-emerald-400/40"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                {c.sector}
              </span>
              <span className="text-[10px] text-faint">{c.year}</span>
            </div>
            <h3 className="mt-2 text-sm font-bold text-ink">{c.name}</h3>
            <p className="mt-0.5 text-xs text-muted">{c.institution}</p>
            <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">{c.summary}</p>
            <p className="mt-3 text-[11px] font-semibold text-emerald-400">
              {c.steps.length} decisions → {c.penalty}
            </p>
          </button>
        ))}
      </div>
    );
  }

  const step = cf.steps[stepIdx];

  return (
    <div className="space-y-5">
      <button
        onClick={() => setCaseId(null)}
        className="text-xs font-semibold text-muted hover:text-ink"
      >
        ← All case files
      </button>

      <div className="rounded-2xl border border-line bg-surface/50 p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide">
          <span className="rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-emerald-300">{cf.institution}</span>
          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-muted">{cf.year}</span>
        </div>
        <h2 className="mt-2 text-lg font-bold text-ink">{cf.name}</h2>
        <p className="mt-1 text-xs font-semibold text-amber-300">Real penalty: {cf.penalty}</p>
      </div>

      {!done ? (
        <div className="rounded-2xl border border-line bg-surface/50 p-5">
          <div className="flex items-center justify-between text-[11px] text-muted">
            <span>
              Decision {stepIdx + 1}/{cf.steps.length} · Score {score}
            </span>
            <div className="flex gap-1">
              {cf.steps.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-4 rounded-full ${i < stepIdx ? "bg-emerald-400" : i === stepIdx ? "bg-amber-400" : "bg-surface-2"}`}
                />
              ))}
            </div>
          </div>
          <h3 className="mt-3 text-sm font-bold text-ink">{step.title}</h3>
          <p className="mt-2 text-xs leading-5 text-body">{step.context}</p>
          <div className="mt-4 space-y-2">
            {step.options.map((o, i) => {
              const isPicked = picked === i;
              const showCorrect = picked !== null && o.correct;
              const showWrong = isPicked && !o.correct;
              return (
                <button
                  key={o.label}
                  onClick={() => choose(i, !!o.correct)}
                  disabled={picked !== null}
                  className={`w-full rounded-xl border p-3 text-left text-xs leading-5 transition-colors ${
                    showCorrect
                      ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-100"
                      : showWrong
                        ? "border-rose-400/60 bg-rose-400/10 text-rose-100"
                        : "border-line bg-surface-2 text-body hover:border-emerald-400/30"
                  }`}
                >
                  {o.label}
                  {(showCorrect || showWrong) && (
                    <span className="mt-1.5 block text-[11px] opacity-90">{o.feedback}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-400/40 bg-emerald-400/5 p-5 text-center">
          <p className="text-3xl font-bold text-ink">
            {score}/{cf.steps.length}
          </p>
          <p className="mt-1 text-sm font-semibold text-emerald-300">
            {score === cf.steps.length
              ? "Perfect read — you'd have caught it."
              : score >= cf.steps.length - 1
                ? "Strong instincts."
                : "Worth a replay — these cases are why the rules exist."}
          </p>
          <div className="mx-auto mt-4 max-w-lg rounded-xl border border-line bg-surface-2 p-4 text-left">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">The real-world lesson</p>
            <p className="mt-1.5 text-xs leading-5 text-body">{cf.lesson}</p>
          </div>
          <button
            onClick={() => setCaseId(null)}
            className="mt-4 rounded-lg border border-line px-4 py-2 text-xs font-semibold text-body transition-colors hover:border-emerald-400/40"
          >
            Try another case
          </button>
        </div>
      )}
    </div>
  );
}
