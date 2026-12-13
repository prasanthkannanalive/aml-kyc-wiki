"use client";

import { useMemo, useState } from "react";
import { GOAML_SCENARIOS } from "@/lib/goaml-lab";

const FIELD_PLACEHOLDERS: Record<string, string> = {
  entity: "e.g. HDFC Bank — Mumbai Fort Branch",
  account: "e.g. CIF-88214 / A/c 50100234567",
  activityType: "e.g. Structuring / funnel account — money laundering",
  period: "e.g. 04 Mar 2026 – 11 Mar 2026",
  amount: "e.g. ₹1.32 crore (~$158k) across 14 deposits",
  subject: "e.g. Sharma Textiles — company, KYC on file, declared textile trader",
  narrative: "Describe who, what, when, where the funds went, and why it is suspicious…",
};

export default function GoAmlLab() {
  const scenario = GOAML_SCENARIOS[0];
  const [fields, setFields] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState(false);
  const [showModel, setShowModel] = useState(false);

  const set = (k: string, v: string) => setFields((f) => ({ ...f, [k]: v }));

  const result = useMemo(() => {
    if (!graded) return null;
    // completeness: 10 pts per filled required field (70 total)
    const filled = scenario.requiredFields.filter((f) => (fields[f.key] ?? "").trim().length > 3);
    const completeness = Math.round((filled.length / scenario.requiredFields.length) * 40);

    // narrative rubric
    const narrative = (fields.narrative ?? "").toLowerCase();
    const wordCount = narrative.trim().split(/\s+/).filter(Boolean).length;
    let narrativeScore = 0;
    const missed: string[] = [];
    for (const check of scenario.narrativeChecks) {
      const ok =
        check.hints.length === 0
          ? wordCount >= 50
          : check.hints.some((h) => narrative.includes(h));
      if (ok) narrativeScore += check.points;
      else missed.push(check.label);
    }

    const total = completeness + narrativeScore;
    return { completeness, narrativeScore, total, missed, filledCount: filled.length, passed: total >= 70 };
  }, [graded, fields, scenario]);

  const reset = () => {
    setFields({});
    setGraded(false);
    setShowModel(false);
  };

  return (
    <div className="space-y-6">
      {/* Scenario brief */}
      <div className="rounded-2xl border border-line bg-surface/50 p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide">
          <span className="rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-emerald-300">
            {scenario.jurisdiction} · {scenario.regulator}
          </span>
          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-muted">
            {scenario.caseRef}
          </span>
          <span className="rounded-full bg-amber-400/10 px-2.5 py-0.5 text-amber-300">
            File within {scenario.deadlineDays} days of suspicion
          </span>
        </div>
        <p className="mt-3 text-sm font-semibold text-ink">{scenario.brief}</p>
        <ul className="mt-3 space-y-1.5">
          {scenario.facts.map((f) => (
            <li key={f} className="flex items-start gap-2 text-xs leading-5 text-body">
              <span className="mt-0.5 text-emerald-400">▸</span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* goAML-style form */}
      <div className="rounded-2xl border border-line bg-surface/50 p-5">
        <h3 className="text-sm font-bold text-ink">STR filing — goAML fields</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {scenario.requiredFields
            .filter((f) => f.key !== "narrative")
            .map((f) => (
              <label key={f.key} className="block">
                <span className="text-xs font-semibold text-body">{f.label}</span>
                <input
                  value={fields[f.key] ?? ""}
                  onChange={(e) => set(f.key, e.target.value)}
                  placeholder={FIELD_PLACEHOLDERS[f.key]}
                  className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs text-ink outline-none focus:border-emerald-400/50"
                />
              </label>
            ))}
        </div>
        <label className="mt-3 block">
          <span className="text-xs font-semibold text-body">
            {scenario.requiredFields.find((f) => f.key === "narrative")?.label}
          </span>
          <textarea
            value={fields.narrative ?? ""}
            onChange={(e) => set("narrative", e.target.value)}
            placeholder={FIELD_PLACEHOLDERS.narrative}
            rows={7}
            className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs leading-5 text-ink outline-none focus:border-emerald-400/50"
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() => setGraded(true)}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
          >
            Submit STR for review
          </button>
          {graded && (
            <button
              onClick={reset}
              className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-body transition-colors hover:border-emerald-400/40"
            >
              Refile
            </button>
          )}
        </div>
      </div>

      {/* Result */}
      {result && (
        <div
          className={`rounded-2xl border p-5 ${
            result.passed
              ? "border-emerald-400/40 bg-emerald-400/5"
              : "border-amber-400/40 bg-amber-400/5"
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">FIU review</h3>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                result.passed ? "bg-emerald-400/15 text-emerald-300" : "bg-amber-400/15 text-amber-300"
              }`}
            >
              {result.total}/100 · {result.passed ? "Accepted for filing" : "Returned — revise and refile"}
            </span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-surface-2 p-3">
              <p className="text-[10px] uppercase tracking-wide text-muted">Field completeness</p>
              <p className="mt-0.5 text-lg font-bold text-ink">{result.completeness}/40</p>
              <p className="text-[10px] text-muted">{result.filledCount}/{scenario.requiredFields.length} required fields</p>
            </div>
            <div className="rounded-lg border border-line bg-surface-2 p-3">
              <p className="text-[10px] uppercase tracking-wide text-muted">Narrative quality</p>
              <p className="mt-0.5 text-lg font-bold text-ink">{result.narrativeScore}/60</p>
            </div>
          </div>
          {result.missed.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-amber-300">What the FIU analyst flagged:</p>
              <ul className="mt-1.5 space-y-1">
                {result.missed.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-xs leading-5 text-body">
                    <span className="mt-0.5 text-amber-400">▸</span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            onClick={() => setShowModel((s) => !s)}
            className="mt-4 text-xs font-semibold text-emerald-400 hover:underline"
          >
            {showModel ? "Hide model narrative ↑" : "Compare with a model narrative ↓"}
          </button>
          {showModel && (
            <div className="mt-3 rounded-lg border border-line bg-surface-2 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Model STR narrative</p>
              <p className="mt-2 text-xs leading-5 text-body">{scenario.modelNarrative}</p>
            </div>
          )}
          <div className="mt-4 rounded-lg border border-line bg-surface-2 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Examiner traps in this scenario</p>
            <ul className="mt-2 space-y-1">
              {scenario.traps.map((t) => (
                <li key={t} className="flex items-start gap-2 text-[11px] leading-4 text-muted">
                  <span className="mt-0.5 text-rose-300">⚠</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
