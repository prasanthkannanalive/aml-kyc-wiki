"use client";

import { useMemo, useState } from "react";
import {
  AUDIT_DOMAINS,
  AUDIT_MAX,
  AUDIT_QUESTIONS,
  auditDomainBreakdown,
  auditDomainScore,
  maturityLabel,
} from "@/lib/audit-check";

const TONE: Record<string, { text: string; bar: string; ring: string }> = {
  emerald: { text: "text-emerald-300", bar: "bg-emerald-500", ring: "border-emerald-500/40" },
  sky: { text: "text-sky-300", bar: "bg-sky-500", ring: "border-sky-500/40" },
  amber: { text: "text-amber-300", bar: "bg-amber-500", ring: "border-amber-500/40" },
  rose: { text: "text-rose-300", bar: "bg-rose-500", ring: "border-rose-500/40" },
};

/** Recommended remediation per weak domain — course/lab pointers. */
const REMEDIATION: Record<string, { label: string; href: string; note: string }[]> = {
  "Governance & Accountability": [
    { label: "AML governance chapters", href: "/courses/fraud-prevention/chapters/2.1", note: "Tone, three lines and program ownership" },
    { label: "Lookback review lab", href: "/lookback", note: "Practice auditing dispositions like an examiner" },
  ],
  "Risk Assessment": [
    { label: "Risk Rating Lab", href: "/risk-lab", note: "Calibrate customer risk banding hands-on" },
    { label: "Ch. 1.6 — risk rating in practice", href: "/courses/kyc-cdd-tm-analyst/chapters/1.6", note: "Tiers, triggers and overrides" },
  ],
  "CDD / EDD": [
    { label: "UBO Structure Lab", href: "/structure-lab", note: "Beneficial-ownership unwrapping practice" },
    { label: "Ch. 1.3 — CDD/SDD/EDD", href: "/courses/kyc-cdd-tm-analyst/chapters/1.3", note: "Matching controls to risk" },
  ],
  "Transaction Monitoring": [
    { label: "Alert sandbox", href: "/sandbox", note: "TM alert triage with real customer files" },
    { label: "Work a shift", href: "/practice?tab=shift", note: "Timed analyst desk simulation" },
  ],
  "Sanctions Screening": [
    { label: "Sanctions Lab", href: "/sanctions-lab", note: "True match vs namesake dispositions" },
    { label: "Sanctions screening course", href: "/courses/sanctions-screening", note: "Lists, regimes and match criteria" },
  ],
  "SAR / Reporting": [
    { label: "SAR writer", href: "/sar-writing", note: "Narrative structure and filing standards" },
    { label: "SAR/STR fundamentals", href: "/courses/kyc-cdd-tm-analyst/chapters/6.1", note: "The five Ws + how" },
  ],
  "Training & Culture": [
    { label: "Certification mocks", href: "/cert-mocks", note: "IIBF/NISM/CAMS exam-format practice" },
    { label: "Free courses", href: "/courses", note: "First module of every course free — build the team baseline" },
  ],
  "Recordkeeping": [
    { label: "Lookback lab", href: "/lookback", note: "Documentation gaps are what examiners cite" },
    { label: "Filing guides", href: "/filing", note: "Jurisdiction filing mechanics and records" },
  ],
};

