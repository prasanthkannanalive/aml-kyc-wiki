"use client";

import { useState } from "react";
import Link from "next/link";
import {
  SANCTION_CASES as SANCTION_CASES_SRC,
  SCREEN_OPTIONS,
  type ScreenVerdict,
} from "@/lib/sanctions-lab-data";

/* ------------------------------------------------------------------ */
/* Sanctions Screening Lab — disposition fuzzy list hits the way a    */
/* screening analyst does: true match / false positive / verify.      */
/* Teaches the 80% rule, namesakes, aliases, transliteration and the  */
/* strict-liability cost of a missed designation.                     */
/* ------------------------------------------------------------------ */

const VERDICT_STYLE: Record<ScreenVerdict, string> = {
  match: "border-rose-400/50 bg-rose-400/10 text-rose-300",
  clear: "border-sky-400/50 bg-sky-400/10 text-sky-300",
  verify: "border-amber-400/50 bg-amber-400/10 text-amber-300",
};

export default function SanctionsLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users disposition the first hit only.
  const SANCTION_CASES = preview ? SANCTION_CASES_SRC.slice(0, 1) : SANCTION_CASES_SRC;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<ScreenVerdict | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [picks, setPicks] = useState<(ScreenVerdict | null)[]>(
    Array(SANCTION_CASES.length).fill(null)
  );
  const [done, setDone] = useState(false);

  const c = SANCTION_CASES[idx];

  const submit = () => {
    if (!picked || submitted) return;
    setPicks((p) => p.map((v, i) => (i === idx ? picked : v)));
    if (picked === c.answer) setScore((s) => s + 1);
    setSubmitted(true);
  };

  const next = () => {
    if (idx === SANCTION_CASES.length - 1) {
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
    setPicks(Array(SANCTION_CASES.length).fill(null));
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / SANCTION_CASES.length) * 100);
    const matchesCaught = SANCTION_CASES.filter(
      (k, i) => k.answer === "match" && picks[i] === "match"
    ).length;
    const totalMatches = SANCTION_CASES.filter((k) => k.answer === "match").length;
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Screening queue complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100
            ? "Screening-officer grade"
            : pct >= 75
              ? "Sharp list-matching instincts"
              : pct >= 50
                ? "Too many calls to make"
                : "Re-check your identifier logic"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {score}/{SANCTION_CASES.length} hits dispositioned correctly — you
          caught {matchesCaught} of {totalMatches} true matches. One missed
          designation is a strict-liability breach; one sloppy clearance is
          an audit finding.
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Screen another queue
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {SANCTION_CASES_SRC.length} hits with Pro →
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Sanctions Lab · hit {idx + 1}/{SANCTION_CASES.length}
        </p>
        <div className="flex gap-1">
          {SANCTION_CASES.map((_, i) => (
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
            List hit · {c.hit.list} · {c.hit.entry}
          </p>
          <p className="mt-1.5 text-[13px] leading-5 text-muted">
            <span className="font-semibold text-ink">{c.hit.program}</span>
          </p>
          <ul className="mt-2 space-y-1">
            {c.hit.identifiers.map((idn, i) => (
              <li
                key={i}
                className="flex gap-2 text-[12px] leading-5 text-muted"
              >
                <span className="shrink-0 font-mono text-[10px] font-semibold uppercase text-faint">
                  {idn.label}:
                </span>
                {idn.value}
              </li>
            ))}
            {c.hit.aliases && c.hit.aliases.length > 0 && (
              <li className="flex gap-2 text-[12px] leading-5 text-muted">
                <span className="shrink-0 font-mono text-[10px] font-semibold uppercase text-faint">
                  Aliases:
                </span>
                {c.hit.aliases.join("; ")}
              </li>
            )}
          </ul>
        </div>

        <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Customer identifiers on file
        </p>
        <ul className="mt-1.5 space-y-1">
          {c.customerIds.map((idn, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
              <span className="shrink-0 font-mono text-[10px] font-semibold uppercase text-faint">
                {idn.label}:
              </span>
              {idn.value}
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
          Your disposition
        </p>
        <div className="mt-2 space-y-2">
          {SCREEN_OPTIONS.map((o) => {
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
                : `Key: ${SCREEN_OPTIONS.find((o) => o.id === c.answer)?.label}`}
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              {c.explanation}
            </p>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx === SANCTION_CASES.length - 1
                ? "See screening score"
                : "Next hit"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
