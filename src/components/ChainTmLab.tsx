"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  generateChain,
  PEEL_ADDRS,
  MIXER_ADDR,
  DORMANT_WHALE,
  type ChainTxn,
} from "@/lib/chain-data";

/* ------------------------------------------------------------------ */
/* Blockchain TM Analyst shift — a simulated live on-chain feed.      */
/* The analyst watches transactions stream in block order and flags  */
/* suspicious ones; scored on precision/recall vs planted typologies. */
/* ------------------------------------------------------------------ */

const SUSPICIOUS = new Set([...PEEL_ADDRS, MIXER_ADDR, DORMANT_WHALE]);
const isSuspicious = (t: ChainTxn) =>
  SUSPICIOUS.has(t.from_address) || SUSPICIOUS.has(t.to_address);

const short = (a: string) => (a.length > 12 ? `${a.slice(0, 8)}…${a.slice(-3)}` : a);

const TOKEN_STYLE: Record<string, string> = {
  ETH: "text-sky-300 border-sky-400/30 bg-sky-400/10",
  USDC: "text-emerald-300 border-emerald-400/30 bg-emerald-400/10",
  USDT: "text-amber-300 border-amber-400/30 bg-amber-400/10",
};

const CHAIN_STYLE: Record<string, string> = {
  ethereum: "text-zinc-300",
  polygon: "text-violet-300",
  arbitrum: "text-cyan-300",
};

