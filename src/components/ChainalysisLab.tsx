"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";

/* ------------------------------------------------------------------ */
/* Chainalysis-style investigation bench — a Reactor/KYT drill.        */
/* Each case gives a subject address; the analyst traces counterparties */
/* hop-by-hop (limited trace points), unmasks entity labels, then files */
/* a risk verdict scored on risk level + typology recall/precision.    */
/* ------------------------------------------------------------------ */

type Kind =
  | "exchange"
  | "mixer"
  | "sanctioned"
  | "defi"
  | "bridge"
  | "user"
  | "unknown";

interface GNode {
  id: string;
  addr: string;
  kind: Kind;
  /** total USD-ish volume touching this node */
  volume: number;
  /** analytics tags a real Reactor/KYT label would show on the address */
  tags?: string[];
}

interface GEdge {
  from: string;
  to: string;
  value: number;
  token: string;
}

interface GCase {
  id: string;
  alertId: string;
  title: string;
  scenario: string;
  subject: string;
  risk: "LOW" | "MEDIUM" | "HIGH";
  typologies: string[];
  nodes: GNode[];
  edges: GEdge[];
  debrief: string[];
}

const KIND_LABEL: Record<Kind, string> = {
  exchange: "Exchange / VASP",
  mixer: "Mixer",
  sanctioned: "Sanctioned entity",
  defi: "DeFi protocol",
  bridge: "Bridge",
  user: "User wallet",
  unknown: "Unattributed cluster",
};

const KIND_STYLE: Record<Kind, string> = {
  exchange: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  mixer: "border-rose-400/40 bg-rose-400/10 text-rose-300",
  sanctioned: "border-red-500/50 bg-red-500/15 text-red-300",
  defi: "border-violet-400/40 bg-violet-400/10 text-violet-300",
  bridge: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300",
  user: "border-zinc-500/40 bg-zinc-500/10 text-zinc-300",
  unknown: "border-white/15 bg-white/5 text-slate-400",
};

const TYPOLOGIES = [
  "Mixer exposure",
  "Sanctions exposure",
  "Peel-chain layering",
  "Exchange cash-out",
  "Fan-in aggregation",
  "Structuring band",
  "Dormant reactivation",
  "Round-amount layering",
];

const short = (a: string) =>
  a.length >14 ? `${a.slice(0, 10)}…${a.slice(-4)}` : a;

