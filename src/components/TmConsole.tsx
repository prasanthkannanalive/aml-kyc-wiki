"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TM_ALERTS as TM_ALERTS_SRC, SAR_CLOCK_DAYS, ALERT_FINDINGS, type TmAlert, type TmTxn } from "@/lib/tm-console";

const LS_KEY = "tmconsole:v2";

type Pane = "playbook" | "ledger" | "profile" | "disposition";

const PANES: { id: Pane; label: string; hint: string }[] = [
  { id: "playbook", label: "Playbook", hint: "5-stage investigation" },
  { id: "ledger", label: "Ledger", hint: "queryable transactions" },
  { id: "profile", label: "KYC Profile", hint: "risk & EDD facts" },
  { id: "disposition", label: "Disposition", hint: "close / escalate / SAR" },
];

interface AiGrade {
  score: number | null;
  verdict: string;
  strengths: string[];
  gaps: string[];
  missedFindings: string[];
}

interface SavedState {
  stepIdx: Record<string, number>;
  dispositions: Record<string, number>;
  notes: Record<string, string>;
  sarDrafts: Record<string, string>;
}

function loadSaved(): SavedState {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw) as SavedState;
      return { stepIdx: s.stepIdx ?? {}, dispositions: s.dispositions ?? {}, notes: s.notes ?? {}, sarDrafts: s.sarDrafts ?? {} };
    }
  } catch {}
  return { stepIdx: {}, dispositions: {}, notes: {}, sarDrafts: {} };
}

/** score free text against the alert's key findings — substring match */
function coverage(text: string, keywords: string[]) {
  const lower = text.toLowerCase();
  const matched = keywords.filter((k) => lower.includes(k));
  return { matched, missing: keywords.filter((k) => !lower.includes(k)), pct: keywords.length ? Math.round((matched.length / keywords.length) * 100) : 0 };
}