export default function ChainTmLab() {
  const txns = useMemo(() => generateChain(7), []);
  const [visible, setVisible] = useState(0);
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [auto, setAuto] = useState(false);
  const [scored, setScored] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);

  // auto-play the feed while enabled
  useEffect(() => {
    if (!auto || scored) return;
    const t = setInterval(() => {
      setVisible((v) => {
        if (v >= txns.length) {
          setAuto(false);
          return v;
        }
        return v + 1;
      });
    }, 900);
    return () => clearInterval(t);
  }, [auto, scored, txns.length]);

  // keep feed scrolled to newest
  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight });
  }, [visible]);

  const shown = txns.slice(0, visible);
  const allShown = visible >= txns.length;

  const toggleFlag = (i: number) => {
    if (scored) return;
    setFlags((f) => {
      const n = new Set(f);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };

  const score = () => {
    setScored(true);
    setAuto(false);
  };

  const reset = () => {
    setVisible(0);
    setFlags(new Set());
    setScored(false);
    setAuto(false);
  };

  /* ---- scoring vs ground truth (only over shown txs) ---- */
  const truth = shown.map((t, i) => ({ t, i, bad: isSuspicious(t) }));
  const tp = truth.filter((x) => x.bad && flags.has(x.i)).length;
  const fp = truth.filter((x) => !x.bad && flags.has(x.i)).length;
  const fn = truth.filter((x) => x.bad && !flags.has(x.i)).length;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const grade =
    f1 >= 0.8 ? "Senior Analyst" : f1 >= 0.6 ? "Analyst" : f1 >= 0.4 ? "Trainee" : "Needs review";

  const peelCaught = truth.filter(
    (x) => x.bad && flags.has(x.i) && PEEL_ADDRS.includes(x.t.from_address)
  ).length;
  const mixerCaught = truth.filter(
    (x) => x.bad && flags.has(x.i) && (x.t.from_address === MIXER_ADDR || x.t.to_address === MIXER_ADDR)
  ).length;
  const dormantCaught = truth.filter(
    (x) => x.bad && flags.has(x.i) && (x.t.from_address === DORMANT_WHALE || x.t.to_address === DORMANT_WHALE)
  ).length;

  return (
    <div
      id="tm-shift"
      className="mt-10 scroll-mt-20 rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-400/5 to-transparent p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-cyan-300">
            Field craft · Blockchain TM shift
          </p>
          <h2 className="mt-1 text-lg font-bold text-ink">
            On-Chain Transaction Monitoring — live feed drill
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
            {txns.length} synthetic transactions stream in block order across
            ethereum/polygon/arbitrum — the same shape as a Dune table. Watch the
            feed, click any transaction to flag it suspicious, then end your
            shift and get scored like a real TM analyst: precision, recall and
            typology coverage.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setAuto((a) => !a)}
            disabled={allShown || scored}
            className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 disabled:opacity-40"
          >
            {auto ? "⏸ Pause feed" : "▶ Play feed"}
          </button>
          <button
            onClick={() => setVisible((v) => Math.min(txns.length, v + 10))}
            disabled={allShown || scored}
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink disabled:opacity-40"
          >
            +10 blocks
          </button>
          <button
            onClick={score}
            disabled={!allShown || scored}
            className="rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-cyan-300 disabled:opacity-40"
          >
            End shift — score me
          </button>
          {scored && (
            <button
              onClick={reset}
              className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
            >
              ↺ New shift
            </button>
          )}
        </div>
      </div>

      {/* feed */}
      <div
        ref={feedRef}
        className="mt-4 h-72 overflow-y-auto rounded-xl border border-line bg-zinc-950/60 font-mono text-[11px]"
      >
        {shown.length === 0 && (
          <p className="p-4 text-faint">
            Feed idle — press ▶ Play feed or +10 blocks to start watching blocks
            arrive. Click a row to 🚩 flag it suspicious.
          </p>
        )}
        {shown.map((t, i) => {
          const flagged = flags.has(i);
          const reveal = scored && isSuspicious(t);
          return (
            <button
              key={t.tx_hash}
              onClick={() => toggleFlag(i)}
              className={`flex w-full items-center gap-2 border-b border-line/40 px-3 py-1.5 text-left transition-colors ${
                flagged
                  ? "bg-red-400/10"
                  : reveal
                    ? "bg-emerald-400/10"
                    : "hover:bg-surface-2/50"
              }`}
            >
              <span className="w-4 shrink-0 text-center">
                {flagged ? "🚩" : reveal ? "🎯" : ""}
              </span>
              <span className="w-24 shrink-0 text-faint">{t.block_time.slice(5, 16)}</span>
              <span className="w-20 shrink-0 text-faint">#{t.block_number}</span>
              <span className="min-w-0 flex-1 truncate">
                <span className={SUSPICIOUS.has(t.from_address) && scored ? "text-red-300" : "text-body"}>
                  {short(t.from_address)}
                </span>
                <span className="text-faint"> → </span>
                <span className={SUSPICIOUS.has(t.to_address) && scored ? "text-red-300" : "text-body"}>
                  {short(t.to_address)}
                </span>
              </span>
              <span className="shrink-0 text-body">
                {t.value} {t.token}
              </span>
              <span className={`shrink-0 rounded border px-1 text-[9px] ${TOKEN_STYLE[t.token] ?? ""}`}>
                {t.token}
              </span>
              <span className={`hidden shrink-0 text-[10px] sm:inline ${CHAIN_STYLE[t.chain] ?? ""}`}>
                {t.chain}
              </span>
            </button>
          );
        })}
        {allShown && !scored && (
          <p className="p-3 text-center text-[11px] text-amber-300">
            End of stream — {flags.size} flagged. Hit “End shift — score me”.
          </p>
        )}
      </div>

      {/* scorecard */}
      {scored && (
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface/60 p-4 text-center">
            <div className="font-mono text-2xl font-bold text-cyan-300">{grade}</div>
            <div className="mt-1 text-[11px] text-muted">Analyst grade</div>
          </div>
          <div className="rounded-xl border border-line bg-surface/60 p-4 text-center">
            <div className="font-mono text-2xl font-bold text-ink">
              {Math.round(precision * 100)}%
            </div>
            <div className="mt-1 text-[11px] text-muted">Precision — flags that were real</div>
          </div>
          <div className="rounded-xl border border-line bg-surface/60 p-4 text-center">
            <div className="font-mono text-2xl font-bold text-ink">
              {Math.round(recall * 100)}%
            </div>
            <div className="mt-1 text-[11px] text-muted">Recall — suspicious txs caught</div>
          </div>
          <div className="rounded-xl border border-line bg-surface/60 p-4 text-center">
            <div className="font-mono text-2xl font-bold text-ink">
              {tp}/{tp + fn}
            </div>
            <div className="mt-1 text-[11px] text-muted">Suspicious txs caught</div>
          </div>
        </div>
      )}

      {scored && (
        <div className="mt-4 rounded-xl border border-line bg-surface/50 p-4 text-xs leading-5 text-muted">
          <p className="font-semibold text-ink">Shift debrief — what the feed hid:</p>
          <ul className="mt-2 space-y-1.5">
            <li>
              <span className="text-red-300">Peeling chain</span> — you caught{" "}
              {peelCaught} hops. Whale → Peel01…Peel08 forwards ~88% each hop to an
              exchange hot wallet: classic layering. SQL catch:{" "}
              <code className="text-cyan-300">self-join on from_address = prev to_address</code>.
            </li>
            <li>
              <span className="text-red-300">Mixer exposure</span> — {mixerCaught}/8
              flagged. Multiple depositors → Tornado01 → fresh withdrawal addresses
              is the mixer signature; cluster the depositor set, not single txs.
            </li>
            <li>
              <span className="text-red-300">Dormant whale</span> — {dormantCaught}/6
              flagged. ~20 days silent then a USDC burst to fresh addresses —
              detect with <code className="text-cyan-300">LAG(block_time)</code> gaps
              plus first-seen-counterparty joins.
            </li>
            {fp > 0 && (
              <li className="text-amber-300">
                {fp} false positive{fp > 1 ? "s" : ""} — ordinary user-to-user
                transfers got flagged. Real TM work tunes for typology structure,
                not just large round amounts.
              </li>
            )}
            {fn > 0 && (
              <li className="text-red-300">
                {fn} suspicious transaction{fn > 1 ? "s" : ""} missed — review the
                red-highlighted rows above and note which pattern slipped.
              </li>
            )}
          </ul>
          <p className="mt-3 text-[11px] text-faint">
            Same patterns, real scale: run these queries on Dune (ethereum.transactions
            is billions of rows — always filter block_time first), then write the
            detection rule in the SQL playground above.
          </p>
        </div>
      )}
    </div>
  );
}
