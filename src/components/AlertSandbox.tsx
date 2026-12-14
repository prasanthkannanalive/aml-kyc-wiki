"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export interface SandboxTxn {
  id: string;
  date: string;
  detail: string;
  amount: string;
  channel: string;
  /** What the transaction-monitoring rule saw on this transaction. */
  tm: string;
  /** Sanctions / PEP / adverse-media screening outcome. */
  screening: string;
  /** Open-source intelligence note relevant to the counterparty. */
  osint: string;
}

export interface SandboxCheck {
  /** Which desk/lens the check belongs to — TM, Screening, OSINT, EDD… */
  area: string;
  q: string;
  a: string;
}

export interface SandboxScenario {
  id: string;
  title: string;
  alert: string;
  facts: string[];
  /** Simulated transaction feed for the case — what each desk saw. */
  txns?: SandboxTxn[];
  options: { label: string; correct?: boolean; feedback: string }[];
  /** Practical review — what a good analyst verifies across TM,
   *  screening, OSINT and EDD before/after disposition. */
  checks?: SandboxCheck[];
}

export default function AlertSandbox({
  scenarios,
  onDone,
}: {
  scenarios: SandboxScenario[];
  onDone?: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const s = scenarios[idx];

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (s.options[i].correct) setScore((v) => v + 1);
  };

  const next = () => {
    if (idx + 1 >= scenarios.length) {
      setDone(true);
      onDone?.();
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "sandbox", id: "alert-triage" }),
      }).catch(() => {});
    } else {
      setIdx(idx + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-8 text-center"
      >
        <p className="text-3xl font-bold text-emerald-400">
          {score} / {scenarios.length}
        </p>
        <p className="mt-2 text-sm text-muted">
          {score === scenarios.length
            ? "Perfect triage — analyst-grade instincts."
            : score >= scenarios.length / 2
              ? "Solid work. Review the explanations for the misses."
              : "Worth another run — the explanations are where the learning is."}
        </p>
        <button
          onClick={restart}
          className="mt-5 rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"
        >
          Try again
        </button>
      </motion.div>
    );
  }

  return (
    <div>
      {/* progress */}
      <div className="mb-5 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
          <motion.div
            className="h-full bg-emerald-400"
            animate={{ width: `${((idx + (picked !== null ? 1 : 0)) / scenarios.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <span className="text-xs text-muted">
          {idx + 1}/{scenarios.length} · score {score}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={s.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-line bg-surface/50"
        >
          <div className="border-b border-line/60 px-5 py-3.5">
            <span className="rounded-md bg-red-400/10 px-2 py-0.5 text-xs font-medium text-red-300">
              TM ALERT #{s.id}
            </span>
            <h3 className="mt-2 font-semibold text-ink">{s.title}</h3>
            <p className="mt-1 text-sm text-muted">{s.alert}</p>
          </div>
          <ul className="space-y-2 px-5 py-4">
            {s.facts.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm text-muted">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                {f}
              </li>
            ))}
          </ul>

          {/* simulated transaction feed — what TM, screening and OSINT saw */}
          {s.txns && s.txns.length > 0 && (
            <div className="border-t border-line/60 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Transaction simulation — what each desk saw
              </p>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-line text-[9px] uppercase tracking-wide text-faint">
                      <th className="py-1.5 pr-3 font-medium">Txn</th>
                      <th className="py-1.5 pr-3 font-medium">Date</th>
                      <th className="py-1.5 pr-3 font-medium">Detail</th>
                      <th className="py-1.5 pr-3 font-medium">Amount</th>
                      <th className="py-1.5 pr-3 font-medium">Channel</th>
                      <th className="py-1.5 pr-3 font-medium text-amber-300/80">TM alert</th>
                      <th className="py-1.5 pr-3 font-medium text-sky-300/80">Screening</th>
                      <th className="py-1.5 font-medium text-violet-300/80">OSINT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/40">
                    {s.txns.map((t) => (
                      <tr key={t.id} className="align-top">
                        <td className="py-1.5 pr-3 font-mono text-faint">{t.id}</td>
                        <td className="py-1.5 pr-3 font-mono text-muted">{t.date}</td>
                        <td className="py-1.5 pr-3 text-body">{t.detail}</td>
                        <td className="py-1.5 pr-3 font-mono text-ink">{t.amount}</td>
                        <td className="py-1.5 pr-3 text-muted">{t.channel}</td>
                        <td className="py-1.5 pr-3 text-amber-200/90">{t.tm}</td>
                        <td className="py-1.5 pr-3 text-sky-200/90">{t.screening}</td>
                        <td className="py-1.5 text-violet-200/90">{t.osint}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <div className="space-y-2 border-t border-line/60 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Choose your disposition
            </p>
            {s.options.map((o, i) => {
              const isPicked = picked === i;
              const showResult = picked !== null;
              const cls = showResult
                ? o.correct
                  ? "border-emerald-400/60 bg-emerald-400/10"
                  : isPicked
                    ? "border-red-400/60 bg-red-400/10"
                    : "border-line opacity-50"
                : "border-line hover:border-emerald-400/40 hover:bg-surface-2/40";
              return (
                <button
                  key={o.label}
                  onClick={() => pick(i)}
                  disabled={picked !== null}
                  className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition-all ${cls}`}
                >
                  <span className="font-medium text-ink">{o.label}</span>
                  {showResult && (
                    <motion.span
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-1.5 block text-xs leading-5 text-muted"
                    >
                      {o.feedback}
                    </motion.span>
                  )}
                </button>
              );
            })}
          </div>
          {/* desk review — practical checks across TM / screening / OSINT / EDD */}
          {picked !== null && s.checks && s.checks.length > 0 && (
            <div className="border-t border-line/60 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Desk review — what a good analyst verifies
              </p>
              <div className="mt-3 space-y-2.5">
                {s.checks.map((c) => (
                  <div
                    key={c.q}
                    className="rounded-xl border border-line/60 bg-surface/40 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-emerald-300">
                        {c.area}
                      </span>
                      <span className="text-xs font-medium text-ink">{c.q}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-5 text-muted">{c.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {picked !== null && (
            <div className="flex justify-end border-t border-line/60 px-5 py-3.5">
              <button
                onClick={next}
                className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"
              >
                {idx + 1 >= scenarios.length ? "See results" : "Next alert →"}
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
