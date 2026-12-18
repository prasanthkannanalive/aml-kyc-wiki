"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TRACE_SCENARIOS as TRACE_SCENARIOS_SRC, type TraceScenario, type TraceHop } from "@/lib/trace-sim";
import { PreviewTeaser } from "@/components/PreviewTeaser";

/* ------------------------------------------------------------------ */
/*  Crypto trace lab — "Follow the money" tap-through investigator.    */
/*  100 generated scenarios across BTC / ETH / USDT / LTC / BCH with   */
/*  mixer, chain-hop, peel-chain, P2P and structuring evasions.        */
/* ------------------------------------------------------------------ */

const STEPS = [
  "Theft",
  "Value split",
  "TXID anchor",
  "Trail graph",
  "Clustering",
  "Tools",
  "Choke point",
  "Attribution",
  "Evasion",
  "Verdict",
];

const PHASES = [
  { label: "Triage", from: 0, to: 2 },
  { label: "Tracing", from: 3, to: 6 },
  { label: "Attribution & SAR", from: 7, to: 9 },
];

const KIND_STYLE: Record<TraceHop["kind"], { c: string; label: string }> = {
  wallet: { c: "#34d399", label: "Wallet" },
  mixer: { c: "#f87171", label: "Mixer" },
  exchange: { c: "#60a5fa", label: "Exchange" },
  chain: { c: "#fbbf24", label: "Chain-hop" },
  otc: { c: "#c084fc", label: "OTC desk" },
  p2p: { c: "#fb923c", label: "P2P" },
};

const EVASION_LABEL: Record<string, string> = {
  mixer: "Mixer",
  chainhop: "Chain-hop",
  peel: "Peel chain",
  p2p: "P2P / OTC",
  structuring: "Structuring",
};


function pickRandomId(list: { id: string }[]): string {
  return list[Math.floor(Math.random() * list.length)].id;
}