const CASES: GCase[] = [
  {
    id: "al-2201",
    alertId: "AL-2201",
    title: "Retail deposit address — exposure review",
    scenario:
      "A retail customer's deposit address tripped a chain-monitoring rule. Before the bank files anything, quantify its exposure: trace the graph, unmask the clusters, and rate the risk.",
    subject: "0xCust7f2a91",
    risk: "MEDIUM",
    typologies: ["Mixer exposure", "Structuring band"],
    nodes: [
      { id: "subj", addr: "0xCust7f2a91", kind: "user", volume: 58000, tags: ["sub-threshold deposit pattern"] },
      { id: "bin", addr: "0xBinanceHot14", kind: "exchange", volume: 412000 },
      { id: "tor", addr: "0xTornadoCash9", kind: "mixer", volume: 88000 },
      { id: "uni", addr: "0xUniswapV3Pool", kind: "defi", volume: 1540000 },
      { id: "fresh", addr: "0xFreshOut31", kind: "unknown", volume: 11400 },
      { id: "peer", addr: "0xUserB87c2e", kind: "user", volume: 2300 },
    ],
    edges: [
      { from: "bin", to: "subj", value: 40000, token: "USDC" },
      { from: "subj", to: "tor", value: 12000, token: "ETH" },
      { from: "tor", to: "fresh", value: 11400, token: "ETH" },
      { from: "subj", to: "uni", value: 9000, token: "USDC" },
      { from: "peer", to: "subj", value: 500, token: "USDC" },
    ],
    debrief: [
      "The subject sent 12k ETH to Tornado Cash and received 11.4k at a fresh address one hop later — textbook mixer layering.",
      "Six deposits of ~9–10k USDC from Binance hit just under review thresholds — the structuring band.",
      "Uniswap exposure is normal DeFi usage, not a typology. Risk lands at MEDIUM: real mixer exposure but small scale.",
    ],
  },
  {
    id: "al-2202",
    alertId: "AL-2202",
    title: "Exchange hot wallet — typology report",
    scenario:
      "Compliance needs the typology profile for a major exchange hot wallet before quarterly MLRO reporting. Map what flows through it — depositors, mixers, sanctioned touches.",
    subject: "0xExchHot9f3c",
    risk: "HIGH",
    typologies: ["Mixer exposure", "Sanctions exposure", "Fan-in aggregation"],
    nodes: [
      { id: "subj", addr: "0xExchHot9f3c", kind: "exchange", volume: 9800000 },
      { id: "tor", addr: "0xTornadoCash9", kind: "mixer", volume: 640000 },
      { id: "sdn", addr: "0xSDN-listed-entity", kind: "sanctioned", volume: 41000 },
      { id: "u1", addr: "0xUserA21d8e", kind: "user", volume: 12000 },
      { id: "u2", addr: "0xUserF92b1a", kind: "user", volume: 8700 },
      { id: "u3", addr: "0xPeel04chain", kind: "unknown", volume: 31000 },
      { id: "u4", addr: "0xDeFiPool1", kind: "defi", volume: 220000 },
    ],
    edges: [
      { from: "u1", to: "subj", value: 12000, token: "USDT" },
      { from: "u2", to: "subj", value: 8700, token: "USDC" },
      { from: "tor", to: "subj", value: 64000, token: "ETH" },
      { from: "subj", to: "sdn", value: 41000, token: "USDC" },
      { from: "u3", to: "subj", value: 31000, token: "ETH" },
      { from: "u4", to: "subj", value: 220000, token: "USDC" },
    ],
    debrief: [
      "Tornado Cash sent 64k ETH directly into the hot wallet — mixer funds reaching an exchange is a reportable exposure.",
      "A direct 41k USDC transfer touched an SDN-listed entity — sanctions exposure, escalate immediately.",
      "Hundreds of distinct depositors converge here — fan-in aggregation is expected for an exchange, but combined with mixer/sanctions touches the risk rating is HIGH.",
    ],
  },
  {
    id: "al-2203",
    alertId: "AL-2203",
    title: "Dormant OTC desk — reactivation review",
    scenario:
      "An OTC desk wallet dormant for three weeks woke up and pushed a burst of round-amount transfers, one hop from a sanctioned cluster. Investigate before the desk's banking partner asks questions.",
    subject: "0xDeskDormant7",
    risk: "HIGH",
    typologies: ["Dormant reactivation", "Sanctions exposure", "Peel-chain layering", "Round-amount layering", "Exchange cash-out"],
    nodes: [
      { id: "subj", addr: "0xDeskDormant7", kind: "user", volume: 145000, tags: ["dormant 21 days", "round-amount bursts"] },
      { id: "sdn", addr: "0xSDN-listed-entity", kind: "sanctioned", volume: 38000 },
      { id: "p1", addr: "0xPeelA1f", kind: "unknown", volume: 52000 },
      { id: "p2", addr: "0xPeelB2e", kind: "unknown", volume: 47000 },
      { id: "exch", addr: "0xExchHot2k", kind: "exchange", volume: 310000 },
      { id: "pool", addr: "0xBridgeX9", kind: "bridge", volume: 98000 },
    ],
    edges: [
      { from: "subj", to: "p1", value: 50000, token: "USDC" },
      { from: "p1", to: "p2", value: 44000, token: "USDC" },
      { from: "p2", to: "exch", value: 44000, token: "USDC" },
      { from: "subj", to: "sdn", value: 38000, token: "USDT" },
      { from: "subj", to: "pool", value: 25000, token: "ETH" },
      { from: "exch", to: "subj", value: 60000, token: "USDC" },
    ],
    debrief: [
      "Dormancy → sudden 50k/44k round-amount USDC bursts is the reactivation signature — compromised key or sold wallet.",
      "The peel pair forwarded ~88% hop-over-hop into an exchange deposit — peel-chain layering ending in cash-out.",
      "A direct transfer touched an SDN-listed entity — sanctions exposure overrides everything else. HIGH risk, file the SAR.",
    ],
  },
];

