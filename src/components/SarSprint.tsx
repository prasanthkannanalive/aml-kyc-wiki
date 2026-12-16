"use client";

import { useEffect, useRef, useState } from "react";

/** SAR Sprint — 60-second suspicious-activity narrative challenge.
 *  A case brief drops, the clock starts, and the player writes the core of
 *  a SAR narrative. Scored on coverage (who/what/when/where/why/action),
 *  substance and speed — the writing-under-pressure skill SAR desks test. */

const SPRINT_SECONDS = 60;
const PASS_SCORE = 60;

interface SprintCase {
  ref: string;
  brief: string;
  facts: string[];
  checks: { label: string; points: number; hints: string[] }[];
  model: string;
}

const CASES: SprintCase[] = [
  {
    ref: "SAR-Sprint-01",
    brief:
      "Draft the narrative core for a SAR on this alert. You have 60 seconds — hit the facts an investigator needs.",
    facts: [
      "Subject: D. Okafor, account opened 3 weeks ago, declared occupation: student",
      "11 cash deposits of $9,200–$9,900 over 9 days (all under the $10k CTR line)",
      "Each cluster followed within 24h by an outbound wire to the same Cyprus shell company",
      "No payroll, family support or business income that explains ~$105k inflow",
    ],
    checks: [
      { label: "Identifies the subject", points: 10, hints: ["okafor", "subject", "account holder", "customer"] },
      { label: "States the structuring pattern + amounts", points: 20, hints: ["structur", "cash", "deposit", "under", "threshold", "10,000", "9,"] },
      { label: "States the timeframe", points: 10, hints: ["days", "weeks", "period", "between", "over"] },
      { label: "Names where funds went", points: 20, hints: ["wire", "cyprus", "outbound", "transfer", "shell"] },
      { label: "Explains why it is suspicious", points: 20, hints: ["no income", "unexplained", "student", "inconsistent", "does not", "suspicious", "mismatch"] },
      { label: "Recommends action", points: 10, hints: ["recommend", "file", "sar", "escalat", "investig"] },
      { label: "Substantive (30+ words)", points: 10, hints: [] },
    ],
    model:
      "Between [dates], account holder D. Okafor received 11 cash deposits totaling ~$105,000, each structured below the $10,000 CTR reporting threshold over a 9-day period. Within 24 hours of each deposit cluster, funds were wired to a single Cyprus shell company. The declared occupation (student) and absence of explainable income are inconsistent with the activity. Recommend SAR filing and escalation for EDD on the counterparty.",
  },
];

export default function SarSprint() {
  const c = CASES[0];
  const [phase, setPhase] = useState<"idle" | "writing" | "done">("idle");
  const [text, setText] = useState("");
  const [timeLeft, setTimeLeft] = useState(SPRINT_SECONDS);
  const [result, setResult] = useState<{ score: number; missed: string[]; words: number } | null>(null);
  const [showModel, setShowModel] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  const grade = (body: string, secondsLeft: number) => {
    const lower = body.toLowerCase();
    const words = lower.trim().split(/\s+/).filter(Boolean).length;
    let score = 0;
    const missed: string[] = [];
    for (const chk of c.checks) {
      const ok = chk.hints.length === 0 ? words >= 30 : chk.hints.some((h) => lower.includes(h));
      if (ok) score += chk.points;
      else missed.push(chk.label);
    }
    // speed bonus: up to 10 pts for finishing early
    score += Math.round((secondsLeft / SPRINT_SECONDS) * 10);
    return { score: Math.min(score, 100), missed, words };
  };

  const finish = (body: string, secondsLeft: number) => {
    stop();
    setResult(grade(body, secondsLeft));
    setPhase("done");
  };

  const start = () => {
    setText("");
    setResult(null);
    setShowModel(false);
    setTimeLeft(SPRINT_SECONDS);
    setPhase("writing");
    timer.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          // auto-grade on timeout — grade() reads latest via ref-free closure below
          finishRef.current(textRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  // keep latest text accessible to the timer callback
  const textRef = useRef(text);
  const finishRef = useRef<(b: string) => void>(() => {});
  useEffect(() => {
    textRef.current = text;
    finishRef.current = (b: string) => finish(b, 0);
  });

  useEffect(() => stop, []);

  const submit = () => {
    if (phase === "writing") finish(text, timeLeft);
  };

  const reset = () => {
    stop();
    setPhase("idle");
    setText("");
    setResult(null);
  };

  return (
    <div className="rounded-2xl border border-line bg-surface/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-ink">SAR Sprint</h3>
          <p className="mt-0.5 text-[11px] text-muted">
            {SPRINT_SECONDS}s narrative challenge · coverage + speed scoring
          </p>
        </div>
        {phase === "writing" && (
          <span className={`font-mono text-sm font-bold ${timeLeft <= 10 ? "text-rose-400" : "text-amber-300"}`}>
            ⏱ {timeLeft}s
          </span>
        )}
      </div>

      {phase === "idle" && (
        <div className="mt-4">
          <p className="text-xs font-semibold text-ink">{c.brief}</p>
          <ul className="mt-3 space-y-1.5">
            {c.facts.map((f) => (
              <li key={f} className="flex items-start gap-2 text-xs leading-5 text-body">
                <span className="mt-0.5 text-emerald-400">▸</span>
                {f}
              </li>
            ))}
          </ul>
          <button
            onClick={start}
            className="mt-4 rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
          >
            Start the clock →
          </button>
          <p className="mt-2 text-[10px] text-faint">
            Scored on who/what/when/where/why/action coverage, substance, and how fast you write.
          </p>
        </div>
      )}

      {phase === "writing" && (
        <div className="mt-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
            rows={8}
            placeholder="On [date], the subject…"
            className="w-full rounded-xl border border-emerald-400/30 bg-surface-2 p-3 text-xs leading-5 text-ink outline-none focus:border-emerald-400/60"
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10px] text-muted">{text.trim().split(/\s+/).filter(Boolean).length} words</span>
            <button
              onClick={submit}
              className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
            >
              File narrative ⏎
            </button>
          </div>
        </div>
      )}

      {phase === "done" && result && (
        <div className="mt-4">
          <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2 p-4">
            <div>
              <p className="text-2xl font-bold text-ink">{result.score}<span className="text-sm text-muted">/100</span></p>
              <p className="text-[11px] text-muted">{result.words} words written</p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                result.score >= PASS_SCORE ? "bg-emerald-400/15 text-emerald-300" : "bg-amber-400/15 text-amber-300"
              }`}
            >
              {result.score >= PASS_SCORE ? "SAR-ready draft" : "Below filing standard"}
            </span>
          </div>
          {result.missed.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-amber-300">Missing from your narrative:</p>
              <ul className="mt-1.5 space-y-1">
                {result.missed.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-xs text-body">
                    <span className="mt-0.5 text-amber-400">▸</span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            onClick={() => setShowModel((s) => !s)}
            className="mt-3 text-xs font-semibold text-emerald-400 hover:underline"
          >
            {showModel ? "Hide model ↑" : "See the model narrative ↓"}
          </button>
          {showModel && (
            <div className="mt-2 rounded-lg border border-line bg-surface-2 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Model narrative core</p>
              <p className="mt-1.5 text-xs leading-5 text-body">{c.model}</p>
            </div>
          )}
          <button
            onClick={reset}
            className="mt-4 rounded-lg border border-line px-4 py-2 text-xs font-semibold text-body transition-colors hover:border-emerald-400/40"
          >
            Try another sprint
          </button>
        </div>
      )}
    </div>
  );
}
