"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LOOKBACK_CASES as LOOKBACK_CASES_SRC,
  LOOKBACK_OPTIONS,
  type LookbackVerdict,
} from "@/lib/lookback-data";

/* ------------------------------------------------------------------ */
/* Lookback Review Lab — the Big 4 / regulatory-consulting exercise:  */
/* re-review alerts a previous analyst already closed and opine on    */
/* whether each disposition was supportable. Scored per-case on the   */
/* exam-correct verdict; final debrief breaks down misses by type.    */
/* ------------------------------------------------------------------ */

const VERDICT_STYLE: Record<LookbackVerdict, string> = {
  supportable: "border-sky-400/50 bg-sky-400/10 text-sky-300",
  missed_sar: "border-rose-400/50 bg-rose-400/10 text-rose-300",
  overfiled: "border-amber-400/50 bg-amber-400/10 text-amber-300",
  poor_docs: "border-violet-400/50 bg-violet-400/10 text-violet-300",
};

export default function LookbackLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users review the first closed alert only.
  const LOOKBACK_CASES = preview ? LOOKBACK_CASES_SRC.slice(0, 1) : LOOKBACK_CASES_SRC;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<LookbackVerdict | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [picks, setPicks] = useState<(LookbackVerdict | null)[]>(
    Array(LOOKBACK_CASES.length).fill(null)
  );

  const c = LOOKBACK_CASES[idx];
  const done = idx >= LOOKBACK_CASES.length;
  const correct = picks.filter(
    (p, i) => p === LOOKBACK_CASES[i].answer
  ).length;

  const submit = () => {
    if (!picked || submitted) return;
    setPicks((p) => p.map((v, i) => (i === idx ? picked : v)));
    setSubmitted(true);
  };

  const next = () => {
    setIdx((i) => i + 1);
    setPicked(null);
    setSubmitted(false);
  };

  const reset = () => {
    setIdx(0);
    setPicked(null);
    setSubmitted(false);
    setPicks(Array(LOOKBACK_CASES.length).fill(null));
  };

  if (done) {
    const score = Math.round((correct / LOOKBACK_CASES.length) * 100);
    const missedSarCalls = LOOKBACK_CASES.filter(
      (k, i) => k.answer === "missed_sar" && picks[i] === "missed_sar"
    ).length;
    const totalMissed = LOOKBACK_CASES.filter(
      (k) => k.answer === "missed_sar"
    ).length;
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Lookback review complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {score === 100
            ? "Examiner-grade review"
            : score >= 70
              ? "Solid reviewer"
              : score >= 40
                ? "Missed the pattern"
                : "Re-read the evidence"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {correct}/{LOOKBACK_CASES.length} dispositions judged correctly — you
          caught {missedSarCalls} of {totalMissed} missed SARs. In a real
          lookback, every missed SAR you fail to identify is a finding
          against the bank&apos;s program.
        </p>
        <div className="mt-4 space-y-1.5">
          {LOOKBACK_CASES.map((k, i) => (
            <div
              key={k.id}
              className="flex items-center justify-between rounded-lg border border-line bg-surface/50 px-3 py-2 text-xs"
            >
              <span className="font-mono text-faint">{k.ref}</span>
              <span className="text-muted">{k.customer}</span>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                  picks[i] === k.answer
                    ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                    : "border-rose-400/40 bg-rose-400/10 text-rose-300"
                }`}
              >
                {picks[i] === k.answer ? "correct" : `you: ${picks[i]?.replace("_", " ") ?? "—"} / key: ${k.answer.replace("_", " ")}`}
              </span>
            </div>
          ))}
        </div>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Run the lookback again
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {LOOKBACK_CASES_SRC.length} reviews with Pro →
          </Link>
        )}
      </div>
    );
  }

  const isCorrect = submitted && picked === c.answer;

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Lookback Lab · file {idx + 1}/{LOOKBACK_CASES.length}
        </p>
        <div className="flex gap-1">
          {LOOKBACK_CASES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-4 rounded-full ${
                picks[i] !== null
                  ? picks[i] === LOOKBACK_CASES[i].answer
                    ? "bg-emerald-400"
                    : "bg-rose-400/70"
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
            {c.ref}
          </span>
          <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-muted">
            {c.typology}
          </span>
        </div>
        <h3 className="mt-2 text-lg font-bold text-ink">{c.customer}</h3>

        {/* prior disposition — the work under review */}
        <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-amber-300">
            Prior disposition · {c.priorBy} · closed in {c.daysToClose}d
          </p>
          <p className="mt-1 text-[13px] leading-5 text-ink">{c.priorDisposition}</p>
        </div>

        <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Evidence on file
        </p>
        <ul className="mt-1.5 space-y-1">
          {c.facts.map((f, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
              {f}
            </li>
          ))}
        </ul>

        <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Your opine — was the disposition supportable?
        </p>
        <div className="mt-2 space-y-2">
          {LOOKBACK_OPTIONS.map((o) => {
            const sel = picked === o.verdict;
            let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
            if (submitted) {
              if (o.verdict === c.answer)
                cls = "border-emerald-400/50 bg-emerald-400/10";
              else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
            } else if (sel) {
              cls = "border-emerald-400/50 bg-emerald-400/10";
            }
            return (
              <button
                key={o.verdict}
                onClick={() => !submitted && setPicked(o.verdict)}
                disabled={submitted}
                className={`w-full rounded-xl border p-3 text-left text-[13px] font-medium text-ink transition-colors ${cls} ${
                  submitted ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <span
                  className={`mr-2 inline-block h-2 w-2 rounded-full align-middle ${
                    VERDICT_STYLE[o.verdict].split(" ").pop()
                  }`}
                />
                {o.label}
                {submitted && o.verdict === c.answer && (
                  <span className="ml-2 font-mono text-[9px] font-bold uppercase text-emerald-400">
                    key
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!submitted ? (
          <button
            onClick={submit}
            disabled={!picked}
            className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
          >
            File your opinion
          </button>
        ) : (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              isCorrect
                ? "border-emerald-400/30 bg-emerald-400/5"
                : "border-rose-400/30 bg-rose-400/5"
            }`}
          >
            <p
              className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                isCorrect ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {isCorrect ? "Opinion sustained" : "Finding would differ"}
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              {c.explanation}
            </p>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx === LOOKBACK_CASES.length - 1
                ? "See review score"
                : "Next file"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
