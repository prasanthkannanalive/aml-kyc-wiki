"use client";

import { useState } from "react";
import Link from "next/link";
import {
  OSINT_CASES as OSINT_CASES_SRC,
  OSINT_OPTIONS,
  type OsintVerdict,
} from "@/lib/osint-lab-data";

/* ------------------------------------------------------------------ */
/* OSINT & Adverse Media Lab — triage screening hits the way an       */
/* investigator does: material risk / noise / needs verification.     */
/* Scored per case; debriefs teach the namesake-vs-signal line.       */
/* ------------------------------------------------------------------ */

const VERDICT_STYLE: Record<OsintVerdict, string> = {
  material: "border-rose-400/50 bg-rose-400/10 text-rose-300",
  noise: "border-sky-400/50 bg-sky-400/10 text-sky-300",
  verify: "border-amber-400/50 bg-amber-400/10 text-amber-300",
};

export default function OsintLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users triage the first hit only.
  const OSINT_CASES = preview ? OSINT_CASES_SRC.slice(0, 1) : OSINT_CASES_SRC;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<OsintVerdict | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [picks, setPicks] = useState<(OsintVerdict | null)[]>(
    Array(OSINT_CASES.length).fill(null)
  );
  const [done, setDone] = useState(false);

  const c = OSINT_CASES[idx];

  const submit = () => {
    if (!picked || submitted) return;
    setPicks((p) => p.map((v, i) => (i === idx ? picked : v)));
    if (picked === c.answer) setScore((s) => s + 1);
    setSubmitted(true);
  };

  const next = () => {
    if (idx === OSINT_CASES.length - 1) {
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
    setPicks(Array(OSINT_CASES.length).fill(null));
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / OSINT_CASES.length) * 100);
    const materialCaught = OSINT_CASES.filter(
      (k, i) => k.answer === "material" && picks[i] === "material"
    ).length;
    const totalMaterial = OSINT_CASES.filter((k) => k.answer === "material").length;
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Adverse-media triage complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100
            ? "Investigator-grade triage"
            : pct >= 75
              ? "Sharp screening instincts"
              : pct >= 50
                ? "Signal buried in noise"
                : "Re-check the identifiers"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {score}/{OSINT_CASES.length} hits classified correctly — you caught{" "}
          {materialCaught} of {totalMaterial} material hits. Miss one and a
          sanctioned actor banks with you; over-flag and your team stops
          reading the alerts.
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Triage another queue
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {OSINT_CASES_SRC.length} hits with Pro →
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          OSINT Lab · hit {idx + 1}/{OSINT_CASES.length}
        </p>
        <div className="flex gap-1">
          {OSINT_CASES.map((_, i) => (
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
            {c.segment}
          </span>
        </div>
        <h3 className="mt-2 text-lg font-bold text-ink">{c.customer}</h3>

        {/* the screening hit */}
        <div className="mt-3 rounded-xl border border-line bg-black/30 p-4">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
            Adverse-media hit · {c.hit.source} · {c.hit.date}
          </p>
          <p className="mt-1.5 text-[14px] font-semibold text-ink">
            {c.hit.headline}
          </p>
          <p className="mt-1.5 text-[13px] leading-5 text-muted">
            {c.hit.excerpt}
          </p>
        </div>

        <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Customer context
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
          Your disposition
        </p>
        <div className="mt-2 space-y-2">
          {OSINT_OPTIONS.map((o) => {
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
            File disposition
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
                ? "Disposition sustained"
                : `Key: ${OSINT_OPTIONS.find((o) => o.id === c.answer)?.label}`}
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              {c.explanation}
            </p>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx === OSINT_CASES.length - 1
                ? "See triage score"
                : "Next hit"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
