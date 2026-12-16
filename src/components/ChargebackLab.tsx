"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DISPUTE_CASES as DISPUTE_CASES_SRC,
  DISPUTE_OPTIONS,
  type DisputeVerdict,
} from "@/lib/chargeback-lab-data";

/* ------------------------------------------------------------------ */
/* Chargeback & Disputes Lab — work the disputes desk: scheme reason  */
/* codes, representment deadlines, evidence judgment. The skill is    */
/* knowing when the evidence beats the claim — and when it doesn't.   */
/* ------------------------------------------------------------------ */

const VERDICT_STYLE: Record<DisputeVerdict, string> = {
  represent: "border-emerald-400/50 bg-emerald-400/10 text-emerald-300",
  accept: "border-sky-400/50 bg-sky-400/10 text-sky-300",
  evidence: "border-amber-400/50 bg-amber-400/10 text-amber-300",
};

export default function ChargebackLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users work the first dispute only.
  const DISPUTE_CASES = preview ? DISPUTE_CASES_SRC.slice(0, 1) : DISPUTE_CASES_SRC;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<DisputeVerdict | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [picks, setPicks] = useState<(DisputeVerdict | null)[]>(
    Array(DISPUTE_CASES.length).fill(null)
  );
  const [done, setDone] = useState(false);

  const c = DISPUTE_CASES[idx];

  const submit = () => {
    if (!picked || submitted) return;
    setPicks((p) => p.map((v, i) => (i === idx ? picked : v)));
    if (picked === c.answer) setScore((s) => s + 1);
    setSubmitted(true);
  };

  const next = () => {
    if (idx === DISPUTE_CASES.length - 1) {
      setDone(true);
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
    setSubmitted(false);
  };

  const reset = () => {
    setIdx(0);
    setPicked(null);
    setSubmitted(false);
    setScore(0);
    setPicks(Array(DISPUTE_CASES.length).fill(null));
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / DISPUTE_CASES.length) * 100);
    const representsCaught = DISPUTE_CASES.filter(
      (k, i) => k.answer === "represent" && picks[i] === "represent"
    ).length;
    const totalRepresents = DISPUTE_CASES.filter(
      (k) => k.answer === "represent"
    ).length;
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Disputes desk complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100
            ? "Scheme-rules fluent"
            : pct >= 75
              ? "Solid representment instincts"
              : pct >= 50
                ? "Evidence judgment needs work"
                : "Re-learn the reason codes"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {score}/{DISPUTE_CASES.length} disputes called correctly — you
          represented {representsCaught} of {totalRepresents} winnable cases.
          Fight the winnable ones, concede the lost ones, and never miss a
          deadline.
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Work another queue
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {DISPUTE_CASES_SRC.length} disputes with Pro →
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Chargeback Lab · case {idx + 1}/{DISPUTE_CASES.length}
        </p>
        <div className="flex gap-1">
          {DISPUTE_CASES.map((_, i) => (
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
          <span className="font-mono text-[10px] font-semibold text-faint">
            {c.ref}
          </span>
          <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-muted">
            {c.scheme}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold ${
              c.dispute.deadlineDaysLeft <= 5
                ? "bg-rose-400/15 text-rose-300"
                : c.dispute.deadlineDaysLeft <= 14
                  ? "bg-amber-400/15 text-amber-300"
                  : "bg-emerald-400/15 text-emerald-300"
            }`}
          >
            {c.dispute.deadlineDaysLeft}d to deadline
          </span>
        </div>
        <h3 className="mt-2 text-lg font-bold text-ink">{c.merchant}</h3>

        {/* the dispute */}
        <div className="mt-3 rounded-xl border border-line bg-black/30 p-4">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
            Chargeback · {c.dispute.reasonCode} · filed {c.dispute.filedDaysAgo}d ago
          </p>
          <p className="mt-1.5 text-[14px] font-semibold text-ink">
            {c.dispute.reason}
          </p>
          <p className="mt-1 text-[13px] font-mono text-amber-300">
            {c.dispute.amount}
          </p>
        </div>

        <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Evidence on file
        </p>
        <ul className="mt-1.5 space-y-1">
          {c.evidence.map((f, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400/70" />
              {f}
            </li>
          ))}
        </ul>

        <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Case context
        </p>
        <ul className="mt-1.5 space-y-1">
          {c.context.map((f, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
              {f}
            </li>
          ))}
        </ul>

        <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Your call
        </p>
        <div className="mt-2 space-y-2">
          {DISPUTE_OPTIONS.map((o) => {
            const sel = picked === o.id;
            let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
            if (submitted) {
              if (o.id === c.answer)
                cls = "border-emerald-400/50 bg-emerald-400/10";
              else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
            } else if (sel) {
              cls = "border-emerald-400/50 bg-emerald-400/10";
            }
            return (
              <button
                key={o.id}
                onClick={() => !submitted && setPicked(o.id)}
                disabled={submitted}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${cls} ${
                  submitted ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <span
                  className={`mr-2 inline-block rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${VERDICT_STYLE[o.id]}`}
                >
                  {o.label}
                </span>
                <span className="text-[12px] text-faint">{o.desc}</span>
                {submitted && o.id === c.answer && (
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
            File decision
          </button>
        ) : (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              picked === c.answer
                ? "border-emerald-400/30 bg-emerald-400/5"
                : "border-rose-400/30 bg-rose-400/5"
            }`}
          >
            <p
              className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                picked === c.answer ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {picked === c.answer
                ? "Decision sustained"
                : `Key: ${DISPUTE_OPTIONS.find((o) => o.id === c.answer)?.label}`}
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              {c.explanation}
            </p>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx === DISPUTE_CASES.length - 1
                ? "See disputes score"
                : "Next case"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
