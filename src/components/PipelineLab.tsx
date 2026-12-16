"use client";

import { useState } from "react";
import Link from "next/link";
import { PIPELINE_EXERCISES as PIPELINE_EXERCISES_SRC } from "@/lib/pipeline-lab-data";

/* ------------------------------------------------------------------ */
/* Pipeline Spot-the-Bug Lab — fincrime-tech review exercise: read    */
/* an AML pipeline artifact (Python/SQL/cloud/AI) and tick the REAL    */
/* defects among plausible-sounding observations. Scored on global     */
/* precision/recall — flagging a nitpick costs as much as missing a   */
/* production bug.                                                    */
/* ------------------------------------------------------------------ */

export default function PipelineLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users review the first artifact only.
  const PIPELINE_EXERCISES = preview ? PIPELINE_EXERCISES_SRC.slice(0, 1) : PIPELINE_EXERCISES_SRC;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Set<string>[]>(
    PIPELINE_EXERCISES.map(() => new Set<string>())
  );

  const s = PIPELINE_EXERCISES[idx];
  const done = idx >= PIPELINE_EXERCISES.length;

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
    if (submitted || picked.size === 0) return;
    setAnswers((a) => a.map((v, i) => (i === idx ? new Set(picked) : v)));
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
    setAnswers(PIPELINE_EXERCISES.map(() => new Set<string>()));
  };

  if (done) {
    let tp = 0, fp = 0, fn = 0;
    PIPELINE_EXERCISES.forEach((ex, i) => {
      const validIds = new Set(ex.defects);
      answers[i].forEach((id) => (validIds.has(id) ? tp++ : fp++));
      validIds.forEach((id) => {
        if (!answers[i].has(id)) fn++;
      });
    });
    const precision = tp + fp ? tp / (tp + fp) : 0;
    const recall = tp + fn ? tp / (tp + fn) : 0;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    const pct = Math.round(f1 * 100);
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Code review complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100
            ? "Staff-engineer review"
            : pct >= 75
              ? "Shippable instincts"
              : pct >= 50
                ? "Caught some, missed some"
                : "Too many nitpicks"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          Precision {Math.round(precision * 100)}% · Recall {Math.round(recall * 100)}% · F1 {pct}%
          across {PIPELINE_EXERCISES.length} artifacts. In production review, every false positive
          burns reviewer credibility — flag the defects that would actually hurt, not the ones
          that merely look off.
        </p>
        <div className="mt-4 space-y-1.5">
          {PIPELINE_EXERCISES.map((ex, i) => {
            const got = ex.defects.filter((d) => answers[i].has(d)).length;
            const extra = answers[i].size - got;
            return (
              <div
                key={ex.id}
                className="flex items-center justify-between rounded-lg border border-line bg-surface/50 px-3 py-2 text-xs"
              >
                <span className="font-mono text-faint">{ex.domain}</span>
                <span className="text-muted">{ex.title}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                    got === ex.defects.length && extra === 0
                      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                      : "border-amber-400/40 bg-amber-400/10 text-amber-300"
                  }`}
                >
                  {got}/{ex.defects.length} defects{extra > 0 ? ` +${extra} false` : ""}
                </span>
              </div>
            );
          })}
        </div>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Review another artifact
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {PIPELINE_EXERCISES_SRC.length} exercises with Pro →
          </Link>
        )}
      </div>
    );
  }

  const defectSet = new Set(s.defects);

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Pipeline Lab · artifact {idx + 1}/{PIPELINE_EXERCISES.length}
        </p>
        <div className="flex gap-1">
          {PIPELINE_EXERCISES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-4 rounded-full ${
                i < idx
                  ? "bg-emerald-400/70"
                  : i === idx
                    ? "bg-emerald-400/60"
                    : "bg-zinc-700"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-muted">
            {s.domain}
          </span>
          <h3 className="text-lg font-bold text-ink">{s.title}</h3>
        </div>
        <p className="mt-1 text-[13px] leading-5 text-muted">{s.context}</p>

        <div className="mt-3 overflow-hidden rounded-xl border border-line">
          <div className="border-b border-line bg-black/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-faint">
            {s.artifact.label}
          </div>
          <pre className="overflow-x-auto bg-black/60 p-3 font-mono text-[11.5px] leading-5 text-slate-300">
            {s.artifact.code}
          </pre>
        </div>

        <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Tick every statement that identifies a REAL defect — nitpicks cost marks
        </p>
        <div className="mt-2 space-y-1.5">
          {s.observations.map((o) => {
            const sel = picked.has(o.id);
            const isDefect = defectSet.has(o.id);
            let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
            if (submitted) {
              if (isDefect) cls = "border-emerald-400/50 bg-emerald-400/10";
              else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
            } else if (sel) {
              cls = "border-emerald-400/50 bg-emerald-400/10";
            }
            return (
              <button
                key={o.id}
                onClick={() => toggle(o.id)}
                className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-[13px] font-medium leading-5 text-ink transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                    sel ? "border-emerald-400 bg-emerald-400/20 text-emerald-300" : "border-zinc-600"
                  }`}
                >
                  {sel ? "✓" : ""}
                </span>
                {o.text}
                {submitted && isDefect && (
                  <span className="ml-auto shrink-0 font-mono text-[9px] font-bold uppercase text-emerald-400">
                    defect
                  </span>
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
            Submit review ({picked.size} flagged)
          </button>
        ) : (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              picked.size === s.defects.length &&
              s.defects.every((d) => picked.has(d))
                ? "border-emerald-400/30 bg-emerald-400/5"
                : "border-rose-400/30 bg-rose-400/5"
            }`}
          >
            <p
              className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                picked.size === s.defects.length &&
                s.defects.every((d) => picked.has(d))
                  ? "text-emerald-400"
                  : "text-rose-400"
              }`}
            >
              {picked.size === s.defects.length &&
              s.defects.every((d) => picked.has(d))
                ? "Clean review — all defects caught, no noise"
                : "Review incomplete"}
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">{s.explain}</p>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx === PIPELINE_EXERCISES.length - 1
                ? "See review score"
                : "Next artifact"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
