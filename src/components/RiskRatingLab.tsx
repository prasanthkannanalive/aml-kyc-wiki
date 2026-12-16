"use client";

import { useState } from "react";
import Link from "next/link";
import {
  RISK_BANDS,
  RISK_PROFILES as RISK_PROFILES_SRC,
  type RiskBand,
} from "@/lib/risk-lab-data";

/* ------------------------------------------------------------------ */
/* Customer Risk Rating Lab — the risk-based-approach drill: read a   */
/* customer profile and assign the inherent-risk band. Debriefs name  */
/* the primary driver and the proportionate control (SDD/CDD/EDD).    */
/* ------------------------------------------------------------------ */

const BAND_STYLE: Record<RiskBand, string> = {
  low: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  medium: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  high: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};

export default function RiskRatingLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users band the first profile only.
  const RISK_PROFILES = preview ? RISK_PROFILES_SRC.slice(0, 1) : RISK_PROFILES_SRC;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<RiskBand | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [picks, setPicks] = useState<(RiskBand | null)[]>(
    Array(RISK_PROFILES.length).fill(null)
  );
  const [done, setDone] = useState(false);

  const p = RISK_PROFILES[idx];
  const correct = submitted && picked === p.answer;

  const submit = () => {
    if (!picked || submitted) return;
    setPicks((p) => p.map((v, i) => (i === idx ? picked : v)));
    if (picked === p.answer) setScore((s) => s + 1);
    setSubmitted(true);
  };

  const next = () => {
    if (idx === RISK_PROFILES.length - 1) {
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
    setPicks(Array(RISK_PROFILES.length).fill(null));
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / RISK_PROFILES.length) * 100);
    const highCalls = RISK_PROFILES.filter((r) => r.answer === "high").length;
    const highCaught = RISK_PROFILES.filter(
      (r, i) => r.answer === "high" && picks[i] === "high"
    ).length;
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Risk rating complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100
            ? "Examiner-grade risk rating"
            : pct >= 75
              ? "Well calibrated"
              : pct >= 50
                ? "Rating drift detected"
                : "Recalibrate your risk appetite"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {score}/{RISK_PROFILES.length} profiles banded correctly — you caught{" "}
          {highCaught} of {highCalls} high-risk profiles. Over-rating burns EDD
          capacity; under-rating is what examiners write findings about.
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Rate the book again
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {RISK_PROFILES_SRC.length} profiles with Pro →
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Risk Rating Lab · profile {idx + 1}/{RISK_PROFILES.length}
        </p>
        <div className="flex gap-1">
          {RISK_PROFILES.map((r, i) => (
            <span
              key={r.id}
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
          <h3 className="text-lg font-bold text-ink">{p.name}</h3>
          <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-muted">
            {p.segment}
          </span>
        </div>

        <ul className="mt-3 space-y-1.5">
          {p.facts.map((f, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
              {f}
            </li>
          ))}
        </ul>

        <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Assign the inherent-risk band
        </p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {RISK_BANDS.map((b) => {
            const sel = picked === b.id;
            let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
            if (submitted) {
              if (b.id === p.answer) cls = "border-emerald-400/50 bg-emerald-400/10";
              else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
            } else if (sel) {
              cls = "border-emerald-400/50 bg-emerald-400/10";
            }
            return (
              <button
                key={b.id}
                onClick={() => !submitted && setPicked(b.id)}
                disabled={submitted}
                className={`rounded-xl border p-3 text-left transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
              >
                <span
                  className={`inline-block rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${BAND_STYLE[b.id]}`}
                >
                  {b.label}
                </span>
                <span className="mt-1.5 block text-[11px] leading-4 text-faint">
                  {b.desc}
                </span>
                {submitted && b.id === p.answer && (
                  <span className="mt-1 block font-mono text-[9px] font-bold uppercase text-emerald-400">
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
            File the rating
          </button>
        ) : (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              correct
                ? "border-emerald-400/30 bg-emerald-400/5"
                : "border-rose-400/30 bg-rose-400/5"
            }`}
          >
            <p
              className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                correct ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {correct
                ? `Rated ${p.answer} — correct`
                : `Key: ${p.answer} · proportionate control: ${p.control.toUpperCase()}`}
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              <span className="font-semibold text-ink">Driver: </span>
              {p.driver}. {p.explanation}
            </p>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx === RISK_PROFILES.length - 1
                ? "See rating score"
                : "Next profile"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