const fmt$ = (n: number) =>
  `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

const TIME_LIMIT_S = 20 * 60; // 20-minute shift SLA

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

/* preset investigation queries — the filters a TM analyst actually runs */
interface LedgerQuery {
  id: string;
  label: string;
  sql: string;
  test: (t: TmTxn) => boolean;
}

const LEDGER_QUERIES: LedgerQuery[] = [
  { id: "all", label: "All txns", sql: "SELECT * FROM ledger", test: () => true },
  { id: "in", label: "Inflows", sql: "WHERE direction = 'in'", test: (t) => t.direction === "in" },
  { id: "out", label: "Outflows", sql: "WHERE direction = 'out'", test: (t) => t.direction === "out" },
  { id: "sub10k", label: "Sub-$10k (CTR zone)", sql: "WHERE amount < 10000", test: (t) => t.amount < 10000 },
  { id: "wires", label: "Wires", sql: "WHERE channel = 'Wire'", test: (t) => t.channel === "Wire" },
  { id: "cash", label: "Cash", sql: "WHERE channel LIKE '%cash%'", test: (t) => t.channel.toLowerCase().includes("cash") },
  { id: "large", label: "≥ $10k", sql: "WHERE amount >= 10000", test: (t) => t.amount >= 10000 },
];

export default function TmConsole({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users work the first alert in the queue only.
  const TM_ALERTS = useMemo(
    () => (preview ? TM_ALERTS_SRC.slice(0, 1) : TM_ALERTS_SRC),
    [preview]
  );
  const [selectedId, setSelectedId] = useState(TM_ALERTS[0].id);
  const [pane, setPane] = useState<Pane>("playbook");
  const [stepIdx, setStepIdx] = useState<Record<string, number>>({});
  const [dispositions, setDispositions] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [ledgerQuery, setLedgerQuery] = useState<string>("all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [sarDrafts, setSarDrafts] = useState<Record<string, string>>({});
  const [aiGrades, setAiGrades] = useState<Record<string, AiGrade | "loading">>({});
  const [hydrated, setHydrated] = useState(false);
  const [timed, setTimed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT_S);

  useEffect(() => {
    const saved = loadSaved();
    queueMicrotask(() => {
      setStepIdx(saved.stepIdx ?? {});
      setDispositions(saved.dispositions ?? {});
      setNotes(saved.notes ?? {});
      setSarDrafts(saved.sarDrafts ?? {});
    });
    // Deep link e.g. /tm-console?alert=TM-7004 opens a specific alert —
    // used by the featured funnel-account lab entry points.
    const want = new URLSearchParams(window.location.search).get("alert");
    queueMicrotask(() => {
      if (want && TM_ALERTS.some((a) => a.id === want)) setSelectedId(want);
      setHydrated(true);
    });
  }, [TM_ALERTS]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ stepIdx, dispositions, notes, sarDrafts }));
    } catch {}
  }, [stepIdx, dispositions, notes, sarDrafts, hydrated]);

  // shift timer — counts down only in timed mode until queue cleared or time expires
  useEffect(() => {
    if (!timed) return;
    const t = setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timed]);

  const alert = TM_ALERTS.find((a) => a.id === selectedId)!;
  const curStep = Math.min(stepIdx[alert.id] ?? 0, alert.steps.length - 1);
  const stepsDone = (stepIdx[alert.id] ?? 0) >= alert.steps.length;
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
  }, [dispositions, done, total, TM_ALERTS]);

  const pick = (alertId: string, optIdx: number) => {
    if (dispositions[alertId] !== undefined) return;
    const a = TM_ALERTS.find((x) => x.id === alertId)!;
    setDispositions((d) => ({ ...d, [alertId]: optIdx }));
    setFeedback(a.options[optIdx].feedback);
    setPane("disposition");
  };

  const aiGrade = async (key: string, a: TmAlert, kind: "notes" | "sar", text: string) => {
    if (aiGrades[key] === "loading" || !text.trim()) return;
    setAiGrades((g) => ({ ...g, [key]: "loading" }));
    try {
      const res = await fetch("/api/ai-grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          alertTitle: `${a.rule} — ${a.customer}`,
          scenario: `${a.summary}\nProfile: ${a.profile.join(" | ")}`,
          text,
          findings: ALERT_FINDINGS[a.id] ?? [],
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setAiGrades((g) => ({
          ...g,
          [key]: {
            score: data.score ?? null,
            verdict: data.verdict ?? "",
            strengths: data.strengths ?? [],
            gaps: data.gaps ?? [],
            missedFindings: data.missedFindings ?? [],
          },
        }));
      } else {
        setAiGrades((g) => {
          const next = { ...g };
          delete next[key];
          return next;
        });
      }
    } catch {
      setAiGrades((g) => {
        const next = { ...g };
        delete next[key];
        return next;
      });
    }
  };

  const reset = () => {
    setStepIdx({});
    setDispositions({});
    setNotes({});
    setSarDrafts({});
    setFeedback(null);
    setLedgerQuery("all");
    try {
      localStorage.removeItem(LS_KEY);
    } catch {}
  };

  const selectAlert = (id: string) => {
    setSelectedId(id);
    setFeedback(null);
    setLedgerQuery("all");
    setPane("playbook");
  };

  const inflow = alert.ledger.filter((t) => t.direction === "in").reduce((s, t) => s + t.amount, 0);
  const outflow = alert.ledger.filter((t) => t.direction === "out").reduce((s, t) => s + t.amount, 0);
  const activeQuery = LEDGER_QUERIES.find((q) => q.id === ledgerQuery) ?? LEDGER_QUERIES[0];
  const visibleLedger = alert.ledger.filter(activeQuery.test);
  const myDisposition = dispositions[alert.id];

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f18] text-slate-200">
      {/* ── top bar ─────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0d1420] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
            TM Console
          </span>
          <span className="hidden rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] text-slate-400 sm:inline">
            Multi-regime · US/UK/EU
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px] text-slate-500">
          <span>
            Queue <span className="text-slate-200">{done}/{total}</span>
          </span>
          <span className="hidden md:inline">
            SAR clock <span className="text-amber-300">{SAR_CLOCK_DAYS}d</span>
          </span>
          {timed && (
            <span
              className={`rounded-md px-2 py-0.5 font-semibold ${
                timeLeft <= 120
                  ? "bg-rose-400/15 text-rose-300"
                  : timeLeft <= 300
                    ? "bg-amber-400/15 text-amber-300"
                    : "bg-sky-400/15 text-sky-300"
              }`}
            >
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
            </span>
          )}
          {score !== null && (
            <span className="rounded-md bg-emerald-400/15 px-2 py-0.5 font-semibold text-emerald-300">
              {score}%
              {timed && timeLeft > 0 && ` · ${Math.floor((TIME_LIMIT_S - timeLeft) / 60)}m used`}
            </span>
          )}
          {!timed && done < total && (
            <button
              onClick={() => {
                setTimed(true);
                setTimeLeft(TIME_LIMIT_S);
              }}
              className="rounded-md border border-sky-400/40 bg-sky-400/10 px-2 py-1 text-[10px] font-medium text-sky-300 transition-colors hover:bg-sky-400/20"
              title="Start a timed 20-minute shift — disposition the whole queue under SLA pressure"
            >
              ⏱ Timed shift
            </button>
          )}
          <button
            onClick={reset}
            className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-slate-400 transition-colors hover:text-white"
          >
            Reset shift
          </button>
        </div>
      </div>

      {preview && (
        <div className="flex items-center justify-center gap-3 border-b border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-center text-[11px] text-emerald-200">
          <span>
            First alert free — up next:{" "}
            <span className="font-medium text-emerald-100">
              {TM_ALERTS_SRC.slice(1, 4).map((a) => a.customer).join(" · ")}
            </span>
            . The full {TM_ALERTS_SRC.length}-alert queue, SAR clock and timed shifts are Pro.
          </span>
          <Link href="/pricing#get-pro" className="font-semibold text-emerald-300 underline underline-offset-2 hover:text-emerald-200">
            Unlock the queue →
          </Link>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* ── left rail: alert queue ────────────── */}
        <aside className="flex w-64 shrink-0 flex-col border-r border-white/10 max-lg:hidden">
          <div className="border-b border-white/10 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">
            Alert queue — risk order
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {TM_ALERTS.map((a) => {
              const state = dispositions[a.id];
              const active = a.id === selectedId;
              const reached = (stepIdx[a.id] ?? 0) >= a.steps.length;
              return (
                <li key={a.id}>
                  <button
                    onClick={() => selectAlert(a.id)}
                    className={`flex w-full items-start gap-2.5 border-l-2 px-3 py-2.5 text-left transition-colors ${
                      active
                        ? "border-emerald-400 bg-emerald-400/10"
                        : "border-transparent hover:bg-white/5"
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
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
                      <span className="block truncate text-[13px] font-medium text-slate-100">
                        {a.customer}
                      </span>
                      <span className="block truncate font-mono text-[10px] text-slate-500">
                        {a.id}
                        {a.jurisdiction && (
                          <span className="ml-1.5 text-sky-400/70">· {a.jurisdiction.split("·")[0].trim()}</span>
                        )}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5">
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${RISK_STYLE[a.risk]}`}>
                          {a.risk}
                        </span>
                        {state !== undefined ? (
                          <span className="text-[9px] text-emerald-400">done</span>
                        ) : reached ? (
                          <span className="text-[9px] text-violet-300">ready</span>
                        ) : (
                          <span className="text-[9px] text-slate-600">stage {(stepIdx[a.id] ?? 0) + 1}/{a.steps.length}</span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* ── main workspace ────────────────────── */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* alert header */}
          <div className="border-b border-white/10 px-5 py-3">
            {/* mobile alert switcher */}
            <div className="mb-2 lg:hidden">
              <select
                value={selectedId}
                onChange={(e) => selectAlert(e.target.value)}
                className="w-full rounded-md border border-white/10 bg-[#0d1420] px-2 py-1.5 text-xs text-slate-200"
              >
                {TM_ALERTS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.customer}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-base font-semibold text-slate-100">{alert.customer}</h3>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${RISK_STYLE[alert.risk]}`}>
                {alert.risk} risk
              </span>
              <span className="font-mono text-[10px] text-slate-500">{alert.id}</span>
              {alert.jurisdiction && (
                <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[9px] font-semibold text-sky-300">
                  {alert.jurisdiction}
                </span>
              )}
              <span className="ml-auto hidden font-mono text-[10px] text-slate-600 sm:inline">
                opened {alert.openedDaysAgo}d ago · SAR due within {SAR_CLOCK_DAYS}d of detection
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-emerald-400">
              {alert.rule}
            </p>
            <p className="mt-1.5 max-w-3xl text-[13px] leading-5 text-slate-400">{alert.summary}</p>
          </div>

          {/* tab bar */}
          <div className="flex gap-0.5 overflow-x-auto border-b border-white/10 bg-[#0d1420] px-3 pt-1.5">
            {PANES.map((p) => (
              <button
                key={p.id}
                onClick={() => setPane(p.id)}
                className={`whitespace-nowrap rounded-t-lg px-3.5 py-2 text-left transition-colors ${
                  pane === p.id
                    ? "bg-[#0a0f18] text-emerald-300"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <span className="block text-[12px] font-medium">{p.label}</span>
                <span className="block font-mono text-[9px] text-slate-600">{p.hint}</span>
              </button>
            ))}
            {myDisposition !== undefined && (
              <span className="ml-auto self-center rounded-md bg-emerald-400/15 px-2 py-1 font-mono text-[10px] text-emerald-300">
                dispositioned
              </span>
            )}
          </div>

          {/* pane content */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {pane === "playbook" && (
              <div className="mx-auto max-w-2xl px-5 py-5">
                {/* stage progress */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    Investigation playbook
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    Stage {Math.min(curStep + 1, alert.steps.length)}/{alert.steps.length}
                    {stepsDone && " · complete"}
                  </span>
                </div>
                <div className="mt-2 flex gap-1">
                  {alert.steps.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setStepIdx((s) => ({ ...s, [alert.id]: Math.min(i, alert.steps.length) }))}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        i < (stepIdx[alert.id] ?? 0)
                          ? "bg-emerald-400"
                          : i === Math.min(curStep, alert.steps.length - 1) && !stepsDone
                            ? "bg-sky-400"
                            : "bg-zinc-700"
                      }`}
                      aria-label={`Stage ${i + 1}`}
                    />
                  ))}
                </div>

                <div className="mt-4 space-y-3">
                  {alert.steps.map((s, i) => {
                    const state = i < (stepIdx[alert.id] ?? 0) ? "done" : i === curStep && !stepsDone ? "current" : "todo";
                    if (state === "todo") return null;
                    return (
                      <div
                        key={i}
                        className={`rounded-xl border p-4 ${
                          state === "current"
                            ? "border-sky-400/40 bg-sky-400/5"
                            : "border-white/10 bg-white/[0.03]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                              state === "done" ? "bg-emerald-400 text-zinc-950" : "bg-sky-400/20 text-sky-300"
                            }`}
                          >
                            {state === "done" ? "✓" : i + 1}
                          </span>
                          <p className="text-sm font-semibold text-slate-100">{s.title}</p>
                        </div>
                        <p className="mt-2 text-[13px] leading-6 text-slate-400">{s.guidance}</p>
                        <div className="mt-3 rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 py-2.5">
                          <span className="font-mono text-[9px] font-semibold uppercase tracking-widest text-emerald-400">
                            Extract
                          </span>
                          <p className="mt-1 text-[13px] leading-6 text-emerald-100/90">{s.lookFor}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <button
                    onClick={() =>
                      setStepIdx((s) => ({ ...s, [alert.id]: Math.max(0, (stepIdx[alert.id] ?? 0) - 1) }))
                    }
                    disabled={(stepIdx[alert.id] ?? 0) === 0}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-400 transition-colors hover:text-white disabled:opacity-30"
                  >
                    ← Back
                  </button>
                  {!stepsDone ? (
                    <button
                      onClick={() => setStepIdx((s) => ({ ...s, [alert.id]: (stepIdx[alert.id] ?? 0) + 1 }))}
                      className="rounded-lg bg-sky-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-300"
                    >
                      Next stage →
                    </button>
                  ) : (
                    <button
                      onClick={() => setPane("disposition")}
                      className="rounded-lg bg-violet-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-violet-300"
                    >
                      Disposition unlocked →
                    </button>
                  )}
                </div>
              </div>
            )}

            {pane === "ledger" && (
              <div className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {LEDGER_QUERIES.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => setLedgerQuery(q.id)}
                      title={q.sql}
                      className={`rounded-md px-2 py-1 font-mono text-[10px] transition-colors ${
                        ledgerQuery === q.id
                          ? "bg-emerald-400/20 text-emerald-300"
                          : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 font-mono text-[10px] text-slate-600">
                  <span className="text-emerald-400/70">query&gt;</span> {activeQuery.sql}{" "}
                  <span>— {visibleLedger.length} of {alert.ledger.length} rows</span>
                </p>
                <div className="mt-3 overflow-hidden rounded-lg border border-white/10">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.04] text-left font-mono text-[10px] uppercase tracking-wide text-slate-500">
                        <th className="px-4 py-2">Date</th>
                        <th className="px-2 py-2">Description</th>
                        <th className="px-2 py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleLedger.map((t) => (
                        <tr key={t.id} className="border-b border-white/5">
                          <td className="whitespace-nowrap px-4 py-2 font-mono text-[11px] text-slate-500">
                            {t.date}
                          </td>
                          <td className="px-2 py-2">
                            <span className="block text-slate-200">{t.desc}</span>
                            <span className="block text-[10px] text-slate-500">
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
                      {visibleLedger.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-4 py-6 text-center text-[11px] text-slate-600">
                            No transactions match this query.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="mt-2 flex justify-between font-mono text-[11px]">
                  <span className="text-emerald-400">In {fmt$(inflow)}</span>
                  <span className="text-rose-300">Out {fmt$(outflow)}</span>
                </div>
              </div>
            )}

            {pane === "profile" && (
              <div className="mx-auto max-w-2xl px-5 py-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  KYC / risk profile
                </p>
                <ul className="mt-3 space-y-2.5">
                  {alert.profile.map((p, i) => (
                    <li key={i} className="flex gap-2.5 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-[13px] leading-6 text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {pane === "disposition" && (() => {
              const findings = ALERT_FINDINGS[alert.id] ?? [];
              const note = notes[alert.id] ?? "";
              const noteCov = coverage(note, findings);
              const notesReady = note.trim().length >= 30 && noteCov.pct >= 50;
              const picked = myDisposition !== undefined ? alert.options[myDisposition] : null;
              const showSarDraft = picked?.kind === "sar";
              const sarDraft = sarDrafts[alert.id] ?? "";
              const sarCov = coverage(sarDraft, findings);
              return (
              <div className="mx-auto max-w-2xl px-5 py-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  Disposition — choose the analyst action
                </p>
                {myDisposition !== undefined ? (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-slate-100">
                      Dispositioned: {alert.options[myDisposition].label}
                    </p>
                    {feedback && (
                      <p
                        className={`mt-2 rounded-lg border px-4 py-3 text-[13px] leading-6 ${
                          alert.options[myDisposition].correct
                            ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                            : alert.options[myDisposition].partial
                              ? "border-amber-400/40 bg-amber-400/10 text-amber-200"
                              : "border-rose-400/40 bg-rose-400/10 text-rose-200"
                        }`}
                      >
                        {feedback}
                      </p>
                    )}
                    {showSarDraft && (
                      <div className="mt-4 rounded-xl border border-violet-400/30 bg-violet-400/5 p-4">
                        <p className="text-sm font-semibold text-slate-100">
                          SAR narrative — draft it like a filing
                        </p>
                        <p className="mt-1 text-[12px] leading-5 text-slate-400">
                          Write 2–3 sentences an investigator could file. Who is involved, what happened,
                          which typology, why it&rsquo;s suspicious. Scored on key-finding coverage.
                        </p>
                        <textarea
                          value={sarDraft}
                          onChange={(e) => setSarDrafts((d) => ({ ...d, [alert.id]: e.target.value }))}
                          rows={4}
                          placeholder="On March 3–7, account holder QuickCash Solutions LLC structured cash deposits…"
                          className="mt-3 w-full rounded-lg border border-white/10 bg-[#0d1420] px-3 py-2 text-[13px] leading-6 text-slate-200 placeholder:text-slate-600 focus:border-emerald-400/50 focus:outline-none"
                        />
                        {sarDraft.trim().length > 0 && (
                          <div className="mt-2">
                            <div className="flex items-center gap-2 font-mono text-[10px]">
                              <span className="text-slate-500">Finding coverage:</span>
                              <span className={sarCov.pct >= 70 ? "text-emerald-400" : sarCov.pct >= 40 ? "text-amber-300" : "text-rose-300"}>
                                {sarCov.pct}%
                              </span>
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {findings.map((f) => (
                                <span
                                  key={f}
                                  className={`rounded px-1.5 py-0.5 font-mono text-[9px] ${
                                    sarCov.matched.includes(f)
                                      ? "bg-emerald-400/15 text-emerald-300"
                                      : "bg-white/5 text-slate-600"
                                  }`}
                                >
                                  {sarCov.matched.includes(f) ? "✓ " : ""}{f}
                                </span>
                              ))}
                            </div>
                            <p className="mt-2 text-[11px] leading-5 text-slate-500">
                              {sarCov.pct >= 70
                                ? "Strong narrative — covers the key elements a SAR needs."
                                : sarCov.pct >= 40
                                  ? "Decent start — weave in the missing elements to strengthen the filing."
                                  : "Thin coverage — name the typology, the amounts and the red flags explicitly."}
                            </p>
                            <AiGradePanel
                              grade={aiGrades[`${alert.id}:sar`]}
                              onGrade={() => aiGrade(`${alert.id}:sar`, alert, "sar", sarDraft)}
                              canGrade={sarDraft.trim().length >= 40}
                            />
                          </div>
                        )}
                      </div>
                    )}
                    <button
                      onClick={() => {
                        const next = TM_ALERTS[(TM_ALERTS.findIndex((a) => a.id === alert.id) + 1) % total];
                        selectAlert(next.id);
                      }}
                      className="mt-3 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                    >
                      Next alert →
                    </button>
                  </div>
                ) : !stepsDone ? (
                  <p className="mt-3 rounded-lg border border-dashed border-white/15 px-4 py-3 text-[13px] text-slate-500">
                    Complete the {alert.steps.length}-stage investigation in the Playbook tab to unlock disposition.
                  </p>
                ) : (
                  <div className="mt-3">
                    {/* investigation notes — required before disposition */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-sm font-semibold text-slate-100">
                        Investigation notes — what did you find?
                      </p>
                      <p className="mt-1 text-[12px] leading-5 text-slate-400">
                        Write your findings before dispositioning — a real analyst documents red flags
                        before making the call. Minimum 30 characters; unlocks the disposition at ≥50% finding coverage.
                      </p>
                      <textarea
                        value={note}
                        onChange={(e) => setNotes((d) => ({ ...d, [alert.id]: e.target.value }))}
                        rows={4}
                        placeholder="Customer structured 6 cash deposits of $9,400–$9,800 just under the $10,000 CTR threshold across 3 branches. Deposits by third parties, same-day wires to a Nevada shell…"
                        className="mt-3 w-full rounded-lg border border-white/10 bg-[#0d1420] px-3 py-2 text-[13px] leading-6 text-slate-200 placeholder:text-slate-600 focus:border-emerald-400/50 focus:outline-none"
                      />
                      {note.trim().length > 0 && (
                        <div className="mt-2">
                          <div className="flex items-center gap-2 font-mono text-[10px]">
                            <span className="text-slate-500">Coverage:</span>
                            <span className={noteCov.pct >= 70 ? "text-emerald-400" : noteCov.pct >= 40 ? "text-amber-300" : "text-rose-300"}>
                              {noteCov.pct}%
                            </span>
                            <span className="text-slate-600">({note.trim().length} chars)</span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {findings.map((f) => (
                              <span
                                key={f}
                                className={`rounded px-1.5 py-0.5 font-mono text-[9px] ${
                                  noteCov.matched.includes(f)
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-white/5 text-slate-600"
                                }`}
                              >
                                {noteCov.matched.includes(f) ? "✓ " : ""}{f}
                              </span>
                            ))}
                          </div>
                          <AiGradePanel
                            grade={aiGrades[`${alert.id}:notes`]}
                            onGrade={() => aiGrade(`${alert.id}:notes`, alert, "notes", note)}
                            canGrade={note.trim().length >= 60}
                          />
                        </div>
                      )}
                      {!notesReady && note.trim().length > 0 && (
                        <p className="mt-2 text-[11px] text-slate-500">
                          {note.trim().length < 30
                            ? "Keep writing — need at least 30 characters."
                            : "Mention more key findings to unlock disposition."}
                        </p>
                      )}
                    </div>
                    <div className={`mt-3 grid gap-2 sm:grid-cols-2 ${notesReady ? "" : "pointer-events-none opacity-40"}`}>
                      {alert.options.map((o, i) => (
                        <button
                          key={i}
                          onClick={() => notesReady && pick(alert.id, i)}
                          className={`rounded-lg border px-4 py-2.5 text-left text-[13px] font-medium transition-colors ${KIND_STYLE[o.kind]}`}
                        >
                          {KIND_LABEL[o.kind]}
                          <span className="mt-0.5 block text-[11px] font-normal opacity-70">
                            {o.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              );
            })()}
          </div>

          {/* score footer */}
          {score !== null && (
            <div className="border-t border-white/10 bg-[#0d1420] px-5 py-4 text-center">
              <p className="text-2xl font-bold text-emerald-400">{score}%</p>
              <p className="mt-1 text-[13px] text-slate-400">
                {score >= 80
                  ? "Shift signed off — clean dispositions, correct SAR routing."
                  : score >= 50
                    ? "Passable shift — review the feedback on your misses before your next queue."
                    : "Rework needed — re-read the disposition rationales; the SAR/escalation calls were the gap."}
              </p>
              <button
                onClick={reset}
                className="mt-3 rounded-lg border border-white/10 px-4 py-1.5 text-xs text-slate-400 transition-colors hover:text-white"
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

function AiGradePanel({
  grade,
  onGrade,
  canGrade,
}: {
  grade: AiGrade | "loading" | undefined;
  onGrade: () => void;
  canGrade: boolean;
}) {
  if (grade === "loading") {
    return (
      <p className="mt-2 font-mono text-[10px] text-violet-300">
        AI reviewer reading your work…
      </p>
    );
  }
  if (grade) {
    return (
      <div className="mt-3 rounded-lg border border-violet-400/30 bg-violet-400/5 p-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-violet-300">
            AI review
          </span>
          {grade.score !== null && (
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                grade.score >= 75
                  ? "bg-emerald-400/15 text-emerald-300"
                  : grade.score >= 50
                    ? "bg-amber-400/15 text-amber-300"
                    : "bg-rose-400/15 text-rose-300"
              }`}
            >
              {grade.score}/100
            </span>
          )}
        </div>
        {grade.verdict && (
          <p className="mt-1.5 text-[12px] leading-5 text-slate-300">{grade.verdict}</p>
        )}
        {grade.strengths.length > 0 && (
          <ul className="mt-2 space-y-1">
            {grade.strengths.map((s, i) => (
              <li key={i} className="flex gap-1.5 text-[11px] leading-4 text-emerald-200/80">
                <span className="text-emerald-400">+</span> {s}
              </li>
            ))}
          </ul>
        )}
        {(grade.gaps.length > 0 || grade.missedFindings.length > 0) && (
          <ul className="mt-2 space-y-1">
            {[...grade.gaps, ...grade.missedFindings.map((m) => `Missed: ${m}`)].map((s, i) => (
              <li key={i} className="flex gap-1.5 text-[11px] leading-4 text-amber-200/80">
                <span className="text-amber-400">−</span> {s}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
  return (
    <button
      onClick={onGrade}
      disabled={!canGrade}
      title={canGrade ? "Have the AI reviewer grade this" : "Write a bit more first"}
      className="mt-2 rounded-md border border-violet-400/30 bg-violet-400/10 px-2.5 py-1 font-mono text-[10px] font-medium text-violet-300 transition-colors hover:bg-violet-400/20 disabled:cursor-not-allowed disabled:opacity-40"
    >
      ✦ AI review
    </button>
  );
}
