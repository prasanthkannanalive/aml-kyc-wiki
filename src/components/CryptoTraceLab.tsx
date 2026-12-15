"use client";

import { useMemo, useState } from "react";
import { TRACE_SCENARIOS, type TraceScenario, type TraceHop } from "@/lib/trace-sim";

/* ------------------------------------------------------------------ */
/*  Crypto trace lab — "Follow the money" tap-through investigator.    */
/*  100 generated scenarios across BTC / ETH / USDT / LTC / BCH with   */
/*  mixer, chain-hop, peel-chain, P2P and structuring evasions.        */
/* ------------------------------------------------------------------ */

const STEPS = [
  "Theft",
  "UTXO split",
  "TXID anchor",
  "Trail graph",
  "Clustering",
  "Tools",
  "Choke point",
  "Attribution",
  "Evasion",
  "Verdict",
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

export default function CryptoTraceLab() {
  const [scenId, setScenId] = useState(TRACE_SCENARIOS[0].id);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<TraceHop | null>(null);
  const [frozen, setFrozen] = useState(false);
  const [freezeT, setFreezeT] = useState(24 * 60 * 60);
  const [mixerOn, setMixerOn] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>([null, null, null]);
  const [quizDone, setQuizDone] = useState(false);
  const [filterCrime, setFilterCrime] = useState("all");
  const [filterEvasion, setFilterEvasion] = useState("all");
  const [query, setQuery] = useState("");

  const scen = TRACE_SCENARIOS.find((s) => s.id === scenId)!;

  const crimes = useMemo(
    () => Array.from(new Set(TRACE_SCENARIOS.map((s) => s.crime))),
    []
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
  }, [filterCrime, filterEvasion, query]);

  const reset = (id: string) => {
    setScenId(id);
    setStep(0);
    setPicked(null);
    setFrozen(false);
    setFreezeT(24 * 60 * 60);
    setMixerOn(false);
    setQuizAnswers([null, null, null]);
    setQuizDone(false);
  };

  const quizScore = quizAnswers.filter((a, i) => a === scen.quiz[i].answer).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* ---------- header ---------- */}
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          Interactive lab · Blockchain investigation
        </p>
        <h1 className="mt-1 text-2xl font-bold text-ink">
          Follow The Money — {TRACE_SCENARIOS.length} crypto-trace scenarios
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          Police don&apos;t break the cryptography — they follow the public money
          trail until it touches the real world. Pick a scenario, tap through the
          10 investigation steps, then answer the verdict quiz.
        </p>
      </div>

      {/* ---------- scenario picker ---------- */}
      <div className="mb-5 rounded-2xl border border-line bg-surface/60 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scenId}
            onChange={(e) => reset(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-line bg-ink/40 px-3 py-2 text-sm text-ink"
          >
            {filtered.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} · {s.title}
              </option>
            ))}
          </select>
          <button
            onClick={() => reset(TRACE_SCENARIOS[Math.floor(Math.random() * TRACE_SCENARIOS.length)].id)}
            className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-body hover:bg-surface"
          >
            🎲 Random
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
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
            {filtered.length}/{TRACE_SCENARIOS.length} scenarios
          </span>
        </div>
      </div>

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
            <p className="mt-0.5 truncate text-sm font-semibold text-ink" title={v}>{v}</p>
          </div>
        ))}
        <div className="rounded-xl border border-line bg-surface/60 px-4 py-3 sm:col-span-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">Evasion used</p>
          <p className="mt-0.5 text-sm font-semibold text-amber-300">
            {scen.evasion ? EVASION_LABEL[scen.evasion] ?? scen.evasion : "None — clean trail"}
            {" · "}
            <span className="font-normal text-muted">
              {scen.hops.length} hops · cluster of ~{scen.clusterSize} addresses
            </span>
          </p>
        </div>
      </div>

      {/* ---------- step tabs ---------- */}
      <div className="mb-5 flex gap-1 overflow-x-auto pb-1">
        {STEPS.map((s, i) => (
          <button
            key={s}
            onClick={() => setStep(i)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              i === step
                ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40"
                : i < step
                  ? "bg-emerald-500/10 text-emerald-300"
                  : "bg-surface/60 text-muted hover:text-body"
            }`}
          >
            {i + 1}. {s}
          </button>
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
              <span className="ml-auto rounded bg-sky-500/10 px-2 py-1 text-sky-300">
                TXID: {scen.theftTxid}
              </span>
            </div>
            <p className="mt-3 text-xs text-muted">
              <strong className="text-body">Your anchor:</strong> copy the TXID from
              the theft report — that single hash is where every investigation starts.
            </p>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="text-lg font-bold text-ink">Step 2 — How the coins split</h2>
            {scen.split ? (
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
            ) : (
              <p className="mt-3 text-sm text-muted">
                On {scen.chain}, value moves as whole-token transfers rather than
                UTXO splits — but the principle is identical: every hop has a
                destination, a change remainder, and a fee. Watch the amounts
                shrink as fees are skimmed at each hop.
              </p>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {["Inputs = outputs + fee", "Change returns to sender", "Every hop leaves a fee"].map((t) => (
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
            <p className="mt-1 text-xs text-muted">Tap any node to inspect it.</p>
            <TrailGraph scen={scen} picked={picked} onPick={setPicked} />
            {picked && (
              <div className="mt-3 rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 text-sm">
                <p className="font-semibold text-sky-300">{picked.label}</p>
                <p className="mt-1 text-xs text-muted">{picked.detail}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wide text-faint">
                  {KIND_STYLE[picked.kind].label}
                </p>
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
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-ink/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-rose-300">Paid (real world)</p>
                <ul className="mt-2 space-y-1 text-sm text-body">
                  <li><strong>Chainalysis Reactor</strong> — auto-cluster + exchange tagging</li>
                  <li><strong>TRM Labs</strong> — entity attribution, alerts</li>
                  <li><strong>Elliptic / CipherTrace</strong> — risk scoring per address</li>
                </ul>
              </div>
              <div className="rounded-xl border border-line bg-ink/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">Free / open-source</p>
                <ul className="mt-2 space-y-1 text-sm text-body">
                  <li><strong>mempool.space</strong> — live TXID, UTXO, fees</li>
                  <li><strong>OXT (oxt.me)</strong> — free clustering &amp; graph explorer</li>
                  <li><strong>GraphSense</strong> — entity clusters &amp; attribution tags</li>
                  <li><strong>BlockSci</strong> — academic-grade chain parsing</li>
                </ul>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">
              Everything in this lab runs on the same primitives those tools use —
              you just drive them by hand.
            </p>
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
                    Submit verdict — score {quizScore}/3
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-line bg-ink/40 p-5 text-center">
                <p className="text-3xl font-bold text-ink">{quizScore}/3</p>
                <p className="mt-1 text-sm text-muted">
                  {quizScore === 3
                    ? "Clean trace — you'd make a decent blockchain analyst."
                    : quizScore === 2
                      ? "Solid. Re-read the evasion step."
                      : "Watch the trail graph again — follow every output including change."}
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
}: {
  scen: TraceScenario;
  picked: TraceHop | null;
  onPick: (h: TraceHop | null) => void;
}) {
  const nodes: { label: string; kind: TraceHop["kind"] | "victim"; x: number }[] = [
    { label: "Victim", kind: "wallet", x: 0 },
    ...scen.hops.map((h, i) => ({ label: h.label, kind: h.kind, x: i + 1 })),
  ];
  const W = Math.max(560, nodes.length * 150 + 60);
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
