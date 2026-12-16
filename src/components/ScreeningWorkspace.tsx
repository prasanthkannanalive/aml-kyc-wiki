"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  SCREENING_CASES as SCREENING_CASES_SRC,
  VERDICT_LABELS,
  type ScreeningCase,
  type Verdict,
} from "@/lib/screening-cases";

/* Screening workspace — disposition screening hits the way an analyst desk
   does: compare identifiers, check adverse media, classify PEP, decide. */

const VERDICT_STYLE: Record<Verdict, string> = {
  "true-match": "border-red-400/60 bg-red-400/15 text-red-300",
  "false-positive": "border-emerald-400/60 bg-emerald-400/15 text-emerald-300",
  "needs-verification": "border-amber-400/60 bg-amber-400/15 text-amber-300",
};

const VERDICT_ORDER: Verdict[] = ["true-match", "false-positive", "needs-verification"];


export default function ScreeningWorkspace({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users work the first case only.
  const SCREENING_CASES = useMemo(
    () => (preview ? SCREENING_CASES_SRC.slice(0, 1) : SCREENING_CASES_SRC),
    [preview]
  );
  const [idx, setIdx] = useState(0);
  const [decisions, setDecisions] = useState<Record<string, Verdict>>({});
  const [done, setDone] = useState(false);

  const c: ScreeningCase = SCREENING_CASES[idx];
  const picked = decisions[c.id];
  const score = useMemo(
    () =>
      SCREENING_CASES.filter((x) => decisions[x.id] === x.verdict).length,
    [decisions, SCREENING_CASES]
  );

  function decide(v: Verdict) {
    if (picked) return;
    setDecisions((d) => ({ ...d, [c.id]: v }));
  }

  function next() {
    if (idx + 1 >= SCREENING_CASES.length) setDone(true);
    else setIdx(idx + 1);
  }

  function restart() {
    setDecisions({});
    setIdx(0);
    setDone(false);
  }

  const correctCount = score;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface/40">
      {/* desk header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 bg-surface-2/50 px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-400/15 font-mono text-xs font-bold text-sky-300">
            SC
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Screening desk</p>
            <p className="font-mono text-[9px] uppercase tracking-widest text-faint">
              {done ? "Shift complete" : `Case ${idx + 1} of ${SCREENING_CASES.length}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-[10px] text-muted">
            Score <span className="font-bold text-emerald-300">{correctCount}/{SCREENING_CASES.length}</span>
          </span>
          {!done && (
            <button
              onClick={next}
              className="rounded-lg border border-line px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:text-ink"
            >
              Skip case →
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-[220px_1fr]">
        {/* queue */}
        <aside className="border-b border-line/70 lg:border-b-0 lg:border-r">
          <p className="border-b border-line/60 px-4 py-2 font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
            Hit queue
          </p>
          <div className="divide-y divide-line/50">
            {SCREENING_CASES.map((s, i) => {
              const st = decisions[s.id];
              return (
                <button
                  key={s.id}
                  onClick={() => !done && setIdx(i)}
                  className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors ${
                    i === idx && !done ? "bg-sky-400/10" : "hover:bg-surface-2/60"
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`truncate text-xs font-semibold ${i === idx && !done ? "text-sky-300" : "text-ink"}`}>
                      {s.entity}
                    </p>
                    <p className="mt-0.5 font-mono text-[9px] text-faint">
                      {s.type} · {s.channel}
                    </p>
                  </div>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      st === s.verdict
                        ? "bg-emerald-400"
                        : st
                          ? "bg-amber-400"
                          : i === idx && !done
                            ? "bg-sky-400"
                            : "bg-line"
                    }`}
                    title={st ? `Decided: ${VERDICT_LABELS[st]}` : "Pending"}
                  />
                </button>
              );
            })}
          </div>
        </aside>

        {/* case file */}
        <div className="p-5">
          {done ? (
            <div className="py-8 text-center">
              <p className="text-3xl font-bold text-ink">
                {correctCount}/{SCREENING_CASES.length}
              </p>
              <p className="mt-1 text-sm text-muted">
                {correctCount === SCREENING_CASES.length
                  ? "Clean shift — every disposition was defensible."
                  : correctCount >= 3
                    ? "Solid work — review the misses below."
                    : "Tough queue — read the rationales and try again."}
              </p>
              <div className="mx-auto mt-5 max-w-md space-y-2 text-left">
                {SCREENING_CASES.map((s) => (
                  <div key={s.id} className="flex items-start gap-3 rounded-lg border border-line bg-surface/60 px-3 py-2.5">
                    <span className={`mt-0.5 rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${VERDICT_STYLE[s.verdict]}`}>
                      {VERDICT_LABELS[s.verdict].split(" ")[0]}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink">{s.entity}</p>
                      <p className="mt-0.5 text-[11px] leading-4 text-muted">{s.rationale}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={restart}
                className="mt-6 rounded-lg bg-emerald-400 px-5 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
              >
                Work another shift
              </button>
              {preview && (
                <Link
                  href="/pricing#get-pro"
                  className="mt-3 block rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                >
                  Unlock all {SCREENING_CASES_SRC.length} cases with Pro →
                </Link>
              )}
            </div>
          ) : (
            <>
              {/* case header */}
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-ink">{c.entity}</h3>
                <span className="font-mono text-[10px] uppercase tracking-wide text-faint">
                  {c.type} · {c.jurisdiction} · {c.channel}
                  {c.amount ? ` · ${c.amount}` : ""}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Screening hit vs <strong className="text-ink">{c.listed.name}</strong> —{" "}
                {c.listed.program} ({c.listed.list} list). Compare identifiers, check adverse
                media, classify PEP, then disposition.
              </p>

              {/* comparison table */}
              <div className="mt-4 overflow-hidden rounded-xl border border-line">
                <div className="grid grid-cols-[110px_1fr_1fr] border-b border-line bg-surface-2/60 font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
                  <span className="px-3 py-2">Field</span>
                  <span className="border-l border-line px-3 py-2 text-emerald-300/80">Customer / beneficiary</span>
                  <span className="border-l border-line px-3 py-2 text-red-300/80">Listed entry</span>
                </div>
                {c.fields.map((f) => (
                  <div key={f.label} className="grid grid-cols-[110px_1fr_1fr] border-b border-line/50 last:border-0">
                    <span className="px-3 py-2 font-mono text-[10px] text-faint">{f.label}</span>
                    <span className={`border-l border-line/50 px-3 py-2 text-xs ${f.match ? "text-ink" : "text-muted"}`}>{f.customer}</span>
                    <span className={`border-l border-line/50 px-3 py-2 text-xs ${f.match ? "bg-red-400/5 text-red-200/90" : "text-muted"}`}>{f.listed}</span>
                  </div>
                ))}
              </div>

              {/* evidence row */}
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-surface/60 p-3">
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">Adverse media</p>
                  <ul className="mt-2 space-y-1.5">
                    {c.media.map((m, i) => (
                      <li key={i} className="text-[11px] leading-4">
                        <span className={m.relevant ? "text-amber-300" : "text-muted"}>{m.headline}</span>
                        <span className="block font-mono text-[9px] text-faint">{m.source} · {m.year}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-line bg-surface/60 p-3">
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">PEP status</p>
                  <p className={`mt-2 text-[11px] font-semibold ${c.pep.isPep ? "text-amber-300" : "text-emerald-300"}`}>
                    {c.pep.isPep ? "PEP — EDD required" : "No PEP exposure"}
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-muted">{c.pep.note}</p>
                </div>
                <div className="rounded-xl border border-line bg-surface/60 p-3">
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">Activity context</p>
                  <p className="mt-2 text-[11px] leading-4 text-muted">{c.activity}</p>
                </div>
              </div>

              {/* disposition */}
              <div className="mt-5 rounded-xl border border-line bg-surface/60 p-4">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
                  Analyst disposition
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {VERDICT_ORDER.map((v) => {
                    const active = picked === v;
                    const reveal = picked != null && c.verdict === v;
                    const wrong = picked != null && picked === v && c.verdict !== v;
                    return (
                      <button
                        key={v}
                        onClick={() => decide(v)}
                        disabled={picked != null}
                        className={`rounded-lg border px-3 py-2 text-left text-[11px] font-semibold transition-colors disabled:cursor-default ${
                          reveal
                            ? "border-emerald-400/70 bg-emerald-400/15 text-emerald-200"
                            : wrong
                              ? "border-red-400/60 bg-red-400/10 text-red-300"
                              : active
                                ? "border-sky-400/60 bg-sky-400/10 text-sky-200"
                                : "border-line bg-background/50 text-muted hover:border-emerald-400/30 hover:text-ink"
                        }`}
                      >
                        {VERDICT_LABELS[v]}
                        {reveal && <span className="ml-1.5 text-emerald-400">✓ correct</span>}
                        {wrong && <span className="ml-1.5 text-red-400">✗</span>}
                      </button>
                    );
                  })}
                </div>

                {picked != null && (
                  <div className="mt-3 rounded-lg border border-line bg-background/50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-300">Analyst rationale</p>
                    <p className="mt-1 text-[11px] leading-5 text-muted">{c.rationale}</p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <button
                        onClick={next}
                        className="rounded-lg bg-emerald-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                      >
                        {idx + 1 >= SCREENING_CASES.length ? "Finish shift →" : "Next case →"}
                      </button>
                      {picked !== c.verdict && (
                        <span className="text-[10px] text-amber-300">
                          Correct call: {VERDICT_LABELS[c.verdict]}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
