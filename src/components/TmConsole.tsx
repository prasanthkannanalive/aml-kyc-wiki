"use client";

import { useMemo, useState } from "react";
import { TM_ALERTS, SAR_CLOCK_DAYS, type TmAlert } from "@/lib/tm-console";

const fmt$ = (n: number) =>
  `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

const KIND_LABEL: Record<string, string> = {
  close: "Close — false positive",
  escalate: "Escalate / refer",
  sar: "Escalate to BSA — SAR likely",
  info: "Request info only",
};

const KIND_STYLE: Record<string, string> = {
  close: "border-zinc-600/60 text-zinc-300 hover:border-zinc-400",
  escalate: "border-amber-400/50 text-amber-300 hover:bg-amber-400/10",
  sar: "border-emerald-400/60 text-emerald-300 hover:bg-emerald-400/10",
  info: "border-sky-400/50 text-sky-300 hover:bg-sky-400/10",
};

const RISK_STYLE: Record<TmAlert["risk"], string> = {
  High: "bg-rose-400/15 text-rose-300",
  Medium: "bg-amber-400/15 text-amber-300",
  Low: "bg-zinc-400/15 text-zinc-300",
};

export default function TmConsole() {
  const [selectedId, setSelectedId] = useState(TM_ALERTS[0].id);
  const [stepIdx, setStepIdx] = useState<Record<string, number>>({});
  const [dispositions, setDispositions] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const alert = TM_ALERTS.find((a) => a.id === selectedId)!;
  const curStep = stepIdx[alert.id] ?? 0;
  const stepsDone = curStep >= alert.steps.length;
  const done = Object.keys(dispositions).length;
  const total = TM_ALERTS.length;

  const score = useMemo(() => {
    if (done < total) return null;
    let pts = 0;
    for (const a of TM_ALERTS) {
      const opt = a.options[dispositions[a.id]];
      if (opt?.correct) pts += 1;
      else if (opt?.partial) pts += 0.5;
    }
    return Math.round((pts / total) * 100);
  }, [dispositions, done, total]);

  const pick = (alertId: string, optIdx: number) => {
    if (dispositions[alertId] !== undefined) return;
    const a = TM_ALERTS.find((x) => x.id === alertId)!;
    setDispositions((d) => ({ ...d, [alertId]: optIdx }));
    setFeedback(a.options[optIdx].feedback);
  };

  const reset = () => {
    setStepIdx({});
    setDispositions({});
    setFeedback(null);
  };

  const inflow = alert.ledger.filter((t) => t.direction === "in").reduce((s, t) => s + t.amount, 0);
  const outflow = alert.ledger.filter((t) => t.direction === "out").reduce((s, t) => s + t.amount, 0);

  const step = alert.steps[Math.min(curStep, alert.steps.length - 1)];

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface/60">
      {/* header strip — TMS chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
            TM Console
          </span>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted">
            FinCEN BSA regime · US
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px] text-faint">
          <span>
            Queue: <span className="text-ink">{done}/{total}</span> dispositioned
          </span>
          <span className="hidden sm:inline">
            SAR deadline: <span className="text-amber-300">{SAR_CLOCK_DAYS} days from detection</span>
          </span>
          {score !== null && (
            <span className="rounded-lg bg-emerald-400/15 px-2.5 py-1 font-semibold text-emerald-300">
              Shift score: {score}%
            </span>
          )}
          <button
            onClick={reset}
            className="rounded-lg border border-line px-2.5 py-1 text-[11px] text-muted hover:text-ink"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[280px_1fr]">
        {/* alert queue */}
        <aside className="border-b border-line lg:border-b-0 lg:border-r">
          <div className="border-b border-line px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest text-faint">
            Open alerts — work in risk order
          </div>
          <ul>
            {TM_ALERTS.map((a) => {
              const state = dispositions[a.id];
              const active = a.id === selectedId;
              const reached = (stepIdx[a.id] ?? 0) >= a.steps.length;
              return (
                <li key={a.id}>
                  <button
                    onClick={() => {
                      setSelectedId(a.id);
                      setFeedback(null);
                    }}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                      active ? "bg-emerald-400/10" : "hover:bg-surface/60"
                    }`}
                  >
                    <span
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        state !== undefined
                          ? a.options[state]?.correct
                            ? "bg-emerald-400"
                            : a.options[state]?.partial
                              ? "bg-amber-400"
                              : "bg-rose-400"
                          : reached
                            ? "bg-violet-400"
                            : "bg-sky-400"
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">
                        {a.customer}
                      </span>
                      <span className="block truncate font-mono text-[10px] text-faint">
                        {a.id} · {a.rule}
                      </span>
                      <span className="mt-1 flex items-center gap-2">
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${RISK_STYLE[a.risk]}`}>
                          {a.risk}
                        </span>
                        <span className="text-[10px] text-faint">{a.openedDaysAgo}d old</span>
                        {state !== undefined && (
                          <span className="text-[10px] text-emerald-400">dispositioned</span>
                        )}
                        {reached && state === undefined && (
                          <span className="text-[10px] text-violet-300">ready</span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* alert detail */}
        <div className="min-w-0">
          <div className="border-b border-line px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-lg font-semibold text-ink">{alert.customer}</h3>
              <span className="rounded-full bg-rose-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                {alert.risk} risk
              </span>
              <span className="font-mono text-[11px] text-faint">{alert.id}</span>
            </div>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wide text-emerald-400">
              {alert.rule}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">{alert.summary}</p>
          </div>

          {/* investigation stepper — the guided IDE part */}
          <div className="border-b border-line bg-[#0a0f18] px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest text-faint">
                Investigation playbook
              </span>
              <span className="font-mono text-[10px] text-faint">
                Stage {Math.min(curStep + 1, alert.steps.length)}/{alert.steps.length}
              </span>
            </div>
            {/* stage dots */}
            <div className="mt-2 flex gap-1.5">
              {alert.steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setStepIdx((s) => ({ ...s, [alert.id]: i }))}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    i < curStep ? "bg-emerald-400" : i === curStep ? "bg-sky-400" : "bg-zinc-700"
                  }`}
                  aria-label={`Stage ${i + 1}`}
                />
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-line bg-surface/50 p-4">
              <p className="text-sm font-semibold text-ink">{step.title}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{step.guidance}</p>
              <div className="mt-3 rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 py-2.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  Extract
                </span>
                <p className="mt-1 text-sm leading-6 text-emerald-100/90">{step.lookFor}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <button
                  onClick={() => setStepIdx((s) => ({ ...s, [alert.id]: Math.max(0, curStep - 1) }))}
                  disabled={curStep === 0}
                  className="rounded-lg border border-line px-3 py-1.5 text-xs text-muted hover:text-ink disabled:opacity-30"
                >
                  ← Back
                </button>
                {curStep < alert.steps.length - 1 ? (
                  <button
                    onClick={() => setStepIdx((s) => ({ ...s, [alert.id]: curStep + 1 }))}
                    className="rounded-lg bg-sky-400/90 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-300"
                  >
                    Next stage →
                  </button>
                ) : (
                  <span className="font-mono text-[11px] font-semibold text-violet-300">
                    Disposition unlocked ↓
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-0 md:grid-cols-2">
            {/* transaction ledger */}
            <div className="border-b border-line md:border-b-0 md:border-r">
              <div className="border-b border-line px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-faint">
                Transaction ledger
              </div>
              <div className="max-h-72 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-surface">
                    <tr className="border-b border-line text-left text-[10px] uppercase tracking-wide text-faint">
                      <th className="px-4 py-2">Date</th>
                      <th className="px-2 py-2">Description</th>
                      <th className="px-2 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alert.ledger.map((t) => (
                      <tr key={t.id} className="border-b border-line/50">
                        <td className="whitespace-nowrap px-4 py-2 font-mono text-[11px] text-faint">
                          {t.date}
                        </td>
                        <td className="px-2 py-2">
                          <span className="block text-ink">{t.desc}</span>
                          <span className="block text-[10px] text-faint">
                            {t.counterparty} · {t.channel}
                          </span>
                        </td>
                        <td
                          className={`whitespace-nowrap px-2 py-2 text-right font-mono ${
                            t.direction === "in" ? "text-emerald-400" : "text-rose-300"
                          }`}
                        >
                          {t.direction === "in" ? "+" : "−"}
                          {fmt$(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between border-t border-line px-5 py-2 font-mono text-[11px]">
                <span className="text-emerald-400">In {fmt$(inflow)}</span>
                <span className="text-rose-300">Out {fmt$(outflow)}</span>
              </div>
            </div>

            {/* customer profile */}
            <div>
              <div className="border-b border-line px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-faint">
                KYC / risk profile
              </div>
              <ul className="space-y-2 px-5 py-4">
                {alert.profile.map((p, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-6 text-muted">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* disposition */}
          <div className="border-t border-line px-5 py-4">
            <div className="font-mono text-[10px] uppercase tracking-widest text-faint">
              Disposition — choose the analyst action
            </div>
            {dispositions[alert.id] !== undefined ? (
              <div className="mt-3">
                <p className="text-sm font-medium text-ink">
                  Dispositioned:{" "}
                  {alert.options[dispositions[alert.id]].label}
                </p>
                {feedback && (
                  <p
                    className={`mt-2 rounded-lg border px-4 py-3 text-sm leading-6 ${
                      alert.options[dispositions[alert.id]].correct
                        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                        : alert.options[dispositions[alert.id]].partial
                          ? "border-amber-400/40 bg-amber-400/10 text-amber-200"
                          : "border-rose-400/40 bg-rose-400/10 text-rose-200"
                    }`}
                  >
                    {feedback}
                  </p>
                )}
                <button
                  onClick={() => {
                    const next = TM_ALERTS[(TM_ALERTS.findIndex((a) => a.id === alert.id) + 1) % total];
                    setSelectedId(next.id);
                    setFeedback(null);
                  }}
                  className="mt-3 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
                >
                  Next alert →
                </button>
              </div>
            ) : !stepsDone ? (
              <p className="mt-3 rounded-lg border border-dashed border-line px-4 py-3 text-sm text-faint">
                Complete the {alert.steps.length}-stage investigation above to unlock disposition.
              </p>
            ) : (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {alert.options.map((o, i) => (
                  <button
                    key={i}
                    onClick={() => pick(alert.id, i)}
                    className={`rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-colors ${KIND_STYLE[o.kind]}`}
                  >
                    {KIND_LABEL[o.kind]}
                    <span className="mt-0.5 block text-[11px] font-normal opacity-70">
                      {o.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {score !== null && (
            <div className="border-t border-line bg-surface px-5 py-6 text-center">
              <p className="text-3xl font-bold text-emerald-400">{score}%</p>
              <p className="mt-1 text-sm text-muted">
                {score >= 80
                  ? "Shift signed off — clean dispositions, correct SAR routing."
                  : score >= 50
                    ? "Passable shift — review the feedback on your misses before your next queue."
                    : "Rework needed — re-read the disposition rationales; the SAR/escalation calls were the gap."}
              </p>
              <button
                onClick={reset}
                className="mt-4 rounded-lg border border-line px-4 py-2 text-xs text-muted hover:text-ink"
              >
                Run the shift again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