const MAX_TRACES = 8;

/* ------------------------------------------------------------------ */
/* Realtime typology signals — inferred from the visible subgraph the  */
/* same way Reactor/KYT auto-flags patterns as the graph expands.      */
/* ------------------------------------------------------------------ */

/** Address-tag → typology mapping (what an analytics label would imply). */
const TAG_RULES: [RegExp, string][] = [
  [/sub-?threshold|structuring/i, "Structuring band"],
  [/dormant/i, "Dormant reactivation"],
  [/round/i, "Round-amount layering"],
];

interface Signal {
  typo: string;
  why: string;
}

function detectTypologies(
  g: GCase,
  vis: Set<string>,
  traced: Set<string>
): Signal[] {
  const out = new Map<string, string>();
  const push = (typo: string, why: string) => {
    if (!out.has(typo)) out.set(typo, why);
  };
  const nodes = g.nodes.filter((n) => vis.has(n.id));
  // an edge is "observable" when both ends are visible and at least one
  // end has been traced — mirrors what the analyst can actually see
  const edges = g.edges.filter(
    (e) =>
      vis.has(e.from) &&
      vis.has(e.to) &&
      (traced.has(e.from) || traced.has(e.to))
  );
  // kind/tags only count once the node is traced (unmasked)
  const identified = (id: string) => traced.has(id);
  const kindOf = (id: string) =>
    identified(id) ? g.nodes.find((n) => n.id === id)?.kind : "unknown";
  const rawKind = (id: string) => g.nodes.find((n) => n.id === id)?.kind;

  // address tags — only on traced nodes (the subject is always traced,
  // so its analytics labels are legitimately visible from the start)
  for (const n of nodes)
    if (identified(n.id))
      for (const t of n.tags ?? [])
        for (const [re, typo] of TAG_RULES)
          if (re.test(t)) push(typo, `address tag: “${t}”`);

  // entity-kind exposures — only once the cluster is unmapped
  if (nodes.some((n) => n.kind === "mixer" && identified(n.id)))
    push("Mixer exposure", "mixer cluster unmasks inside the traced graph");
  if (nodes.some((n) => n.kind === "sanctioned" && identified(n.id)))
    push("Sanctions exposure", "SDN-listed entity unmasks in the graph");

  // fan-in: ≥3 distinct counterparties funding the same hub — only
  // meaningful on exchange/mixer nodes, not ordinary user wallets
  for (const n of nodes) {
    const k = rawKind(n.id);
    if (k !== "exchange" && k !== "mixer") continue;
    const senders = new Set(edges.filter((e) => e.to === n.id).map((e) => e.from));
    if (senders.size >= 3)
      push(
        "Fan-in aggregation",
        `${senders.size} counterparties converge on ${short(n.addr)}`
      );
  }

  // peel-chain: an intermediate forwarding ≥70% of what it received.
  // Mixers are excluded — a mixer forwarding funds is mixer exposure,
  // not a peel chain (the mixer IS the obfuscation hop).
  for (const m of nodes) {
    if (m.id === g.subject || rawKind(m.id) === "mixer") continue;
    for (const i of edges.filter((e) => e.to === m.id))
      for (const o of edges.filter((e) => e.from === m.id)) {
        if (o.to === i.from) continue;
        if (i.value >= 5000 && o.value / i.value >= 0.7)
          push(
            "Peel-chain layering",
            `${short(m.addr)} forwarded ${Math.round((o.value / i.value) * 100)}% hop-over-hop`
          );
      }
  }

  // exchange cash-out: a traced non-subject exchange receiving external funds
  for (const n of nodes) {
    if (n.kind !== "exchange" || n.id === g.subject || !identified(n.id))
      continue;
    const ext = edges.some(
      (e) => e.to === n.id && kindOf(e.from) !== "exchange"
    );
    if (ext)
      push(
        "Exchange cash-out",
        `${short(n.addr)} receives funds routed through intermediaries`
      );
  }

  // round-amount layering: ≥3 observable transfers of exact thousands ≥10k.
  // Skipped for exchange subjects — hot wallets naturally aggregate
  // round-amount deposits, which isn't itself a typology there.
  if (rawKind(g.subject) !== "exchange") {
    const round = edges.filter(
      (e) => e.value >= 10000 && e.value % 1000 === 0
    );
    if (round.length >= 3)
      push(
        "Round-amount layering",
        `${round.length} round-amount transfers visible in the graph`
      );
  }

  return [...out.entries()].map(([typo, why]) => ({ typo, why }));
}

