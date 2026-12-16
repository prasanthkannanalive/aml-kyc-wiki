"use client";

import { useMemo, useState } from "react";
import { SAR_EXERCISES, type SarExercise } from "@/lib/sar-exercises";

export default function SarWriter() {
  const [ex, setEx] = useState<SarExercise | null>(null);
  const [draft, setDraft] = useState("");
  const [checked, setChecked] = useState(false);

  const lower = draft.toLowerCase();
  const hits = useMemo(
    () => (ex ? ex.keywords.filter((k) => lower.includes(k)) : []),
    [ex, lower]
  );
  const coverage = ex ? Math.round((hits.length / ex.keywords.length) * 100) : 0;
  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  /* rubric scorer — heuristic version of the FIU grading rubric.
     fiveWs(30) fact coverage · objectivity(20) · figures/chronology(25)
     · kyc-variance(15) · action(10) */
  const rubric = useMemo(() => {
    if (!ex || wordCount < 20) return null;
    const fiveWs = Math.round(coverage * 0.3);
    const banned = ["guilty", "criminal", "fraudster", "definitely", "obviously", "clearly a", "is a money launderer"];
    const objPenalty = banned.filter((b) => lower.includes(b)).length * 7;
    const objectivity = Math.max(0, 20 - objPenalty);
    const nums = (draft.match(/\d[\d,.$]*/g) ?? []).length;
    const chronology = Math.min(25, nums * 4 + (/(between|from|to|until|within|after|prior|before|during)/.test(lower) ? 5 : 0));
    const kycTerms = /(declared|stated|expected|profile|occupation|revenue|income|source of funds|consistent with|variance|unusual for)/.test(lower);
    const kyc = kycTerms ? 15 : 4;
    const actionTerms = /(report|filed|filing|recommend|escalat|declin|suspend|monitor|referred|pending)/.test(lower);
    const action = actionTerms ? 10 : 3;
    const total = fiveWs + objectivity + chronology + kyc + action;
    return {
      total,
      status: total >= 75 ? "REGULATOR_READY" : total >= 45 ? "NEEDS_REVISION" : "REJECTED",
      parts: [
        { label: "Five Ws + How — facts & reasoning", score: fiveWs, max: 30, tip: hits.length < ex.keywords.length ? `Missing facts: ${ex.keywords.filter((k) => !hits.includes(k)).slice(0, 5).join(", ")}` : "All key facts covered" },
        { label: "Objectivity & tone", score: objectivity, max: 20, tip: objPenalty ? "Avoid accusatory language — state facts and suspicion, not verdicts" : "Factual, non-accusatory tone" },
        { label: "Chronology & figures", score: chronology, max: 25, tip: nums < 4 ? "Include exact amounts, dates and counts" : "Dates and amounts present" },
        { label: "KYC vs activity variance", score: kyc, max: 15, tip: kycTerms ? "Profile-vs-activity contrast present" : "Contrast declared profile against observed behaviour" },
        { label: "Action & recommendation", score: action, max: 10, tip: actionTerms ? "Action stated" : "State what was done and what happens next" },
      ],
    };
  }, [ex, lower, hits, coverage, wordCount, draft]);

  const start = (e: SarExercise) => {
    setEx(e);
    setDraft("");
    setChecked(false);
  };

  /* ---------- picker ---------- */
  if (!ex) {
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        {SAR_EXERCISES.map((e) => (
          <button
            key={e.slug}
            onClick={() => start(e)}
            className="rounded-xl border border-line bg-surface/50 p-4 text-left transition-colors hover:border-emerald-400/40"
          >
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              {e.domain}
            </span>
            <h3 className="mt-1.5 text-sm font-bold text-ink">{e.title}</h3>
            <p className="mt-2 text-[11px] leading-4 text-faint">
              {e.checklist.length}-point rubric · model narrative provided
            </p>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      {/* brief + rubric */}
      <div>
        <button onClick={() => setEx(null)} className="text-xs text-muted hover:text-ink">← All exercises</button>
        <div className="mt-3 rounded-xl border border-line bg-surface/50 p-4">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            {ex.domain}
          </span>
          <h3 className="mt-1 text-sm font-bold text-ink">{ex.title}</h3>
          <p className="mt-2 text-xs leading-5 text-muted">{ex.brief}</p>
        </div>
        <div className="mt-3 rounded-xl border border-line bg-surface/50 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">What a good SAR covers</p>
          <ul className="mt-2 space-y-1">
            {ex.checklist.map((c) => (
              <li key={c} className="flex items-start gap-2 text-xs text-muted">
                <span className="mt-0.5 text-emerald-400">▸</span>{c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* writer */}
      <div>
        <textarea
          value={draft}
          onChange={(e) => { setDraft(e.target.value); setChecked(false); }}
          placeholder="Write the SAR narrative here — who, what, when, where, why suspicious…"
          rows={14}
          className="w-full rounded-xl border border-line bg-background/60 p-4 font-mono text-xs leading-5 text-ink placeholder:text-faint focus:border-emerald-400/50 focus:outline-none"
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={() => setChecked(true)}
            disabled={wordCount < 20}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-40"
          >
            Check my draft
          </button>
          <span className="text-xs text-muted">{wordCount} words</span>
        </div>

        {checked && (
          <div className="mt-4 space-y-3">
            {/* rubric verdict */}
            {rubric && (
              <div className="rounded-xl border border-line bg-surface/50 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">Rubric score</p>
                  <span className={`font-mono text-sm font-bold ${
                    rubric.total >= 75 ? "text-emerald-400" : rubric.total >= 45 ? "text-amber-400" : "text-red-400"
                  }`}>
                    {rubric.total}/100 · {rubric.status.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {rubric.parts.map((p) => (
                    <div key={p.label}>
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="text-muted">{p.label}</span>
                        <span className="font-mono text-faint">{p.score}/{p.max}</span>
                      </div>
                      <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-line/40">
                        <div
                          className={`h-full rounded-full ${p.score / p.max >= 0.7 ? "bg-emerald-400" : p.score / p.max >= 0.4 ? "bg-amber-400" : "bg-red-400"}`}
                          style={{ width: `${(p.score / p.max) * 100}%` }}
                        />
                      </div>
                      <p className="mt-0.5 text-[9.5px] text-faint">{p.tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-line bg-surface/50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-ink">Fact coverage</p>
                <span className={`font-mono text-sm font-bold ${coverage >= 70 ? "text-emerald-400" : coverage >= 40 ? "text-amber-400" : "text-red-400"}`}>
                  {coverage}%
                </span>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Key facts your draft mentions: {hits.length}/{ex.keywords.length}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {ex.keywords.map((k) => (
                  <span
                    key={k}
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      hits.includes(k) ? "bg-emerald-400/15 text-emerald-300" : "bg-line/40 text-faint"
                    }`}
                  >
                    {k}
                  </span>
                ))}
              </div>
            </div>

            <details className="rounded-xl border border-line bg-surface/50 p-4">
              <summary className="cursor-pointer text-xs font-semibold text-ink">
                Model narrative (compare after writing your own)
              </summary>
              <p className="mt-3 text-xs leading-5 text-muted">{ex.model}</p>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