export default function ProgramAudit() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const answered = Object.keys(answers).length;
  const pct = Math.round((auditDomainScore(answers) / AUDIT_MAX) * 100);
  const breakdown = auditDomainBreakdown(answers);
  const maturity = maturityLabel(pct);
  const weakest = useMemo(
    () => [...breakdown].sort((a, b) => a.pct - b.pct).slice(0, 3),
    [breakdown]
  );
  const tone = TONE[maturity.tone];

  const setAnswer = (id: string, score: number) =>
    setAnswers((prev) => ({ ...prev, [id]: score }));

  if (!submitted) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between rounded-xl border border-line bg-surface/60 px-4 py-3">
          <p className="text-sm text-muted">
            {answered}/{AUDIT_QUESTIONS.length} answered — honest answers score better than confident ones
          </p>
          <div className="h-2 w-40 overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${(answered / AUDIT_QUESTIONS.length) * 100}%` }}
            />
          </div>
        </div>

        {AUDIT_DOMAINS.map((domain) => (
          <div key={domain} className="mb-8">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-emerald-400">
              {domain}
            </h2>
            <div className="space-y-3">
              {AUDIT_QUESTIONS.filter((q) => q.domain === domain).map((q) => (
                <fieldset
                  key={q.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    answers[q.id] !== undefined ? "border-emerald-500/40 bg-emerald-500/5" : "border-line bg-surface/50"
                  }`}
                >
                  <legend className="px-1 text-sm font-semibold text-ink">{q.q}</legend>
                  <div className="mt-3 space-y-2">
                    {q.options.map((o, i) => (
                      <label
                        key={i}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                          answers[q.id] === o.score
                            ? "border-emerald-500/60 bg-emerald-500/10 text-ink"
                            : "border-line text-body hover:border-faint"
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={answers[q.id] === o.score}
                          onChange={() => setAnswer(q.id, o.score)}
                          className="mt-0.5 accent-emerald-500"
                        />
                        <span>{o.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={() => answered === AUDIT_QUESTIONS.length && setSubmitted(true)}
          disabled={answered !== AUDIT_QUESTIONS.length}
          className="w-full rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {answered === AUDIT_QUESTIONS.length
            ? "Generate my program health report →"
            : `Answer all ${AUDIT_QUESTIONS.length} questions to continue`}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* score hero */}
      <div className={`rounded-2xl border ${tone.ring} bg-surface/60 p-6 text-center`}>
        <p className="text-[10px] font-bold uppercase tracking-widest text-faint">Program health score</p>
        <p className={`mt-1 text-5xl font-black ${tone.text}`}>{pct}%</p>
        <p className="mt-1 text-lg font-bold text-ink">{maturity.label}</p>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted">{maturity.blurb}</p>
        <button
          onClick={() => window.print()}
          className="mt-4 rounded-lg border border-line px-4 py-2 text-xs font-semibold text-body hover:bg-surface"
        >
          ⎙ Print / save PDF
        </button>
      </div>

      {/* domain breakdown */}
      <div className="rounded-2xl border border-line bg-surface/60 p-5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink">Score by control area</h2>
        <div className="mt-4 space-y-3">
          {breakdown.map((b) => {
            const t = b.pct >= 80 ? TONE.emerald : b.pct >= 60 ? TONE.sky : b.pct >= 40 ? TONE.amber : TONE.rose;
            return (
              <div key={b.domain}>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-body">{b.domain}</span>
                  <span className={`font-mono font-bold ${t.text}`}>{b.pct}%</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink/10">
                  <div className={`h-full ${t.bar}`} style={{ width: `${b.pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* weakest areas + remediation */}
      <div className="rounded-2xl border border-line bg-surface/60 p-5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink">Your three weakest areas — and the fix</h2>
        <div className="mt-4 space-y-4">
          {weakest.map((w) => (
            <div key={w.domain} className="rounded-xl border border-line bg-ink/30 p-4">
              <p className="text-sm font-bold text-ink">
                {w.domain} <span className="font-mono text-xs text-rose-300">({w.pct}%)</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(REMEDIATION[w.domain] ?? []).map((r) => (
                  <a
                    key={r.href}
                    href={r.href}
                    className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-xs transition-colors hover:bg-emerald-500/10"
                  >
                    <span className="font-semibold text-emerald-300">{r.label}</span>
                    <span className="ml-1 text-muted">— {r.note}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center">
        <p className="text-lg font-bold text-ink">Fix the gaps with scored practice</p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
          Reading policies does not close control gaps — reps do. The labs below
          train the exact decisions your weakest areas flagged.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <a href="/practice" className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-400">
            Start the practice path →
          </a>
          <a href="/teams" className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-body hover:bg-surface">
            Team training audit →
          </a>
        </div>
      </div>
    </div>
  );
}