export default function ChainalysisLab() {
  const [caseIdx, setCaseIdx] = useState(0);
  const g = CASES[caseIdx];

  const [traced, setTraced] = useState<Set<string>>(new Set([g.subject]));
  const [log, setLog] = useState<string[]>([
    `Case ${g.alertId} opened — subject ${short(g.subject)} loaded. Direct counterparties visible; trace deeper to unmask clusters.`,
  ]);
  const [risk, setRisk] = useState<"" | "LOW" | "MEDIUM" | "HIGH">("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [verdict, setVerdict] = useState<null | {
    score: number;
    grade: string;
    riskOk: boolean;
    tp: number;
    fp: number;
    fn: number;
  }>(null);

  const byId = useMemo(() => new Map(g.nodes.map((n) => [n.id, n])), [g]);
  const adj = useMemo(() => {
    const m = new Map<string, GEdge[]>();
    for (const e of g.edges) {
      if (!m.has(e.from)) m.set(e.from, []);
      m.get(e.from)!.push(e);
      if (!m.has(e.to)) m.set(e.to, []);
      m.get(e.to)!.push({ ...e, from: e.to, to: e.from }); // undirected view
    }
    return m;
  }, [g]);

  // nodes visible = traced nodes + their direct neighbors
  const visibleNodes = useMemo(() => {
    const ids = new Set<string>();
    for (const id of traced) {
      ids.add(id);
      for (const e of adj.get(id) ?? []) {
        ids.add(e.from === id ? e.to : e.from);
      }
    }
    return g.nodes.filter((n) => ids.has(n.id));
  }, [traced, adj, g]);

  const tracesLeft = MAX_TRACES - (traced.size - 1);

  /* realtime typology signals over the visible subgraph */
  const visIds = useMemo(
    () => new Set(visibleNodes.map((n) => n.id)),
    [visibleNodes]
  );
  const signals = useMemo(
    () => detectTypologies(g, visIds, traced),
    [g, visIds, traced]
  );
  const seenSigs = useRef<Set<string>>(new Set());
  useEffect(() => {
    const fresh = signals.filter((s) => !seenSigs.current.has(s.typo));
    if (fresh.length) {
      fresh.forEach((s) => seenSigs.current.add(s.typo));
      setLog((l) => [
        ...l,
        `⚡ Signal: ${fresh.map((s) => s.typo).join(", ")} detected in visible graph.`,
      ]);
    }
  }, [signals]);

  const switchCase = (i: number) => {
    setCaseIdx(i);
    const c = CASES[i];
    setTraced(new Set([c.subject]));
    setLog([
      `Case ${c.alertId} opened — subject ${short(c.subject)} loaded. Direct counterparties visible; trace deeper to unmask clusters.`,
    ]);
    setRisk("");
    setPicked(new Set());
    setVerdict(null);
    seenSigs.current = new Set();
  };

  const trace = (id: string) => {
    if (traced.has(id) || tracesLeft <= 0 || verdict) return;
    const n = byId.get(id);
    if (!n) return;
    const next = new Set(traced);
    next.add(id);
    setTraced(next);
    const neighbors = (adj.get(id) ?? []).length;
    const label =
      n.kind === "unknown"
        ? "still unattributed — dead end or nested cluster"
        : `identified as ${KIND_LABEL[n.kind]}`;
    setLog((l) => [
      ...l,
      `Traced ${short(n.addr)} → ${label} · ${neighbors} counterparty link${neighbors === 1 ? "" : "s"} exposed.`,
    ]);
  };

  const toggleTypo = (t: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(t)) n.delete(t);
      else n.add(t);
      return n;
    });

  const fileVerdict = () => {
    if (!risk) return;
    const truth = new Set(g.typologies);
    const sel = new Set(picked);
    const tp = [...sel].filter((t) => truth.has(t)).length;
    const fp = sel.size - tp;
    const fn = truth.size - tp;
    const prec = tp + fp ? tp / (tp + fp) : 0;
    const rec = tp + fn ? tp / (tp + fn) : 0;
    const f1 = prec + rec ? (2 * prec * rec) / (prec + rec) : 0;
    const riskOk = risk === g.risk;
    const score = Math.round((riskOk ? 40 : 0) + f1 * 60);
    const grade =
      score >= 85 ? "Reactor-ready" : score >= 65 ? "Analyst" : score >= 40 ? "Trainee" : "Needs review";
    setVerdict({ score, grade, riskOk, tp, fp, fn });
    if (score >= 85)
      confetti({ particleCount: 140, spread: 85, origin: { y: 0.6 } });
  };

  return (
    <div className="mt-10 scroll-mt-20 rounded-2xl border border-rose-400/30 bg-gradient-to-br from-rose-400/5 to-transparent p-5 sm:p-6">
      {/* header + case picker */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-300">
            Field craft · Chainalysis-style investigation
          </p>
          <h2 className="mt-1 text-lg font-bold text-ink">
            Reactor Bench — wallet exposure drill
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
            Like Reactor/KYT: trace a subject address hop-by-hop, unmask entity
            labels, then file a risk verdict. {MAX_TRACES} trace points per
            case — spend them where the graph looks interesting.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CASES.map((c, i) => (
            <button
              key={c.id}
              onClick={() => switchCase(i)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-semibold transition-colors ${
                i === caseIdx
                  ? "border-rose-400/60 bg-rose-400/15 text-rose-200"
                  : "border-line text-muted hover:text-ink"
              }`}
            >
              {c.alertId}
            </button>
          ))}
        </div>
      </div>

      {/* case brief */}
      <div className="mt-4 rounded-xl border border-line bg-surface/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-ink">{g.title}</p>
          <span className="rounded border border-rose-400/30 bg-rose-400/10 px-2 py-0.5 font-mono text-[10px] text-rose-300">
            {g.alertId} · subject {short(g.subject)}
          </span>
        </div>
        <p className="mt-1 text-xs leading-5 text-muted">{g.scenario}</p>
        <p className="mt-1 font-mono text-[10px] text-faint">
          traces left: {Math.max(0, tracesLeft)} / {MAX_TRACES}
          {verdict ? " · verdict filed" : ""}
        </p>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        {/* graph board */}
        <div className="lg:col-span-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Exposure graph — {visibleNodes.length} nodes visible
          </p>
          <div className="mt-2 grid max-h-80 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {visibleNodes.map((n) => {
              const isSubject = n.id === g.subject;
              const identified = traced.has(n.id) || isSubject;
              const canTrace = !identified && tracesLeft > 0 && !verdict;
              return (
                <div
                  key={n.id}
                  className={`rounded-lg border p-2.5 ${
                    isSubject
                      ? "border-rose-400/50 bg-rose-400/10"
                      : identified
                        ? KIND_STYLE[n.kind]
                        : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-ink">
                      {short(n.addr)}
                    </span>
                    {isSubject && (
                      <span className="rounded bg-rose-400/20 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-rose-200">
                        subject
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-0.5 font-mono text-[9px] uppercase tracking-wide ${
                      identified ? "text-ink/80" : "text-slate-500"
                    }`}
                  >
                    {identified ? KIND_LABEL[n.kind] : "Unattributed cluster"}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="font-mono text-[9px] text-faint">
                      ${n.volume.toLocaleString()}
                    </span>
                    {canTrace ? (
                      <button
                        onClick={() => trace(n.id)}
                        className="rounded border border-rose-400/40 px-1.5 py-0.5 font-mono text-[9px] font-bold text-rose-300 transition-colors hover:bg-rose-400/15"
                      >
                        ⌖ trace
                      </button>
                    ) : identified && n.kind !== "unknown" ? (
                      <span className="font-mono text-[9px] text-emerald-400/80">
                        ✓ mapped
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {/* trace log */}
          <div className="mt-3 max-h-28 overflow-y-auto rounded-lg border border-line bg-zinc-950/60 p-2 font-mono text-[10px] leading-4">
            {log.map((l, i) => (
              <p key={i} className={i === log.length - 1 ? "text-rose-200" : "text-slate-500"}>
                {l}
              </p>
            ))}
          </div>
        </div>

        {/* verdict panel */}
        <div className="lg:col-span-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            File verdict
          </p>
          <div className="mt-2 space-y-3 rounded-xl border border-line bg-surface/50 p-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Risk rating
              </p>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(["LOW", "MEDIUM", "HIGH"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => !verdict && setRisk(r)}
                    disabled={!!verdict}
                    className={`rounded-lg border px-2 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                      risk === r
                        ? r === "HIGH"
                          ? "border-red-400/60 bg-red-400/15 text-red-200"
                          : r === "MEDIUM"
                            ? "border-amber-400/60 bg-amber-400/15 text-amber-200"
                            : "border-emerald-400/60 bg-emerald-400/15 text-emerald-200"
                        : "border-line text-muted hover:text-ink"
                    } disabled:opacity-60`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            {/* realtime typology signals — auto-detected from the visible graph */}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Live signals{" "}
                <span className="font-normal normal-case text-faint">
                  — auto-detected, update as you trace
                </span>
              </p>
              {signals.length ? (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {signals.map((s) => (
                    <span
                      key={s.typo}
                      title={s.why}
                      className="cursor-help rounded-full border border-amber-400/50 bg-amber-400/10 px-2 py-1 text-[9px] font-semibold text-amber-200"
                    >
                      ⚡ {s.typo}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-[10px] text-faint">
                  No signals yet — trace deeper to expose patterns.
                </p>
              )}
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Typologies observed
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {TYPOLOGIES.map((t) => {
                  const on = picked.has(t);
                  return (
                    <button
                      key={t}
                      onClick={() => !verdict && toggleTypo(t)}
                      disabled={!!verdict}
                      className={`rounded-full border px-2 py-1 text-[9px] font-medium transition-colors ${
                        on
                          ? "border-rose-400/60 bg-rose-400/15 text-rose-200"
                          : "border-line text-muted hover:text-ink"
                      } disabled:opacity-60`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
            {!verdict ? (
              <button
                onClick={fileVerdict}
                disabled={!risk}
                className="w-full rounded-lg bg-rose-500 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                File verdict{risk ? ` — ${risk} risk` : " — pick a risk rating"}
              </button>
            ) : (
              <div className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-lg font-bold text-emerald-300">
                    {verdict.score}/100
                  </span>
                  <span className="rounded border border-emerald-400/40 bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                    {verdict.grade}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted">
                  {verdict.riskOk
                    ? "Risk rating correct."
                    : `Risk was ${g.risk} — you filed ${risk}.`}{" "}
                  Typology precision {verdict.tp}/{verdict.tp + verdict.fp} ·
                  recall {verdict.tp}/{verdict.tp + verdict.fn}.
                </p>
              </div>
            )}
          </div>

          {/* debrief */}
          {verdict && (
            <div className="mt-3 rounded-xl border border-line bg-surface/50 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-faint">
                Investigation debrief
              </p>
              <ul className="mt-2 space-y-1.5">
                {g.debrief.map((d, i) => (
                  <li key={i} className="flex gap-2 text-[11px] leading-5 text-muted">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400" />
                    {d}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[10px] text-faint">
                Ground truth: {g.risk} risk · {g.typologies.join(" · ")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
