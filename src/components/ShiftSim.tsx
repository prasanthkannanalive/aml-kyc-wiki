"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  SHIFT_SIMS,
  type ShiftCase,
  type ShiftParty,
  type ShiftSim,
  type ShiftTxn,
} from "@/lib/shift-sim";

/* ---------------- clock ---------------- */

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const fmt = (min: number) =>
  `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

type PartyMark = "link" | "clear" | null;
type TxnMark = boolean; // flagged suspicious

interface CaseState {
  open: boolean;
  done: boolean;
  tab: "statement" | "kyc" | "parties" | "disposition";
  txnFlags: Record<string, TxnMark>;
  partyMarks: Record<string, PartyMark>;
  notes: string[];
  actionId: string | null;
  submitted: boolean;
  hintsShown: number;
}

interface LogEntry {
  t: string;
  text: string;
  kind: "sys" | "tag" | "link" | "note" | "act";
}

function freshCaseState(): CaseState {
  return {
    open: false,
    done: false,
    tab: "statement",
    txnFlags: {},
    partyMarks: {},
    notes: [],
    actionId: null,
    submitted: false,
    hintsShown: 0,
  };
}

/* ---------------- scoring ---------------- */

function scoreCase(sim: ShiftSim, c: ShiftCase, st: CaseState, clockMin: number): {
  score: number;
  txnF1: number;
  partyAcc: number;
  disp: number;
  proof: number;
  sla: boolean;
  missed: string[];
} {
  const flagged = new Set(
    c.txns.filter((t) => st.txnFlags[t.id]).map((t) => t.id)
  );
  const truth = new Set(c.txns.filter((t) => t.suspicious).map((t) => t.id));
  const tp = [...flagged].filter((id) => truth.has(id)).length;
  const fp = flagged.size - tp;
  const fn = truth.size - tp;
  const prec = flagged.size ? tp / flagged.size : 0;
  const rec = truth.size ? tp / truth.size : 0;
  const txnF1 = prec + rec ? (2 * prec * rec) / (prec + rec) : 0;

  const linked = new Set(
    c.parties.filter((p) => st.partyMarks[p.id] === "link").map((p) => p.id)
  );
  const pTruth = new Set(c.parties.filter((p) => p.related).map((p) => p.id));
  const pTP = [...linked].filter((id) => pTruth.has(id)).length;
  const partyAcc =
    c.parties.length === 0
      ? 1
      : (pTP + c.parties.filter((p) => st.partyMarks[p.id] === "clear" && !p.related).length) /
        c.parties.length;

  const act = c.actions.find((a) => a.id === st.actionId);
  const disp = act ? (act.grade === "best" ? 1 : act.grade === "ok" ? 0.65 : 0.25) : 0;

  const proofCount =
    flagged.size + linked.size + st.notes.length;
  const proof = Math.min(1, proofCount / 9);

  const dueMin = toMin(c.alert.due);
  const sla = st.done && clockMin <= dueMin;

  const score = Math.round(
    txnF1 * 40 + partyAcc * 20 + disp * 25 + proof * 15 + (sla ? 0 : -5)
  );

  const missed: string[] = [];
  if (fn > 0) missed.push(`${fn} suspicious transaction${fn > 1 ? "s" : ""} missed`);
  if (fp > 0) missed.push(`${fp} false flag${fp > 1 ? "s" : ""}`);
  const pMissed = [...pTruth].filter((id) => !linked.has(id)).length;
  const pFalse = [...linked].filter((id) => !pTruth.has(id)).length;
  if (pMissed) missed.push(`${pMissed} related part${pMissed > 1 ? "ies" : "y"} unlinked`);
  if (pFalse) missed.push(`${pFalse} unrelated part${pFalse > 1 ? "ies" : "y"} linked`);
  if (!act) missed.push("no disposition submitted");
  else if (act.grade === "bad") missed.push("disposition: " + act.label);
  if (!sla && st.done) missed.push("SLA breached");
  return { score: Math.max(0, Math.min(100, score)), txnF1, partyAcc, disp, proof, sla, missed };
}

/* ---------------- component ---------------- */

const FREE_HINTS = 3;

export default function ShiftSim({ isPro = false }: { isPro?: boolean }) {
  const [simIdx, setSimIdx] = useState(0);
  const sim: ShiftSim = SHIFT_SIMS[simIdx] ?? SHIFT_SIMS[0];
  const [clockMin, setClockMin] = useState(toMin(sim.startClock));
  const [cases, setCases] = useState<Record<string, CaseState>>(() =>
    Object.fromEntries(sim.cases.map((c) => [c.id, freshCaseState()]))
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [log, setLog] = useState<LogEntry[]>([
    { t: fmt(toMin(sim.startClock)), text: `Shift started — ${sim.cases.length} alert(s) expected today.`, kind: "sys" },
  ]);
  const [ended, setEnded] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintPaywall, setHintPaywall] = useState(false);

  const shiftSpan = toMin(sim.endClock) - toMin(sim.startClock);
  const shiftPct = Math.min(100, Math.round(((clockMin - toMin(sim.startClock)) / shiftSpan) * 100));

  const advance = (mins: number, entry?: LogEntry) => {
    setClockMin((c) => c + mins);
    if (entry) setLog((l) => [...l, entry]);
  };

  const caseAvailable = (c: ShiftCase, idx: number): boolean => {
    if (idx === 0) return true;
    const prevDone = sim.cases.slice(0, idx).every((p) => cases[p.id]?.done);
    return clockMin >= toMin("10:30") || prevDone;
  };

  const openCase = (c: ShiftCase) => {
    setActiveId(c.id);
    setCases((p) => ({ ...p, [c.id]: { ...p[c.id], open: true } }));
    advance(2, { t: fmt(clockMin), text: `Opened case file — ${c.customer} (${c.alert.id}).`, kind: "sys" });
  };

  const toggleTxn = (c: ShiftCase, t: ShiftTxn) => {
    const st = cases[c.id];
    const now = !st.txnFlags[t.id];
    setCases((p) => ({
      ...p,
      [c.id]: { ...st, txnFlags: { ...st.txnFlags, [t.id]: now } },
    }));
    advance(3, {
      t: fmt(clockMin + 3),
      text: `${now ? "Flagged" : "Unflagged"} ${t.date} ${t.desc} — ${t.counterparty} (${t.amount > 0 ? "+" : ""}${t.amount.toLocaleString()})`,
      kind: "tag",
    });
  };

  const markParty = (c: ShiftCase, p: ShiftParty, mark: PartyMark) => {
    const st = cases[c.id];
    const next = st.partyMarks[p.id] === mark ? null : mark;
    setCases((s) => ({
      ...s,
      [c.id]: { ...st, partyMarks: { ...st.partyMarks, [p.id]: next } },
    }));
    advance(3, {
      t: fmt(clockMin + 3),
      text: `${next === "link" ? "Linked" : next === "clear" ? "Cleared" : "Unmarked"} party: ${p.name}`,
      kind: "link",
    });
  };

  const addNote = (c: ShiftCase) => {
    const txt = noteDraft.trim();
    if (!txt) return;
    const st = cases[c.id];
    setCases((p) => ({ ...p, [c.id]: { ...st, notes: [...st.notes, txt] } }));
    setNoteDraft("");
    advance(3, { t: fmt(clockMin + 3), text: `Evidence note: ${txt.slice(0, 80)}`, kind: "note" });
  };

  const revealHint = (c: ShiftCase) => {
    const st = cases[c.id];
    if (st.hintsShown >= c.hints.length) return;
    if (!isPro && hintsUsed >= FREE_HINTS) {
      setHintPaywall(true);
      return;
    }
    if (!isPro) setHintsUsed((u) => u + 1);
    setCases((p) => ({
      ...p,
      [c.id]: { ...st, hintsShown: st.hintsShown + 1 },
    }));
    advance(2, {
      t: fmt(clockMin + 2),
      text: `Hint ${st.hintsShown + 1} revealed — ${c.customer}`,
      kind: "sys",
    });
  };

  const submitDisposition = (c: ShiftCase) => {
    const st = cases[c.id];
    if (!st.actionId) return;
    const act = c.actions.find((a) => a.id === st.actionId)!;
    setCases((p) => ({ ...p, [c.id]: { ...st, done: true, submitted: true } }));
    advance(5, {
      t: fmt(clockMin + 5),
      text: `Disposition submitted for ${c.customer}: ${act.label}`,
      kind: "act",
    });
    setActiveId(null);
  };

  const resetFor = (sim: ShiftSim) => {
    setClockMin(toMin(sim.startClock));
    setCases(Object.fromEntries(sim.cases.map((c) => [c.id, freshCaseState()])));
    setActiveId(null);
    setEnded(false);
    setLog([{ t: fmt(toMin(sim.startClock)), text: `Shift started — ${sim.cases.length} alert(s) expected today.`, kind: "sys" }]);
    setHintsUsed(0);
    setHintPaywall(false);
    setNoteDraft("");
  };

  const switchSim = (i: number) => {
    if (i === simIdx) return;
    setSimIdx(i);
    resetFor(SHIFT_SIMS[i]);
  };

  const endShift = () => setEnded(true);

  /* ---------- debrief ---------- */
  const results = useMemo(() => {
    return sim.cases.map((c, i) => {
      const st = cases[c.id] ?? freshCaseState();
      const completed = st.done;
      const sc = scoreCase(sim, c, st, clockMin);
      return { c, idx: i, st, completed, sc, available: caseAvailable(c, i) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cases, clockMin, ended]);

  const overall = useMemo(() => {
    const doneResults = results.filter((r) => r.completed);
    if (!doneResults.length) return null;
    const avg = doneResults.reduce((a, r) => a + r.sc.score, 0) / doneResults.length;
    const grade =
      avg >= 85 ? "A" : avg >= 70 ? "B" : avg >= 55 ? "C" : avg >= 40 ? "D" : "F";
    return { avg: Math.round(avg), grade, done: doneResults.length, total: sim.cases.length };
  }, [results, sim.cases.length]);

  const active = activeId ? sim.cases.find((c) => c.id === activeId) : null;
  const activeState = activeId ? cases[activeId] : null;

  /* ================= debrief screen ================= */
  if (ended) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          End of shift — debrief
        </p>
        <h2 className="mt-2 text-3xl font-bold text-ink">
          {overall ? `Shift grade: ${overall.grade} (${overall.avg}/100)` : "Shift ended"}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {overall
            ? `${overall.done} of ${overall.total} alerts dispositioned before clock-out.`
            : "No alerts were dispositioned — the queue stays open."}
        </p>

        <div className="mt-8 space-y-5">
          {results.map(({ c, completed, sc }) => (
            <div
              key={c.id}
              className={`rounded-xl border p-5 ${
                completed ? "border-line bg-surface/50" : "border-line/60 bg-surface/30 opacity-70"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-ink">
                  {c.customer} <span className="font-mono text-xs font-normal text-faint">{c.alert.id}</span>
                </h3>
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className={sc.sla ? "text-emerald-300" : "text-amber-300"}>
                    {sc.sla ? "SLA met" : completed ? "SLA breached" : "not dispositioned"}
                  </span>
                  <span className="text-lg font-bold text-ink">{sc.score}</span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-muted sm:grid-cols-4">
                <span>Transactions F1: <b className="text-ink">{Math.round(sc.txnF1 * 100)}%</b></span>
                <span>Parties: <b className="text-ink">{Math.round(sc.partyAcc * 100)}%</b></span>
                <span>Disposition: <b className="text-ink">{Math.round(sc.disp * 100)}%</b></span>
                <span>Proof: <b className="text-ink">{Math.round(sc.proof * 100)}%</b></span>
              </div>
              {sc.missed.length > 0 && (
                <ul className="mt-3 space-y-1">
                  {sc.missed.map((m, i) => (
                    <li key={i} className="text-xs text-amber-200/90">• {m}</li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-sm font-semibold text-emerald-300">{c.debrief.headline}</p>
              <ul className="mt-2 space-y-1">
                {c.debrief.findings.map((f, i) => (
                  <li key={i} className="text-xs leading-5 text-muted">— {f}</li>
                ))}
              </ul>
              {/* answer key */}
              <details className="mt-3 rounded-lg border border-line/60 bg-surface/40 p-3 text-xs">
                <summary className="cursor-pointer font-semibold text-muted">Answer key — what the desk should have caught</summary>
                <ul className="mt-2 space-y-1">
                  {c.proofHints.map((h, i) => (
                    <li key={i} className="text-muted">• {h}</li>
                  ))}
                </ul>
              </details>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            const next = (simIdx + 1) % SHIFT_SIMS.length;
            setSimIdx(next);
            resetFor(SHIFT_SIMS[next]);
          }}
          className="mt-8 rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"
        >
          {SHIFT_SIMS.length > 1
            ? `Work ${SHIFT_SIMS[(simIdx + 1) % SHIFT_SIMS.length].title} →`
            : "Work another shift →"}
        </button>
      </div>
    );
  }

  /* ================= live shift ================= */
  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-10 pt-8">
      {/* shift header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Analyst shift simulation
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">{sim.title}</h1>
          <p className="mt-0.5 text-xs text-muted">{sim.blurb}</p>
          {SHIFT_SIMS.length > 1 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SHIFT_SIMS.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => switchSim(i)}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide transition-colors ${
                    i === simIdx
                      ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300"
                      : "border-line text-faint hover:text-muted"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-mono text-2xl font-bold tabular-nums text-ink">{fmt(clockMin)}</p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-faint">
              {sim.shift} · {shiftPct}% through
            </p>
          </div>
          <button
            onClick={endShift}
            className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-muted transition-colors hover:border-amber-400/50 hover:text-amber-300"
          >
            End shift → debrief
          </button>
        </div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
          style={{ width: `${shiftPct}%` }}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)_280px]">
        {/* alert queue */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Alert queue
          </p>
          {sim.cases.map((c, i) => {
            const avail = caseAvailable(c, i);
            const st = cases[c.id];
            const dueMin = toMin(c.alert.due);
            const breached = !st.done && clockMin > dueMin;
            const minsLeft = Math.max(0, dueMin - clockMin);
            return (
              <button
                key={c.id}
                disabled={!avail}
                onClick={() => openCase(c)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  st.done
                    ? "border-emerald-400/40 bg-emerald-400/5"
                    : avail
                      ? activeId === c.id
                        ? "border-emerald-400/60 bg-emerald-400/10"
                        : "border-amber-400/40 bg-amber-400/5 hover:border-amber-400/70"
                      : "border-line/50 bg-surface/30 opacity-60"
                } ${!avail ? "cursor-not-allowed" : "cursor-pointer"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-faint">{c.alert.id}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                      st.done
                        ? "bg-emerald-400/15 text-emerald-300"
                        : breached
                          ? "bg-red-400/15 text-red-300"
                          : "bg-amber-400/15 text-amber-300"
                    }`}
                  >
                    {st.done ? "Dispositioned" : breached ? "SLA breached" : `Due ${c.alert.due}`}
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-ink">{c.customer}</h3>
                <p className="mt-0.5 font-mono text-[10px] text-muted">{c.alert.rule}</p>
                <p className="mt-1 text-[11px] leading-4 text-muted line-clamp-2">{c.alert.summary}</p>
                <p className="mt-2 font-mono text-[10px] text-faint">
                  {avail ? `fired ${c.alert.fired} · ${st.done ? "done" : `${Math.floor(minsLeft / 60)}h${String(minsLeft % 60).padStart(2, "0")}m left`}` : "expected ~10:30"}
                </p>
              </button>
            );
          })}

          {/* shift log */}
          <div className="rounded-xl border border-line bg-surface/40 p-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Shift log
            </p>
            <ul className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
              {[...log].reverse().map((l, i) => (
                <li key={i} className="text-[11px] leading-4">
                  <span className="font-mono text-faint">{l.t}</span>{" "}
                  <span className={l.kind === "act" ? "text-emerald-300" : l.kind === "sys" ? "text-sky-300" : "text-body"}>
                    {l.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* case workspace */}
        <div className="min-w-0">
          {active && activeState ? (
            <div className="rounded-xl border border-line bg-surface/40">
              {/* case header + tabs */}
              <div className="border-b border-line px-4 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-ink">{active.customer}</h2>
                    <p className="font-mono text-[10px] text-faint">
                      {active.alert.id} · {active.alert.rule} · fired {active.alert.fired} · due {active.alert.due}
                    </p>
                  </div>
                  {activeState.done && (
                    <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-emerald-300">
                      Dispositioned
                    </span>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1">
                    {(["statement", "kyc", "parties", "disposition"] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setCases((p) => ({ ...p, [active.id]: { ...activeState, tab: t } }))}
                        className={`rounded-t-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                          activeState.tab === t
                            ? "bg-surface text-emerald-300"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        {t === "kyc" ? "KYC profile" : t}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => revealHint(active)}
                    disabled={activeState.done || activeState.hintsShown >= active.hints.length}
                    className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400/20 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    💡 Hint{" "}
                    {isPro
                      ? `(${activeState.hintsShown}/${active.hints.length})`
                      : hintsUsed >= FREE_HINTS
                        ? "— Pro"
                        : `(${FREE_HINTS - hintsUsed} free left)`}
                  </button>
                </div>
              </div>

              {/* revealed hints */}
              {activeState.hintsShown > 0 && (
                <div className="space-y-1.5 border-b border-amber-400/20 bg-amber-400/5 px-4 py-2.5">
                  {active.hints.slice(0, activeState.hintsShown).map((h, i) => (
                    <p key={i} className="text-xs leading-5 text-amber-200/90">
                      <span className="mr-1.5 font-mono text-[10px] font-bold text-amber-400">
                        HINT {i + 1}
                      </span>
                      {h}
                    </p>
                  ))}
                </div>
              )}

              {/* hint paywall — free hints exhausted */}
              {hintPaywall && !isPro && (
                <div className="border-b border-line bg-surface/80 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3">
                    <div>
                      <p className="text-sm font-bold text-ink">Hints are a Pro perk</p>
                      <p className="mt-0.5 text-xs text-muted">
                        You&apos;ve used your {FREE_HINTS} free hints this shift. Pro analysts get
                        unlimited hints, every case file and the full debrief keys.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href="/pricing"
                        className="rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-300"
                      >
                        Go Pro →
                      </Link>
                      <button
                        onClick={() => setHintPaywall(false)}
                        className="rounded-lg border border-line px-3 py-1.5 text-xs text-muted hover:text-ink"
                      >
                        Keep working
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="max-h-[560px] overflow-y-auto p-4">
                {activeState.tab === "statement" && (
                  <div>
                    <p className="mb-2 text-xs text-muted">
                      6-month statement · {active.txns.length} transactions ·{" "}
                      <span className="text-amber-300">{Object.values(activeState.txnFlags).filter(Boolean).length} flagged</span>
                    </p>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-line text-[10px] uppercase tracking-wide text-faint">
                          <th className="py-1.5 pr-2">Date</th>
                          <th className="py-1.5 pr-2">Description</th>
                          <th className="py-1.5 pr-2">Counterparty</th>
                          <th className="py-1.5 pr-2">Chan</th>
                          <th className="py-1.5 pr-2 text-right">Amount</th>
                          <th className="py-1.5 text-right">Flag</th>
                        </tr>
                      </thead>
                      <tbody>
                        {active.txns.map((t) => {
                          const flagged = !!activeState.txnFlags[t.id];
                          return (
                            <tr
                              key={t.id}
                              className={`border-b border-line/40 ${flagged ? "bg-red-400/5" : ""}`}
                            >
                              <td className="py-1.5 pr-2 font-mono text-[10px] text-faint">{t.date}</td>
                              <td className="py-1.5 pr-2 text-body">{t.desc}</td>
                              <td className="py-1.5 pr-2 text-muted">{t.counterparty}</td>
                              <td className="py-1.5 pr-2 font-mono text-[10px] text-faint">{t.channel}</td>
                              <td className={`py-1.5 pr-2 text-right font-mono ${t.amount > 0 ? "text-emerald-300" : "text-body"}`}>
                                {t.amount > 0 ? "+" : ""}{t.amount.toLocaleString()}
                              </td>
                              <td className="py-1.5 text-right">
                                <button
                                  onClick={() => toggleTxn(active, t)}
                                  disabled={activeState.done}
                                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                                    flagged
                                      ? "bg-red-400/20 text-red-300"
                                      : "bg-surface-2 text-faint hover:text-amber-300"
                                  }`}
                                >
                                  {flagged ? "⚑ FLAGGED" : "flag"}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeState.tab === "kyc" && (
                  <div>
                    <div className="rounded-lg border border-line bg-surface/60 p-4">
                      {active.kyc.rows.map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4 border-b border-line/40 py-1.5 text-xs last:border-0">
                          <span className="text-faint">{k}</span>
                          <span className="text-right font-medium text-body">{v}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 rounded-lg border border-sky-400/30 bg-sky-400/5 p-3 text-xs leading-5 text-sky-200/90">
                      {active.kyc.notes}
                    </p>
                  </div>
                )}

                {activeState.tab === "parties" && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted">
                      Counterparties extracted from the statement. Link the ones connected to the
                      suspicious activity — linking ≠ every related name is guilty.
                    </p>
                    {active.parties.map((p) => {
                      const mark = activeState.partyMarks[p.id] ?? null;
                      return (
                        <div
                          key={p.id}
                          className={`rounded-lg border p-3 ${
                            mark === "link"
                              ? "border-emerald-400/40 bg-emerald-400/5"
                              : mark === "clear"
                                ? "border-line/60 opacity-70"
                                : "border-line/70"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-sm font-semibold text-ink">{p.name}</span>
                              <span className="ml-2 rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] uppercase text-faint">
                                {p.kind}
                              </span>
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => markParty(active, p, "link")}
                                disabled={activeState.done}
                                className={`rounded px-2.5 py-1 text-[11px] font-bold ${
                                  mark === "link" ? "bg-emerald-400 text-zinc-950" : "border border-line text-muted hover:border-emerald-400/50"
                                }`}
                              >
                                Link to case
                              </button>
                              <button
                                onClick={() => markParty(active, p, "clear")}
                                disabled={activeState.done}
                                className={`rounded px-2.5 py-1 text-[11px] font-bold ${
                                  mark === "clear" ? "bg-surface-2 text-faint" : "border border-line text-muted hover:border-red-400/40"
                                }`}
                              >
                                Not related
                              </button>
                            </div>
                          </div>
                          <p className="mt-1.5 text-xs leading-5 text-muted">{p.detail}</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeState.tab === "disposition" && (
                  <div className="space-y-3">
                    <p className="text-xs text-muted">
                      Choose the desk action. This closes the case — pick what a real analyst
                      would actually do, not what sounds safest.
                    </p>
                    {active.actions.map((a) => {
                      const selA = activeState.actionId === a.id;
                      return (
                        <button
                          key={a.id}
                          onClick={() =>
                            setCases((p) => ({
                              ...p,
                              [active.id]: { ...activeState, actionId: a.id },
                            }))
                          }
                          disabled={activeState.done}
                          className={`w-full rounded-lg border p-3.5 text-left transition-colors ${
                            selA
                              ? "border-emerald-400/60 bg-emerald-400/10"
                              : "border-line/70 hover:border-emerald-400/40"
                          } ${activeState.done ? "opacity-60" : ""}`}
                        >
                          <p className="text-sm font-bold text-ink">{a.label}</p>
                          <p className="mt-1 text-xs leading-5 text-muted">{a.desc}</p>
                        </button>
                      );
                    })}
                    {!activeState.done && (
                      <button
                        onClick={() => submitDisposition(active)}
                        disabled={!activeState.actionId}
                        className="w-full rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Submit disposition →
                      </button>
                    )}
                    {activeState.done && (
                      <div className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 p-3 text-xs text-emerald-200">
                        Case closed. Your score breakdown is on the debrief —{" "}
                        <button onClick={endShift} className="font-bold underline">
                          end shift
                        </button>{" "}
                        or pick up the next alert.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[400px] items-center justify-center rounded-xl border border-dashed border-line bg-surface/30 p-8 text-center">
              <div>
                <p className="text-3xl">🔔</p>
                <p className="mt-3 text-sm font-semibold text-ink">Your queue is on the left</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Alerts arrive through the shift. Open one, pull the 6-month statement, tag the
                  suspicious activity, link the parties and disposition before the SLA.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* evidence rail */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Case file — evidence
          </p>
          {active && activeState ? (
            <div className="rounded-xl border border-line bg-surface/40 p-3">
              <ul className="max-h-72 space-y-2 overflow-y-auto">
                {activeState.notes.length === 0 && log.filter((l) => l.kind !== "sys").length === 0 && (
                  <li className="text-xs text-faint">Nothing attached yet — flag transactions and link parties to build the file.</li>
                )}
                {activeState.notes.map((n, i) => (
                  <li key={i} className="rounded-lg border border-sky-400/30 bg-sky-400/5 px-2.5 py-1.5 text-[11px] leading-4 text-sky-200">
                    📝 {n}
                  </li>
                ))}
                {/* per-case activity summarized from log is complex; show flags/links counts */}
                <li className="px-1 pt-1 font-mono text-[10px] text-faint">
                  {Object.values(activeState.txnFlags).filter(Boolean).length} txn flagged ·{" "}
                  {Object.values(activeState.partyMarks).filter((m) => m === "link").length} parties linked
                </li>
              </ul>
              {!activeState.done && (
                <div className="mt-3 border-t border-line/60 pt-3">
                  <textarea
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add proof / observation…"
                    rows={2}
                    className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-body outline-none focus:border-emerald-400/50"
                  />
                  <button
                    onClick={() => addNote(active)}
                    className="mt-1.5 w-full rounded-lg border border-line px-3 py-1.5 text-[11px] font-semibold text-muted hover:border-emerald-400/40 hover:text-emerald-300"
                  >
                    Attach to file
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-surface/30 p-4 text-xs leading-5 text-faint">
              Open a case to start building its evidence file — flags, party links and notes all
              count toward the proof score.
            </div>
          )}

          <div className="rounded-xl border border-line bg-surface/40 p-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Desk reminders
            </p>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-4 text-muted">
              <li>• Suspicion ≠ proof — the standard is &quot;knowing or suspecting&quot;.</li>
              <li>• Tag the pattern, not just the amounts.</li>
              <li>• Link parties — attribution is what makes the SAR readable.</li>
              <li>• Related ≠ suspicious; documented income is not a flag.</li>
              <li>• SLA is real — the layer doesn&apos;t wait for perfect files.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