export default function CryptoTraceLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users can open the first case file only.
  const TRACE_SCENARIOS = useMemo(
    () => (preview ? TRACE_SCENARIOS_SRC.slice(0, 1) : TRACE_SCENARIOS_SRC),
    [preview]
  );
  const [scenId, setScenId] = useState(TRACE_SCENARIOS[0].id);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<TraceHop | null>(null);
  const [frozen, setFrozen] = useState(false);
  const [freezeT, setFreezeT] = useState(24 * 60 * 60);
  const [mixerOn, setMixerOn] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>([null, null, null, null]);
  const [quizDone, setQuizDone] = useState(false);
  const [txidInput, setTxidInput] = useState("");
  const [txidOk, setTxidOk] = useState<boolean | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [revealed, setRevealed] = useState(2);
  const [flags, setFlags] = useState<string[]>([]);
  const [filterCrime, setFilterCrime] = useState("all");
  const [filterEvasion, setFilterEvasion] = useState("all");
  const [query, setQuery] = useState("");

  const scen = TRACE_SCENARIOS.find((s) => s.id === scenId)!;

  const crimes = useMemo(
    () => Array.from(new Set(TRACE_SCENARIOS.map((s) => s.crime))),
    [TRACE_SCENARIOS]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRACE_SCENARIOS.filter(
      (s) =>
        (filterCrime === "all" || s.crime === filterCrime) &&
        (filterEvasion === "all" || s.evasion === filterEvasion) &&
        (!q ||
          s.title.toLowerCase().includes(q) ||
          s.crime.toLowerCase().includes(q) ||
          s.chain.toLowerCase().includes(q) ||
          s.hops.some((h) => h.label.toLowerCase().includes(q)))
    );
  }, [filterCrime, filterEvasion, query, TRACE_SCENARIOS]);

  const reset = (id: string) => {
    setScenId(id);
    setStep(0);
    setPicked(null);
    setFrozen(false);
    setFreezeT(24 * 60 * 60);
    setMixerOn(false);
    setQuizAnswers([null, null, null, null]);
    setQuizDone(false);
    setTxidInput("");
    setTxidOk(null);
    setRevealed(2);
    setFlags([]);
    setNotes(localStorage.getItem(`trace-notes-${id}`) ?? "");
    setNotesOpen(false);
  };

  const saveNotes = (v: string) => {
    setNotes(v);
    localStorage.setItem(`trace-notes-${scenId}`, v);
  };

  const quizTotal = scen.quiz.length;
  const quizScore = quizAnswers.filter((a, i) => a === scen.quiz[i].answer).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* ---------- header ---------- */}
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          Interactive lab · Blockchain investigation
        </p>
        <h1 className="mt-1 text-2xl font-bold text-ink">
          Follow The Money — blockchain &amp; crypto investigation desk
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          Police don&apos;t break the cryptography — they follow the public money
          trail until it touches the real world. Open a case file, trace the hops,
          cluster the wallets, and decide the compliance action.
        </p>
      </div>

      {/* ---------- scenario picker ---------- */}
      <div className="mb-5 rounded-2xl border border-line bg-surface/60 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scenarios, chains, hops…"
            className="min-w-40 flex-1 rounded-lg border border-line bg-ink/40 px-3 py-1.5 text-xs text-ink placeholder:text-faint"
          />
          <select
            value={filterCrime}
            onChange={(e) => setFilterCrime(e.target.value)}
            className="rounded-lg border border-line bg-ink/40 px-2 py-1.5 text-xs text-body"
          >
            <option value="all">All crimes</option>
            {crimes.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={filterEvasion}
            onChange={(e) => setFilterEvasion(e.target.value)}
            className="rounded-lg border border-line bg-ink/40 px-2 py-1.5 text-xs text-body"
          >
            <option value="all">All evasions</option>
            {Object.entries(EVASION_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <span className="text-[11px] text-faint">
            {filtered.length} case{filtered.length === 1 ? "" : "s"} on file
            {preview && (
              <>
                {" · "}
                <Link href="/pricing#get-pro" className="text-emerald-400 hover:underline">
                  first case free — {TRACE_SCENARIOS_SRC.length - 1} more in Pro →
                </Link>
              </>
            )}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <select
            value={scenId}
            onChange={(e) => reset(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-line bg-ink/40 px-3 py-2 text-sm text-ink"
          >
            {filtered.map((s) => (
              <option key={s.id} value={s.id}>
                {s.ref} · {s.title}
              </option>
            ))}
          </select>
          <button
            onClick={() => reset(pickRandomId(TRACE_SCENARIOS))}
            className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-body hover:bg-surface"
          >
            🎲 Random
          </button>
        </div>
      </div>

      {preview && (
        <div className="mb-5">
          <PreviewTeaser
            total={TRACE_SCENARIOS_SRC.length}
            unit="cases"
            names={TRACE_SCENARIOS_SRC.slice(1, 4).map((s) => s.title)}
          />
        </div>
      )}

      {/* ---------- scenario summary strip ---------- */}
      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {[
          ["Crime", scen.crime],
          ["Victim", scen.victim],
          ["Amount", `${scen.amount} ${scen.unit}`],
          ["Chain", scen.chain],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line bg-surface/60 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">{k}</p>
            <p className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-ink" title={v}>{v}</p>
          </div>
        ))}
        <div className="rounded-xl border border-line bg-surface/60 px-4 py-3 sm:col-span-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">Case file — initial intel</p>
          <p className="mt-0.5 text-sm font-semibold text-amber-300">
            <span className="mr-2 rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">{scen.ref}</span>
            {step >= 8 && scen.evasion
              ? `Evasion identified: ${EVASION_LABEL[scen.evasion] ?? scen.evasion}`
              : "Evasion technique: undetermined — keep tracing"}
            {" · "}
            <span className="font-normal text-muted">
              {scen.hops.length} hops downstream · cluster size TBD
            </span>
          </p>
        </div>
      </div>

      {/* ---------- phase-grouped progress stepper ---------- */}
      <div className="mb-5 space-y-2">
        {PHASES.map((ph) => (
          <div key={ph.label} className="flex items-center gap-2">
            <span className="w-32 shrink-0 text-[10px] font-bold uppercase tracking-widest text-faint">
              {ph.label}
            </span>
            <div className="flex flex-1 items-center gap-1 overflow-x-auto">
              {STEPS.map((s, i) =>
                i >= ph.from && i <= ph.to ? (
                  <button
                    key={s}
                    onClick={() => setStep(i)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      i === step
                        ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40"
                        : i < step
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "bg-surface/60 text-muted hover:text-body"
                    }`}
                  >
                    {i < step ? "✓" : `${i + 1}.`}
                    {s}
                  </button>
                ) : null
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ---------- step panels ---------- */}
      <div className="rounded-2xl border border-line bg-surface/50 p-5">
        {step === 0 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 1 — The theft</h2>
            <p className="mt-2 text-sm text-muted">
              {scen.crime}. {scen.amount} {scen.unit} moves from the victim&apos;s
              wallet to the thief&apos;s first wallet. On-chain you see
              <em> addresses, not names</em> — V1 and T1 are just strings.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-ink/40 p-4 font-mono text-xs">
              <span className="text-rose-300">{scen.victim}</span>
              <span className="text-faint">→</span>
              <span className="text-emerald-300">Thief wallet T1</span>
              <span className="ml-auto flex items-center gap-2 rounded bg-sky-500/10 px-2 py-1 text-sky-300">
                TXID: {scen.theftTxid.slice(0, 14)}…{scen.theftTxid.slice(-6)}
                <button
                  onClick={() => navigator.clipboard?.writeText(scen.theftTxid)}
                  className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 hover:bg-sky-500/30"
                  title="Copy full TXID"
                >
                  ⧉ copy
                </button>
              </span>
            </div>
            <MiniGraph scen={scen} />
            <p className="mt-3 text-xs text-muted">
              <strong className="text-body">Your anchor:</strong> the TXID is copied —
              paste it into the verification field at Step 3 to anchor the investigation.
            </p>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="text-lg font-bold text-ink">
              Step 2 — {scen.utxo ? "UTXO split" : "Token / contract hop"} on {scen.chain}
            </h2>
            {scen.utxo && scen.split ? (
              <div className="mt-4 space-y-2 rounded-xl border border-line bg-ink/40 p-4 font-mono text-sm">
                <p className="text-faint">INPUT — {scen.amount} BTC (victim wallet)</p>
                <div className="ml-4 space-y-1 border-l-2 border-emerald-500/40 pl-3">
                  <p><span className="text-emerald-300">{scen.split.payment} BTC</span> → next hop (payment)</p>
                  <p><span className="text-amber-300">{scen.split.change} BTC</span> → thief change address</p>
                  <p><span className="text-faint">{scen.split.fee} BTC → miner fee</span></p>
                </div>
                <p className="pt-1 text-xs text-muted">
                  {scen.split.payment} + {scen.split.change} + {scen.split.fee} = {scen.amount} BTC.
                  <strong className="text-amber-300"> Change is the thief&apos;s</strong> — miss it and you lose the trail.
                </p>
              </div>
            ) : scen.utxo ? (
              <p className="mt-3 text-sm text-muted">
                {scen.chain} uses the UTXO model — coins are consumed and recreated
                as outputs. Watch the amounts shrink as fees are skimmed at each hop.
              </p>
            ) : (
              <div className="mt-4 space-y-2 rounded-xl border border-line bg-ink/40 p-4 font-mono text-sm">
                <p className="text-faint">TX — {scen.amount} {scen.unit} ({scen.chain})</p>
                <div className="ml-4 space-y-1 border-l-2 border-emerald-500/40 pl-3">
                  <p><span className="text-emerald-300">→ Thief wallet T1</span> — {+(scen.amount * 0.97).toFixed(4)} {scen.unit}</p>
                  <p><span className="text-faint">gas: {+(scen.amount * 0.005 + 0.0004).toFixed(5)} {scen.unit} → validator</span></p>
                  {scen.unit === "USDT" && (
                    <p><span className="text-violet-300">contract hop</span> — TRC20 transfer, memo field empty</p>
                  )}
                </div>
                <p className="pt-1 text-xs text-muted">
                  Account-based chains have no change output — the full amount lands
                  in T1 minus gas. The trail is <em>flatter but still public</em>:
                  every transfer emits an event log anyone can read.
                </p>
              </div>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {(scen.utxo
                ? ["Inputs = outputs + fee", "Change returns to sender", "Every hop leaves a fee"]
                : ["Account model — no change output", "Every transfer emits a public event log", "Gas fee skimmed per hop"]
              ).map((t) => (
                <div key={t} className="rounded-lg border border-line bg-ink/30 px-3 py-2 text-xs text-body">{t}</div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 3 — The TXID anchor</h2>
            <p className="mt-2 text-sm text-muted">
              Investigators start from <strong className="text-body">one TXID</strong>. From it
              you get inputs, outputs, timestamp and fee — and from each output,
              the next TXIDs. Forward-tracing begins here.
            </p>
            <div className="mt-4 rounded-xl border border-line bg-ink/40 p-4 font-mono text-xs">
              <p className="text-faint">TX {scen.theftTxid}</p>
              <div className="mt-2 grid gap-1 text-body sm:grid-cols-2">
                <p>Inputs: victim wallet(s)</p>
                <p>Outputs: {scen.hops.length} downstream addresses</p>
                <p>Timestamp: {scen.crime.includes("hack") ? "02:14 UTC" : "09:47 UTC"}</p>
                <p>Confirmations: {140 + (scen.id.charCodeAt(6) % 40)} (final)</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-line bg-ink/40 p-4">
              <p className="text-xs font-semibold text-body">Verify your anchor — paste the TXID from the theft report:</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  value={txidInput}
                  onChange={(e) => { setTxidInput(e.target.value); setTxidOk(null); }}
                  placeholder="paste TXID here…"
                  className="min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-3 py-2 font-mono text-xs text-ink placeholder:text-faint"
                  spellCheck={false}
                />
                <button
                  onClick={() => setTxidOk(txidInput.trim().toLowerCase() === scen.theftTxid.toLowerCase())}
                  className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-400"
                >
                  Verify
                </button>
              </div>
              {txidOk === true && (
                <p className="mt-2 text-xs font-semibold text-emerald-300">
                  ✓ Anchor confirmed — this TXID resolves to {scen.hops.length} downstream outputs. Forward-tracing unlocked.
                </p>
              )}
              {txidOk === false && (
                <p className="mt-2 text-xs font-semibold text-rose-300">
                  ✗ No match — check for a truncated or wrong-chain TXID. The theft report hash is the only valid anchor.
                </p>
              )}
            </div>
            <button
              onClick={() => setStep(3)}
              className="mt-4 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-400"
            >
              Trace forward → see the graph
            </button>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 4 — The trail graph</h2>
            <p className="mt-1 text-xs text-muted">
              Trace forward one hop at a time — like a real investigation. Tap a node to inspect it, ⚑ flag anything suspicious.
            </p>
            <TrailGraph
              scen={scen}
              picked={picked}
              onPick={setPicked}
              revealed={revealed}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {revealed < scen.hops.length + 1 ? (
                <button
                  onClick={() => setRevealed((v) => Math.min(v + 1, scen.hops.length + 1))}
                  className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-400"
                >
                  Trace next hop →
                </button>
              ) : (
                <span className="rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300">
                  ✓ Trail fully traced — {scen.hops.length} hops to cash-out
                </span>
              )}
              {flags.length > 0 && (
                <span className="text-xs text-amber-300">
                  ⚑ {flags.length} hop{flags.length > 1 ? "s" : ""} flagged
                </span>
              )}
            </div>
            {picked && (
              <div className="mt-3 rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sky-300">{picked.label}</p>
                    <p className="mt-1 text-xs text-muted">{picked.detail}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wide text-faint">
                      {KIND_STYLE[picked.kind].label}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setFlags((prev) =>
                        prev.includes(picked.id)
                          ? prev.filter((f) => f !== picked.id)
                          : [...prev, picked.id]
                      )
                    }
                    className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                      flags.includes(picked.id)
                        ? "border-amber-400 bg-amber-400/15 text-amber-300"
                        : "border-line text-body hover:border-amber-400/50"
                    }`}
                  >
                    {flags.includes(picked.id) ? "⚑ Flagged" : "⚑ Flag"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 5 — Clustering: many addresses, one owner</h2>
            <p className="mt-2 text-sm text-muted">
              The thief controls ~{scen.clusterSize} addresses that look unrelated.
              Analysts group them with four heuristics — a <em>clue, not proof</em>:
            </p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-xs">
                <thead className="bg-ink/40 text-faint">
                  <tr><th className="px-3 py-2">Heuristic</th><th className="px-3 py-2">What it means</th><th className="px-3 py-2">Watch for</th></tr>
                </thead>
                <tbody className="divide-y divide-line text-body">
                  {[
                    ["Spent together", "Inputs in the same tx = same wallet", "Addr A + B co-spent to pay 5 BTC"],
                    ["Shared change", "Change returns to same owner", "Change from Tx1 & Tx2 → same Addr C"],
                    ["Timing", "Same pattern, same hours", "12 addresses active 2–3 AM daily"],
                    ["Amounts", "Repeated round patterns", "Every tx ≈ 0.99 / 1.99 / 2.99 BTC"],
                  ].map(([h, m, e]) => (
                    <tr key={h}><td className="px-3 py-2 font-semibold text-ink">{h}</td><td className="px-3 py-2">{m}</td><td className="px-3 py-2 text-muted">{e}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ClusterViz size={scen.clusterSize} />
            <p className="mt-2 text-xs text-amber-300">
              ⚠ False positives exist — shared wallets, exchanges and custodial services co-spend for many users.
            </p>
          </div>
        )}

        {step === 5 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 6 — What professionals use</h2>
            <p className="mt-1 text-xs text-muted">
              These are real product interfaces — click a tool to see what an analyst actually sees.
            </p>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {/* Paid tools with interface previews */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wide text-rose-300">Paid (real world)</p>
                {[
                  {
                    name: "Chainalysis Reactor",
                    desc: "Auto-cluster + exchange tagging",
                    mock: "reactor" as const,
                  },
                  {
                    name: "TRM Labs",
                    desc: "Entity attribution, alerts",
                    mock: "trm" as const,
                  },
                  {
                    name: "Elliptic / CipherTrace",
                    desc: "Risk scoring per address",
                    mock: "elliptic" as const,
                  },
                ].map((t) => (
                  <ToolCard key={t.name} name={t.name} desc={t.desc} mock={t.mock} accent="rose" />
                ))}
              </div>
              {/* Open source — same interface previews */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">Free / open-source</p>
                {[
                  { name: "mempool.space", desc: "Live TXID, UTXO, fees, mempool", mock: "mempool" as const },
                  { name: "OXT (oxt.me)", desc: "Free clustering & graph explorer", mock: "oxt" as const },
                  { name: "GraphSense", desc: "Entity clusters & attribution tags", mock: "graphsense" as const },
                  { name: "BlockSci", desc: "Academic-grade chain parsing", mock: "blocksci" as const },
                ].map((t) => (
                  <ToolCard key={t.name} name={t.name} desc={t.desc} mock={t.mock} accent="emerald" />
                ))}
                <p className="px-1 text-xs text-muted">
                  Everything in this lab runs on the same primitives those tools use —
                  you just drive them by hand.
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 6 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 7 — The exchange choke point</h2>
            <p className="mt-2 text-sm text-muted">
              Funds land at <strong className="text-body">{scen.exchange!.name}</strong> — a regulated
              exchange. The on-chain trail ends; the off-chain one begins. Police
              can legally request the account&apos;s KYC and activity records.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-ink/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-sky-300">What police request</p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-body">
                  {scen.exchange!.kyc.split(",").map((k) => <li key={k}>{k.trim()}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-line bg-ink/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">Your move</p>
                {!frozen ? (
                  <button
                    onClick={() => {
                      setFrozen(true);
                      const t = setInterval(() => {
                        setFreezeT((v) => {
                          if (v <= 1) { clearInterval(t); return 0; }
                          return v - 1;
                        });
                      }, 1000);
                    }}
                    className="mt-3 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400"
                  >
                    Send freeze request →
                  </button>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm font-bold text-emerald-300">Freeze requested ✓</p>
                    <p className="mt-1 font-mono text-2xl text-ink">
                      {String(Math.floor(freezeT / 3600)).padStart(2, "0")}:
                      {String(Math.floor((freezeT % 3600) / 60)).padStart(2, "0")}:
                      {String(freezeT % 60).padStart(2, "0")}
                    </p>
                    <p className="text-[11px] text-muted">Exchange has ~24h to act before funds move on.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 7 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 8 — Off-chain attribution</h2>
            <p className="mt-2 text-sm text-muted">
              The blockchain never names anyone. The exchange record does — on-chain
              address + off-chain KYC = a real person.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-sky-300">On-chain</p>
                <p className="mt-2 font-mono text-xs text-body">
                  {scen.hops[scen.hops.length - 1].label}
                </p>
                <p className="mt-1 text-xs text-muted">Deposit address 1A2B…{scen.id.slice(-4)}</p>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">Off-chain (KYC)</p>
                <ul className="mt-2 space-y-1 text-xs text-body">
                  <li>Name + government ID + selfie</li>
                  <li>Login IPs — geolocated</li>
                  <li>Device fingerprint</li>
                  <li>Withdrawal bank: HDFC ****1234</li>
                </ul>
              </div>
            </div>
            <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-center text-sm font-bold text-amber-200">
              On-chain ∩ off-chain = the suspect
            </p>
          </div>
        )}

        {step === 8 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 9 — Limits &amp; evasion</h2>
            <p className="mt-2 text-sm text-muted">
              {scen.evasion
                ? `This scenario used <strong className="text-amber-300">${EVASION_LABEL[scen.evasion]}</strong>. Toggle the mixer view to see what it does to the trail.`
                : "This scenario kept a clean trail — no evasion hop. Follow every output and you'll reach the exchange."}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => setMixerOn((v) => !v)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  mixerOn ? "bg-rose-500 text-white" : "border border-line text-body"
                }`}
              >
                Mixer: {mixerOn ? "ON" : "OFF"}
              </button>
              <span className="text-xs text-muted">
                {mixerOn
                  ? "Trail blurred — pool of mixed coins, random outputs"
                  : "Clear line — every hop attributable"}
              </span>
            </div>
            <EvasionGraph scen={scen} mixerOn={mixerOn} />
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {["Timing analysis", "Amount fingerprinting", "Entry/exit exchange KYC", "IP & device logs", "OTC broker records", "Victim's fast report"].map((t) => (
                <div key={t} className="rounded-lg border border-line bg-ink/30 px-3 py-2 text-xs text-body">{t}</div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">
              <strong className="text-body">Why speed matters:</strong> if the victim reports the TXID
              within hours, the exchange can freeze on deposit. Weeks later, the trail has fragmented.
            </p>
          </div>
        )}

        {step === 9 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 10 — Verdict</h2>
            <blockquote className="mt-3 rounded-xl border-l-4 border-sky-500 bg-sky-500/5 p-4 text-sm italic text-body">
              Bitcoin is pseudonymous, not anonymous. It hides names — not the money trail.
            </blockquote>
            {!quizDone ? (
              <div className="mt-5 space-y-4">
                {scen.quiz.map((qq, qi) => (
                  <div key={qi} className="rounded-xl border border-line bg-ink/40 p-4">
                    <p className="text-sm font-semibold text-ink">{qi + 1}. {qq.q}</p>
                    <div className="mt-2 space-y-1.5">
                      {qq.options.map((op, oi) => (
                        <button
                          key={oi}
                          onClick={() =>
                            setQuizAnswers((prev) => {
                              const next = [...prev];
                              next[qi] = oi;
                              return next;
                            })
                          }
                          className={`block w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            quizAnswers[qi] === oi
                              ? "border-sky-500 bg-sky-500/10 text-sky-200"
                              : "border-line text-body hover:border-faint"
                          }`}
                        >
                          {String.fromCharCode(65 + oi)}. {op}
                        </button>
                      ))}
                    </div>
                    {quizAnswers[qi] !== null && quizAnswers[qi] !== undefined && (
                      <p className={`mt-2 text-xs ${quizAnswers[qi] === qq.answer ? "text-emerald-300" : "text-rose-300"}`}>
                        {quizAnswers[qi] === qq.answer ? "✓ Correct. " : "✗ "}
                        {qq.explain}
                      </p>
                    )}
                  </div>
                ))}
                {quizAnswers.every((a) => a !== null) && (
                  <button
                    onClick={() => setQuizDone(true)}
                    className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-400"
                  >
                    Submit verdict — score {quizScore}/{quizTotal}
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-line bg-ink/40 p-5 text-center">
                <p className="text-3xl font-bold text-ink">{quizScore}/{quizTotal}</p>
                <p className="mt-1 text-sm text-muted">
                  {quizScore === quizTotal
                    ? "Clean trace — case-ready analyst work. File it."
                    : quizScore >= quizTotal - 1
                      ? "Solid. Re-check the decision question — SAR + freeze is usually the move."
                      : "Re-trace: follow every output including change, and decide the compliance action, not just the graph."}
                </p>
                <button
                  onClick={() => reset(scenId)}
                  className="mt-3 rounded-lg border border-line px-4 py-2 text-xs font-semibold text-body hover:bg-surface"
                >
                  ↺ Replay this scenario
                </button>
              </div>
            )}
          </div>
        )}

        {/* ---------- analyst notebook ---------- */}
        <div className="mt-6 rounded-xl border border-violet-500/30 bg-violet-500/5">
          <button
            onClick={() => setNotesOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-left"
          >
            <span className="text-xs font-bold uppercase tracking-wide text-violet-300">
              📓 Analyst notebook — SAR fields auto-fill as you investigate
            </span>
            <span className="text-xs text-violet-300">{notesOpen ? "▴" : "▾"}</span>
          </button>
          {notesOpen && (
            <div className="border-t border-violet-500/20 p-4">
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  ["Anchor TXID", step >= 1 ? scen.theftTxid : "— trace the theft first"],
                  ["Suspect cluster", step >= 4 ? `~${scen.clusterSize} addresses (heuristics applied)` : "— cluster after tracing"],
                  ["Off-ramp / choke point", step >= 6 ? scen.exchange!.name : "— identify the cash-out hop"],
                  ["Typology / evasion", step >= 8 ? (scen.evasion ? EVASION_LABEL[scen.evasion] : "Clean trail — no evasion") : "— determine at the evasion step"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-line bg-ink/40 px-3 py-2">
                    <p className="text-[9px] font-semibold uppercase tracking-wide text-faint">{k}</p>
                    <p className={`mt-0.5 font-mono text-[11px] ${v.startsWith("—") ? "text-faint" : "text-violet-200"}`}>{v}</p>
                  </div>
                ))}
              </div>
              {flags.length > 0 && (
                <div className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-amber-300">⚑ Flagged hops</p>
                  <ul className="mt-1 space-y-0.5">
                    {flags.map((fid) => {
                      const h = scen.hops.find((x) => x.id === fid);
                      return h ? (
                        <li key={fid} className="font-mono text-[10px] text-amber-200">{h.label}</li>
                      ) : null;
                    })}
                  </ul>
                </div>
              )}
              <textarea
                value={notes}
                onChange={(e) => saveNotes(e.target.value)}
                placeholder="Log findings — suspicious hops, party links, timestamps, SAR narrative fragments… (saved per scenario)"
                rows={3}
                className="mt-3 w-full rounded-lg border border-line bg-ink/60 px-3 py-2 text-xs text-ink placeholder:text-faint"
              />
            </div>
          )}
        </div>

        {/* ---------- step nav ---------- */}
        <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-body disabled:opacity-30"
          >
            ← Back
          </button>
          <span className="text-xs text-faint">Step {step + 1} of {STEPS.length}</span>
          <button
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            disabled={step === STEPS.length - 1}
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-30 hover:bg-sky-400"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Trail graph — SVG path victim → thief → hops → exchange.           */
/* ------------------------------------------------------------------ */

function TrailGraph({
  scen,
  picked,
  onPick,
  revealed,
}: {
  scen: TraceScenario;
  picked: TraceHop | null;
  onPick: (h: TraceHop | null) => void;
  revealed: number;
}) {
  const allNodes: { label: string; kind: TraceHop["kind"] | "victim"; x: number }[] = [
    { label: "Victim", kind: "wallet", x: 0 },
    ...scen.hops.map((h, i) => ({ label: h.label, kind: h.kind, x: i + 1 })),
  ];
  const nodes = allNodes.slice(0, Math.max(2, revealed));
  const nextHidden = allNodes[revealed];
  const W = Math.max(560, allNodes.length * 150 + 60);
  const H = 190;

  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-ink/30 p-3">
      <svg width={W} height={H} className="min-w-full">
        {nodes.slice(0, -1).map((n, i) => {
          const nx = nodes[i + 1];
          const x1 = 50 + n.x * 140;
          const x2 = 50 + nx.x * 140;
          const midY = H / 2 + (i % 2 === 0 ? -18 : 18);
          return (
            <path
              key={i}
              d={`M ${x1 + 34} ${H / 2} C ${x1 + 80} ${midY}, ${x2 - 80} ${midY}, ${x2 - 34} ${H / 2}`}
              fill="none"
              stroke={nx.kind === "exchange" ? "#60a5fa" : nx.kind === "mixer" ? "#f87171" : "#475569"}
              strokeWidth={nx.kind === "exchange" ? 2.5 : 1.5}
              strokeDasharray={nx.kind === "mixer" || nx.kind === "chain" ? "6 4" : undefined}
            />
          );
        })}
        {nodes.map((n, i) => {
          const hop = scen.hops[i - 1];
          const color =
            n.kind === "victim" ? "#fb7185" : KIND_STYLE[n.kind as TraceHop["kind"]].c;
          const isPicked = hop && picked?.id === hop.id;
          return (
            <g
              key={i}
              transform={`translate(${50 + n.x * 140}, ${H / 2})`}
              className={hop ? "cursor-pointer" : ""}
              onClick={() => hop && onPick(isPicked ? null : hop)}
            >
              <circle
                r={22}
                fill={color + "22"}
                stroke={isPicked ? "#fff" : color}
                strokeWidth={isPicked ? 2.5 : 1.5}
              />
              <text textAnchor="middle" dy={4} fontSize={9} fill={color} fontFamily="monospace">
                {n.kind === "victim" ? "V" : `T${i}`}
              </text>
              <text
                textAnchor="middle"
                y={38}
                fontSize={8}
                fill="#94a3b8"
                fontFamily="monospace"
              >
                {n.label.length > 18 ? n.label.slice(0, 17) + "…" : n.label}
              </text>
            </g>
          );
        })}
        {nextHidden && (
          <g transform={`translate(${50 + revealed * 140}, ${H / 2})`} opacity=".55">
            <line
              x1={-58} y1={0} x2={-24} y2={0}
              stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4"
            />
            <circle r={22} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />
            <text textAnchor="middle" dy={4} fontSize={10} fill="#64748b" fontFamily="monospace">?</text>
            <text textAnchor="middle" y={38} fontSize={8} fill="#475569" fontFamily="monospace">untraced</text>
          </g>
        )}
      </svg>
      <div className="mt-1 flex flex-wrap gap-3 px-2 text-[10px] text-faint">
        {Object.entries(KIND_STYLE).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: v.c }} />
            {v.label}
          </span>
        ))}
        <span className="flex items-center gap-1">
          <span className="inline-block h-0 w-4 border-t-2 border-dashed border-rose-400" /> evasion hop
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Clustering viz — N dots merge into one bubble.                     */
/* ------------------------------------------------------------------ */

function ClusterViz({ size }: { size: number }) {
  const [merged, setMerged] = useState(false);
  const dots = Array.from({ length: Math.min(size, 14) }, (_, i) => i);
  return (
    <div className="mt-4 rounded-xl border border-line bg-ink/30 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-body">
          {merged ? `Suspect Cluster #1 — ~${size} addresses, 1 owner` : `${size} seemingly-unrelated addresses`}
        </p>
        <button
          onClick={() => setMerged((v) => !v)}
          className="rounded-lg border border-line px-3 py-1 text-[11px] font-semibold text-body hover:bg-surface"
        >
          {merged ? "Explode" : "Cluster them"}
        </button>
      </div>
      <div className="relative mt-4 h-28">
        {merged ? (
          <div className="absolute left-1/2 top-1/2 flex h-20 w-40 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-violet-400 bg-violet-500/15">
            <div className="text-center">
              <p className="font-mono text-lg font-bold text-violet-300">{size}</p>
              <p className="text-[9px] uppercase tracking-wide text-violet-200">1 owner</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {dots.map((i) => (
              <span
                key={i}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-500 bg-slate-700/60 font-mono text-[9px] text-slate-300"
              >
                {i + 1}
              </span>
            ))}
            {size > 14 && <span className="text-xs text-faint">+{size - 14} more</span>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Evasion graph — before/after the mixer toggle.                     */
/* ------------------------------------------------------------------ */

function EvasionGraph({ scen, mixerOn }: { scen: TraceScenario; mixerOn: boolean }) {
  const hasEvasion = !!scen.evasion;
  const hops = scen.hops;
  return (
    <div className="mt-4 rounded-xl border border-line bg-ink/30 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-faint">
        {mixerOn ? "After evasion — trail broken" : "Before evasion — traceable"}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-1 font-mono text-[11px]">
        <span className="rounded bg-rose-500/15 px-2 py-1 text-rose-300">Victim</span>
        <span className="text-faint">→</span>
        <span className="rounded bg-emerald-500/15 px-2 py-1 text-emerald-300">T1</span>
        {mixerOn && hasEvasion ? (
          <>
            <span className="text-faint">→</span>
            <span className="rounded bg-rose-500/25 px-2 py-1 text-rose-200 ring-1 ring-rose-400/50">
              🌀 Pool ×{scen.clusterSize}
            </span>
            <span className="text-faint">→</span>
            <span className="rounded bg-amber-500/15 px-2 py-1 text-amber-300">? → ? → ?</span>
            <span className="text-faint">= BROKEN LINK</span>
          </>
        ) : (
          <>
            {hops.slice(0, -1).map((h, i) => (
              <span key={h.id} className="flex items-center gap-1">
                <span className="text-faint">→</span>
                <span
                  className="rounded px-2 py-1"
                  style={{
                    background: KIND_STYLE[h.kind].c + "22",
                    color: KIND_STYLE[h.kind].c,
                  }}
                >
                  {h.kind === "exchange" ? "🏦" : h.kind === "mixer" ? "🌀" : h.kind === "chain" ? "🔀" : `T${i + 2}`}
                </span>
              </span>
            ))}
            <span className="text-faint">→</span>
            <span className="rounded bg-blue-500/20 px-2 py-1 text-blue-300">🏦 Exchange = TRACEABLE</span>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Tool cards — stylised mockups of the real paid interfaces.         */
/* ------------------------------------------------------------------ */

type ToolMockKind = "reactor" | "trm" | "elliptic" | "mempool" | "oxt" | "graphsense" | "blocksci";

const MOCK_DOMAIN: Record<ToolMockKind, string> = {
  reactor: "reactor.chainalysis.com",
  trm: "app.trmlabs.com",
  elliptic: "platform.elliptic.co",
  mempool: "mempool.space/tx/3f8a…",
  oxt: "oxt.me/transaction/3f8a…",
  graphsense: "graphsense.github.io",
  blocksci: "blocksci.com / notebooks",
};

function ToolCard({
  name,
  desc,
  mock,
  accent = "rose",
}: {
  name: string;
  desc: string;
  mock: ToolMockKind;
  accent?: "rose" | "emerald";
}) {
  const [open, setOpen] = useState(false);
  const accentText = accent === "rose" ? "text-sky-300" : "text-emerald-300";
  return (
    <div className="rounded-xl border border-line bg-ink/40">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <div>
          <p className="text-sm font-bold text-ink">{name}</p>
          <p className="text-xs text-muted">{desc}</p>
        </div>
        <span className={`text-xs ${accentText}`}>{open ? "Hide interface ▴" : "View interface ▾"}</span>
      </button>
      {open && (
        <div className="border-t border-line p-3">
          <div className="overflow-hidden rounded-lg border border-slate-700/60 bg-[#0d1420]">
            {/* mock window chrome */}
            <div className="flex items-center gap-1.5 border-b border-slate-700/60 bg-slate-800/60 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400/70" />
              <span className="h-2 w-2 rounded-full bg-amber-400/70" />
              <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
              <span className="ml-2 font-mono text-[9px] text-slate-500">{MOCK_DOMAIN[mock]}</span>
            </div>
            {mock === "reactor" && <ReactorMock />}
            {mock === "trm" && <TrmMock />}
            {mock === "elliptic" && <EllipticMock />}
            {mock === "mempool" && <MempoolMock />}
            {mock === "oxt" && <OxtMock />}
            {mock === "graphsense" && <GraphSenseMock />}
            {mock === "blocksci" && <BlockSciMock />}
          </div>
          <p className="mt-2 text-[10px] text-faint">
            Stylised preview — the real product shows live data like this.
          </p>
        </div>
      )}
    </div>
  );
}

/* Chainalysis Reactor — cluster graph with tagged entities */
function ReactorMock() {
  const nodes = [
    { x: 30, y: 70, c: "#fb7185", t: "V1", tag: "Victim" },
    { x: 110, y: 70, c: "#34d399", t: "T1", tag: "Cluster A" },
    { x: 190, y: 40, c: "#34d399", t: "T2a", tag: "Cluster A" },
    { x: 190, y: 100, c: "#fbbf24", t: "T3b", tag: "Cluster B" },
    { x: 270, y: 40, c: "#60a5fa", t: "EX", tag: "Binance" },
    { x: 270, y: 100, c: "#c084fc", t: "XMR", tag: "Chain-hop" },
  ];
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold text-sky-300">Reactor — Investigation #4471</span>
        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold text-rose-300">ALERT: SANCTIONS</span>
      </div>
      <svg viewBox="0 0 310 140" className="w-full">
        {[[0, 1], [1, 2], [1, 3], [2, 4], [3, 5]].map(([a, b], i) => (
          <line key={i} x1={nodes[a].x + 14} y1={nodes[a].y} x2={nodes[b].x - 14} y2={nodes[b].y}
            stroke="#475569" strokeWidth="1.5" />
        ))}
        {nodes.map((n) => (
          <g key={n.t}>
            <circle cx={n.x} cy={n.y} r="13" fill={n.c + "33"} stroke={n.c} strokeWidth="1.5" />
            <text x={n.x} y={n.y + 3} textAnchor="middle" fontSize="8" fill={n.c} fontFamily="monospace" fontWeight="bold">{n.t}</text>
            <text x={n.x} y={n.y + 26} textAnchor="middle" fontSize="7" fill="#94a3b8">{n.tag}</text>
          </g>
        ))}
      </svg>
      <div className="mt-1 grid grid-cols-3 gap-1 font-mono text-[8px] text-slate-500">
        <span>Auto-cluster: ON</span><span>Entity tags: 14</span><span>Exposure: $2.1M</span>
      </div>
    </div>
  );
}

/* TRM Labs — alert feed + entity exposure card */
function TrmMock() {
  const rows = [
    ["Tornado Cash deposit", "Critical", "12.4 BTC", "#f87171"],
    ["Garantex cluster touch", "High", "3.1 BTC", "#fb923c"],
    ["Fresh wallet fan-in", "Medium", "0.8 BTC", "#fbbf24"],
  ] as const;
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold text-violet-300">TRM — Alert queue</span>
        <span className="font-mono text-[9px] text-slate-500">entity: Suspect Cluster #1</span>
      </div>
      <div className="space-y-1">
        {rows.map(([what, sev, amt, c]) => (
          <div key={what} className="flex items-center gap-2 rounded border border-slate-700/50 bg-slate-800/40 px-2 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
            <span className="flex-1 truncate text-[10px] text-slate-200">{what}</span>
            <span className="font-mono text-[9px]" style={{ color: c }}>{sev}</span>
            <span className="font-mono text-[9px] text-slate-400">{amt}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-3 rounded border border-slate-700/50 bg-slate-800/40 px-2 py-1.5 font-mono text-[9px] text-slate-400">
        <span>12 addresses clustered</span><span>·</span><span>first seen 6d ago</span><span>·</span><span className="text-emerald-400">Exchange: Binance KYC req sent</span>
      </div>
    </div>
  );
}

/* Elliptic — risk score gauge + exposure breakdown */
function EllipticMock() {
  const bars = [
    ["Exchange (reg.)", 22, "#34d399"],
    ["Mixer / pool", 31, "#f87171"],
    ["Sanctioned entity", 18, "#fb7185"],
    ["Unknown cluster", 29, "#94a3b8"],
  ] as const;
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold text-emerald-300">Elliptic — Wallet screening</span>
        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-rose-300">RISK 78/100</span>
      </div>
      {/* gauge */}
      <div className="relative mx-auto h-3 w-40 overflow-hidden rounded-full bg-slate-700">
        <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500" style={{ width: "78%" }} />
      </div>
      <div className="mt-2 space-y-1">
        {bars.map(([label, pct, c]) => (
          <div key={label} className="flex items-center gap-2">
            <span className="w-28 truncate text-[9px] text-slate-400">{label}</span>
            <div className="h-1.5 flex-1 rounded bg-slate-700/70">
              <div className="h-1.5 rounded" style={{ width: `${pct}%`, background: c }} />
            </div>
            <span className="w-7 text-right font-mono text-[9px] text-slate-400">{pct}%</span>
          </div>
        ))}
      </div>
      <p className="mt-2 font-mono text-[8px] text-slate-500">Exposure window: 30d · hops analysed: 4 · fiat off-ramps: 2</p>
    </div>
  );
}

/* mempool.space — raw transaction explorer */
function MempoolMock() {
  const ios = [
    ["bc1q…x7f2", "-10.00000000", "P2WPKH", "6 conf"],
    ["bc1q…k9d1", "+6.00000000", "P2WPKH", "6 conf"],
    ["bc1q…m3ab", "+3.99000000", "P2SH-P2WPKH", "6 conf"],
    ["coinbase", "+0.01000000", "Miner fee", "6 conf"],
  ] as const;
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold text-emerald-300">Transaction 3f8a…c41d</span>
        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">Confirmed · 6 blocks</span>
      </div>
      <div className="mb-2 grid grid-cols-4 gap-1 font-mono text-[8px] text-slate-500">
        <span>Fee: 0.00050000</span><span>vSize: 248</span><span>Rate: 2.0 sat/vB</span><span>Weight: 992</span>
      </div>
      <div className="space-y-1">
        {ios.map(([addr, amt, typ, conf]) => (
          <div key={addr} className="flex items-center gap-2 rounded border border-slate-700/50 bg-slate-800/40 px-2 py-1 font-mono text-[9px]">
            <span className="w-20 truncate text-slate-400">{addr}</span>
            <span className={`flex-1 text-right ${amt.startsWith("-") ? "text-rose-300" : "text-emerald-300"}`}>{amt}</span>
            <span className="w-20 text-right text-slate-500">{typ}</span>
            <span className="w-12 text-right text-slate-500">{conf}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 font-mono text-[8px] text-slate-500">Raw hex · witnesses · spent-by links — everything an analyst needs, no account required.</p>
    </div>
  );
}

/* OXT — graph explorer with address list */
function OxtMock() {
  const addrs = [
    ["1A2B…9xQ", "6.0000 BTC", "T2a", "#34d399"],
    ["3CdE…7mK", "3.9900 BTC", "T1-change", "#fbbf24"],
    ["9ZxY…2pL", "6.0000 BTC", "next hop", "#60a5fa"],
  ] as const;
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold text-sky-300">OXT — Transaction graph</span>
        <span className="font-mono text-[9px] text-slate-500">outputs: 3 · inputs: 1</span>
      </div>
      <svg viewBox="0 0 300 110" className="w-full">
        <circle cx="40" cy="55" r="14" fill="#fb718522" stroke="#fb7185" strokeWidth="1.5" />
        <text x="40" y="58" textAnchor="middle" fontSize="8" fill="#fb7185" fontFamily="monospace">IN</text>
        {addrs.map((a, i) => {
          const y = 25 + i * 30;
          return (
            <g key={a[0]}>
              <path d={`M 56 55 C 120 55, 120 ${y}, 190 ${y}`} fill="none" stroke="#475569" strokeWidth="1.2" />
              <circle cx="205" cy={y} r="14" fill={a[3] + "22"} stroke={a[3]} strokeWidth="1.5" />
              <text x="205" y={y + 3} textAnchor="middle" fontSize="8" fill={a[3]} fontFamily="monospace">OUT{i + 1}</text>
              <text x="232" y={y - 3} fontSize="8" fill="#94a3b8" fontFamily="monospace">{a[1]}</text>
              <text x="232" y={y + 7} fontSize="7" fill="#64748b" fontFamily="monospace">{a[2]}</text>
            </g>
          );
        })}
      </svg>
      <p className="mt-1 font-mono text-[8px] text-slate-500">Free clustering heuristics — same co-spend / change-detection logic Reactor automates.</p>
    </div>
  );
}

/* GraphSense — entity cluster cards */
function GraphSenseMock() {
  const clusters = [
    ["Cluster #4821", "12 addresses", "Exchange: Binance", "#60a5fa"],
    ["Cluster #9034", "7 addresses", "Mixer: Wasabi", "#f87171"],
    ["Cluster #1177", "19 addresses", "Unknown — under review", "#94a3b8"],
  ] as const;
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold text-violet-300">GraphSense — Entity clusters</span>
        <span className="font-mono text-[9px] text-slate-500">BTC · block 840,221</span>
      </div>
      <div className="space-y-1">
        {clusters.map(([name, size, tag, c]) => (
          <div key={name} className="flex items-center gap-2 rounded border border-slate-700/50 bg-slate-800/40 px-2 py-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: c }} />
            <span className="w-20 font-mono text-[9px] font-bold text-slate-200">{name}</span>
            <span className="flex-1 text-[9px] text-slate-400">{size}</span>
            <span className="rounded px-1.5 py-0.5 font-mono text-[8px]" style={{ background: c + "22", color: c }}>{tag}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 font-mono text-[8px] text-slate-500">Open attribution dataset — exchange/mixer/service tags contributed by the research community.</p>
    </div>
  );
}

/* BlockSci — notebook-style chain analysis */
function BlockSciMock() {
  const lines = [
    ["$", "python analyst.py", "# prompt", "#94a3b8"],
    ["→", 'cluster = cluster_tx(tx, "common_input")', "# code", "#7dd3fc"],
    ["→", 'print(cluster.entities())', "# code", "#7dd3fc"],
    ["", "[Exchange:Binance, Mixer:Wasabi]", "# output", "#34d399"],
    ["", "cluster.size = 14 addresses · vol = 41.2 BTC", "# output", "#34d399"],
  ] as const;
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold text-amber-300">BlockSci — Python notebook</span>
        <span className="font-mono text-[9px] text-slate-500">Jupyter · bitcoin blk .dat</span>
      </div>
      <div className="rounded bg-black/50 p-2 font-mono text-[9px] leading-4">
        {lines.map(([pre, code, , c], i) => (
          <p key={i} className="truncate">
            {pre && <span className="mr-1 text-slate-600">{pre}</span>}
            <span style={{ color: c }}>{code}</span>
          </p>
        ))}
      </div>
      <p className="mt-2 font-mono text-[8px] text-slate-500">The academic engine under many commercial tools — parse a full chain locally, run your own heuristics.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MiniGraph — compact interactive trail preview for Step 1.          */
/* ------------------------------------------------------------------ */

function MiniGraph({ scen }: { scen: TraceScenario }) {
  const [sel, setSel] = useState<number | null>(null);
  const nodes = [
    { label: scen.victim, sub: "victim wallet", kind: "victim" as const, amt: `${scen.amount} ${scen.unit}`, time: "T-0" },
    { label: "Thief wallet T1", sub: "first hop", kind: "wallet" as const, amt: `${scen.amount} ${scen.unit}`, time: "T+2m" },
    ...scen.hops.slice(0, 4).map((h, i) => ({
      label: h.label.split("—")[0].split("→")[0].trim().slice(0, 26),
      sub: KIND_STYLE[h.kind].label,
      kind: h.kind,
      amt: i === scen.hops.length - 1 ? "→ cash-out" : "…",
      time: `T+${(i + 3) * 4}m`,
    })),
  ];
  const W = Math.max(520, nodes.length * 130);
  const selNode = sel !== null ? nodes[sel] : null;
  return (
    <div className="mt-4 rounded-xl border border-line bg-ink/30 p-3">
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-faint">
        Trail preview — tap a node
      </p>
      <svg width="100%" viewBox={`0 0 ${W} 120`} className="min-w-full">
        {nodes.slice(0, -1).map((n, i) => {
          const nx = nodes[i + 1];
          const x1 = 30 + i * 130 + 24;
          const x2 = 30 + (i + 1) * 130 - 24;
          return (
            <line key={i} x1={x1} y1={52} x2={x2} y2={52}
              stroke={nx.kind === "exchange" ? "#60a5fa" : nx.kind === "mixer" || nx.kind === "chain" ? "#f87171" : "#475569"}
              strokeWidth="1.5" strokeDasharray={nx.kind === "mixer" || nx.kind === "chain" ? "5 4" : undefined} />
          );
        })}
        {nodes.map((n, i) => {
          const color = n.kind === "victim" ? "#fb7185" : KIND_STYLE[n.kind as TraceHop["kind"]]?.c ?? "#94a3b8";
          const x = 30 + i * 130;
          return (
            <g key={i} transform={`translate(${x},52)`} className="cursor-pointer" onClick={() => setSel(sel === i ? null : i)}>
              <circle r="17" fill={color + "22"} stroke={sel === i ? "#fff" : color} strokeWidth={sel === i ? 2.5 : 1.5} />
              <text textAnchor="middle" dy={3.5} fontSize="9" fill={color} fontFamily="monospace" fontWeight="bold">
                {n.kind === "victim" ? "V" : `T${i}`}
              </text>
              <text textAnchor="middle" y={32} fontSize="8" fill="#94a3b8" fontFamily="monospace">
                {n.label.length > 16 ? n.label.slice(0, 15) + "…" : n.label}
              </text>
              <text textAnchor="middle" y={43} fontSize="7" fill="#64748b" fontFamily="monospace">{n.time}</text>
            </g>
          );
        })}
      </svg>
      {selNode && (
        <div className="mt-2 rounded-lg border border-sky-500/30 bg-sky-500/5 px-3 py-2 text-xs">
          <p className="font-semibold text-sky-300">{selNode.label}</p>
          <p className="mt-0.5 font-mono text-[10px] text-muted">
            {selNode.sub} · {selNode.amt} · {selNode.time}
          </p>
        </div>
      )}
    </div>
  );
}
