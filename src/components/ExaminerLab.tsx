"use client";

import { useState } from "react";
import Link from "next/link";
import { EXAM_SCENARIOS as EXAM_SCENARIOS_SRC } from "@/lib/examiner-data";

/* ------------------------------------------------------------------ */
/* Examiner Findings Lab — regulator / bank-examiner exercise: given  */
/* exam evidence about a TM program, identify which candidate         */
/* statements are reportable findings. Multi-select per scenario;      */
/* scored globally on precision/recall — flagging a decoy costs as    */
/* much as missing a real finding, because examiners punish both.     */
/* ------------------------------------------------------------------ */

export default function ExaminerLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users work the first exam scenario only.
  const EXAM_SCENARIOS = preview ? EXAM_SCENARIOS_SRC.slice(0, 1) : EXAM_SCENARIOS_SRC;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Set<string>[]>(
    EXAM_SCENARIOS.map(() => new Set<string>())
  );

  const s = EXAM_SCENARIOS[idx];
  const done = idx >= EXAM_SCENARIOS.length;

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
    if (submitted) return;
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
    setAnswers(EXAM_SCENARIOS.map(() => new Set<string>()));
  };

  if (done) {
    let tp = 0, fp = 0, fn = 0;
    EXAM_SCENARIOS.forEach((sc, i) => {
      const validIds = new Set(sc.options.filter((o) => o.valid).map((o) => o.id));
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
          Examination complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100 ? "Clean exam workpaper" : pct >= 75 ? "Defensible findings" : pct >= 50 ? "Needs revision" : "Rework the evidence"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          Precision {Math.round(precision * 100)}% · Recall {Math.round(recall * 100)}% · F1 {pct}%
          across {EXAM_SCENARIOS.length} exam areas. Examiners reward findings that match the
          evidence — not plausible-sounding concerns, and not everything that merely looks risky.
        </p>
        <div className="mt-4 space-y-1.5">
          {EXAM_SCENARIOS.map((sc, i) => {
            const validCount = sc.options.filter((o) => o.valid).length;
            const got = sc.options.filter((o) => o.valid && answers[i].has(o.id)).length;
            const extra = answers[i].size - got;
            return (
              <div
                key={sc.id}
                className="flex items-center justify-between rounded-lg border border-line bg-surface/50 px-3 py-2 text-xs"
              >
                <span className="font-mono text-faint">{sc.examArea}</span>
                <span className="text-muted">{sc.title}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                    got === validCount && extra === 0
                      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                      : "border-amber-400/40 bg-amber-400/10 text-amber-300"
                  }`}
                >
                  {got}/{validCount} findings{extra > 0 ? ` +${extra} extra` : ""}
                </span>
              </div>
            );
          })}
        </div>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Sit another exam
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {EXAM_SCENARIOS_SRC.length} scenarios with Pro →
          </Link>
        )}
      </div>
    );
  }

  const validCount = s.options.filter((o) => o.valid).length;

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Examiner Lab · scenario {idx + 1}/{EXAM_SCENARIOS.length}
        </p>
        <div className="flex gap-1">
          {EXAM_SCENARIOS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-4 rounded-full ${
                answers[i].size > 0
                  ? "bg-emerald-400"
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
          <span className="font-mono text-[10px] font-semibold text-faint">
            {s.examArea}
          </span>
        </div>
        <h3 className="mt-2 text-lg font-bold text-ink">{s.title}</h3>

        <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Workpaper evidence
        </p>
        <ul className="mt-1.5 space-y-1">
          {s.evidence.map((e, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
              {e}
            </li>
          ))}
        </ul>

        <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Select every reportable finding — {validCount} exist in this evidence
        </p>
        <div className="mt-2 space-y-2">
          {s.options.map((o) => {
            const sel = picked.has(o.id);
            let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
            if (submitted) {
              if (o.valid) cls = "border-emerald-400/50 bg-emerald-400/10";
              else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
            } else if (sel) {
              cls = "border-emerald-400/50 bg-emerald-400/10";
            }
            return (
              <button
                key={o.id}
                onClick={() => toggle(o.id)}
                disabled={submitted}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${cls} ${
                  submitted ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border font-mono text-[10px] ${
                      sel
                        ? "border-emerald-400 bg-emerald-400 text-emerald-950"
                        : "border-slate-600 text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                  <span className="text-[13px] font-medium leading-5 text-ink">
                    {o.text}
                  </span>
                </div>
                {submitted && (
                  <p
                    className={`mt-1.5 pl-6 text-[11px] leading-4 ${
                      o.valid ? "text-emerald-300/80" : sel ? "text-rose-300/80" : "text-slate-500"
                    }`}
                  >
                    {o.note}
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
            Submit findings ({picked.size} selected)
          </button>
        ) : (
          <div className="mt-4 rounded-xl border border-line bg-surface/40 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Workpaper review
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              You flagged {answers[idx].size} finding{answers[idx].size === 1 ? "" : "s"};{" "}
              {validCount} exist{picked.size > validCount ? " — you also included at least one non-finding" : picked.size < validCount ? " — you missed at least one" : " — exact match"}.
            </p>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx === EXAM_SCENARIOS.length - 1 ? "See exam score" : "Next scenario"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
