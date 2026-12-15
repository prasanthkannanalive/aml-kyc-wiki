/* Crypto trace lab — procedurally generated investigation scenarios.
   Each scenario is a stolen-funds trail across chains with hops, evasion
   techniques and a 3-question verdict quiz. Deterministic (seeded) so the
   same 100 cases render identically every visit. */

export interface TraceHop {
  id: string;
  kind: "wallet" | "mixer" | "exchange" | "chain" | "otc" | "p2p";
  label: string;
  /** short descriptor shown when the node is tapped */
  detail: string;
}

export interface TraceQuizQ {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface TraceScenario {
  id: string;
  /** case-file reference shown to learners, e.g. IC-2025-0417 */
  ref: string;
  title: string;
  crime: string;
  victim: string;
  amount: number;
  unit: string;
  chain: string;
  /** true for UTXO chains (BTC/LTC/BCH), false for account-based (ETH/USDT) */
  utxo: boolean;
  theftTxid: string;
  /** ordered hops after the theft — last hop is usually cash-out */
  hops: TraceHop[];
  /** UTXO split of the theft tx (BTC-style) */
  split?: { payment: number; change: number; fee: number };
  clusterSize: number;
  exchange?: { name: string; kyc: string };
  evasion?: "mixer" | "chainhop" | "peel" | "p2p" | "structuring";
  quiz: TraceQuizQ[];
}

/* ------------------------- building blocks ------------------------- */

const CHAINS = [
  { name: "Bitcoin", unit: "BTC", addr: "bc1q", ex: ["Binance", "Coinbase", "Kraken", "WazirX"] },
  { name: "Ethereum", unit: "ETH", addr: "0x", ex: ["Binance", "Coinbase", "Uniswap-fronted OTC"] },
  { name: "Tether (USDT-TRC20)", unit: "USDT", addr: "T", ex: ["Binance", "OKX", "Bybit"] },
  { name: "Litecoin", unit: "LTC", addr: "ltc1", ex: ["Binance", "KuCoin"] },
  { name: "Bitcoin Cash", unit: "BCH", addr: "bitcoincash:", ex: ["Binance", "Kraken"] },
] as const;

const CRIMES: { crime: string; victim: string; evasion?: TraceScenario["evasion"] }[] = [
  { crime: "Exchange hack — hot wallet drained", victim: "Nordvik Exchange", evasion: "peel" },
  { crime: "Ransomware payment demanded in crypto", victim: "St. Aldgate Hospital Trust", evasion: "mixer" },
  { crime: "Pig-butchering romance scam proceeds", victim: "Retired couple, Chennai", evasion: "p2p" },
  { crime: "Darknet market escrow exit", victim: "Marketplace escrow", evasion: "mixer" },
  { crime: "SIM-swap drained exchange account", victim: "Retail trader", evasion: "chainhop" },
  { crime: "DeFi protocol exploit", victim: "LumenSwap pool", evasion: "chainhop" },
  { crime: "Fake investment platform (HYIP) cash-out", victim: "2,300 depositors", evasion: "structuring" },
  { crime: "Insider theft from custody desk", victim: "Vault custody client", evasion: "peel" },
  { crime: "OTC desk fraud — fictitious trades", victim: "Corporate treasury", evasion: "p2p" },
  { crime: "Stolen seed phrase sweep", victim: "Individual holder", evasion: "mixer" },
];

const MIXERS = [
  { label: "Tornado Cash pool", detail: "Fixed-denomination pool — breaks amount linkage" },
  { label: "Wasabi CoinJoin round", detail: "Collaborative transaction — equal outputs" },
  { label: "ChipMixer service", detail: "Custodial mixer — delayed payouts" },
  { label: "Sinbad.io swap", detail: "Unregulated swap desk" },
];

const OTS = [
  { label: "Unregistered OTC broker (Telegram)", detail: "No KYC — fiat settles via mule accounts" },
  { label: "P2P desk — INR cash settlement", detail: "Bank transfer to unrelated 'seller' accounts" },
];

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, arr: readonly T[]): T =>
  arr[Math.floor(r() * arr.length) % arr.length];

const txid = (r: () => number, prefix: string) =>
  `${prefix}${Array.from({ length: 16 }, () => "0123456789abcdef"[Math.floor(r() * 16)]).join("")}`;

const addr = (chain: (typeof CHAINS)[number], r: () => number) =>
  `${chain.addr}${Array.from({ length: 8 }, () => "0123456789abcdef"[Math.floor(r() * 16)]).join("")}`;

/* --------------------------- generator ------------------------------ */

function buildScenario(i: number): TraceScenario {
  const r = mulberry(0x9e3779b9 + i * 7919);
  const crime = CRIMES[i % CRIMES.length];
  const chain = pick(r, CHAINS);
  const evasion = crime.evasion ?? pick(r, ["mixer", "peel", "chainhop", "p2p", "structuring"] as const);

  const amount =
    chain.unit === "USDT"
      ? Math.round((500 + r() * 95000) / 50) * 50
      : +(0.5 + r() * 40).toFixed(3);

  const hops: TraceHop[] = [];

  // hop 1: thief consolidation wallet(s)
  hops.push({
    id: `T1`,
    kind: "wallet",
    label: `Thief wallet T1 — ${chain.addr}…${addr(chain, r).slice(-4)}`,
    detail: "First wallet the stolen funds land in. Still attacker-controlled.",
  });

  // optional peel/mixer hops
  let cursor = 2;
  const peelCount = evasion === "peel" ? 2 + Math.floor(r() * 2) : evasion === "mixer" ? 1 : 0;
  for (let p = 0; p < peelCount; p++) {
    if (evasion === "mixer") {
      hops.push({
        id: `T${cursor++}`,
        kind: "mixer",
        label: pick(r, MIXERS).label,
        detail: pick(r, MIXERS).detail + ". Amount and timing linkage is deliberately broken.",
      });
    } else {
      hops.push({
        id: `T${cursor++}`,
        kind: "wallet",
        label: `Peel wallet T${cursor - 1} — small % skimmed forward`,
        detail: "Peel-chain hop: most funds move on, a small cut stays behind.",
      });
    }
  }

  // optional chain-hop leg
  if (evasion === "chainhop") {
    hops.push({
      id: `T${cursor++}`,
      kind: "chain",
      label: `${chain.name} → exchange swap → Monero (XMR) → new ${chain.name} wallet`,
      detail: "Cross-chain hop through an unregulated swap resets the address trail.",
    });
  }

  // optional P2P/OTC
  if (evasion === "p2p") {
    hops.push({
      id: `T${cursor++}`,
      kind: pick(r, OTS).label.includes("OTC") ? "otc" : "p2p",
      label: pick(r, OTS).label,
      detail: pick(r, OTS).detail,
    });
  }

  // cash-out hop
  const exName = pick(r, chain.ex);
  hops.push({
    id: `T${cursor}`,
    kind: "exchange",
    label: `${exName} deposit address`,
    detail: "Regulated exchange deposit — the choke point where KYC attaches.",
  });

  const split =
    chain.name === "Bitcoin"
      ? {
          payment: +(amount * (0.6 + r() * 0.3)).toFixed(3),
          change: +(amount - (amount * (0.6 + r() * 0.3)) - 0.0005).toFixed(4),
          fee: 0.0005,
        }
      : undefined;

  // hop that breaks deterministic tracing (mixer / chain-hop / P2P / OTC);
  // peel & structuring keep the trail intact → correct answer is "None"
  const brkIdx = hops.findIndex((h) =>
    ["mixer", "chain", "p2p", "otc"].includes(h.kind)
  );
  const hopOptions = hops.slice(0, 5).map((h) =>
    h.label.split("—")[0].split("→")[0].trim().slice(0, 34)
  );
  hopOptions.push("None — the trail stays traceable");

  const decisionQ: TraceQuizQ = {
    q: `Case closed. ${amount} ${chain.unit} moved through ${hops.length} hops${brkIdx >= 0 ? " with an evasion hop" : " on a clean trail"}. What is the correct compliance action?`,
    options: [
      `File SAR + send freeze request to ${exName}`,
      "Close as internal exchange rebalancing — no customer harm",
      "Escalate to OFAC screening only, no SAR needed",
      "Wait for more hops before deciding — trail may still run",
    ],
    answer: 0,
    explain:
      "Stolen funds reaching a regulated VASP is textbook SAR territory — file within the regulatory window AND request the freeze in parallel. Waiting risks the withdrawal window closing; dismissing ignores the victim's report.",
  };

  const quiz: TraceQuizQ[] = [
    decisionQ,
    {
      q: split
        ? `The theft tx moves ${amount} BTC. If the spend output is ${split.payment} BTC and change is ${split.change} BTC, what is the fee?`
        : `The theft moves ${amount} ${chain.unit} through ${hops.length} hops. Which hop breaks the on-chain trail?`,
      options: split
        ? [`${split.fee} BTC`, `${(amount - split.payment - split.change).toFixed(4)} BTC`, "No fee — change covers it"]
        : hopOptions,
      answer: split ? 0 : brkIdx >= 0 ? brkIdx : hopOptions.length - 1,
      explain: split
        ? `Inputs = outputs + fee: ${amount} = ${split.payment} + ${split.change} + ${split.fee}. Always account for the miner fee.`
        : brkIdx >= 0
          ? "The evasion hop (mixer / chain-hop / P2P) is where deterministic tracing ends — investigators pivot to timing, amounts and off-chain records."
          : "No evasion hop here — peel chains and structuring slow analysts down but don't break the trail. Follow every output.",
    },
    {
      q: "Which clustering heuristic most reliably groups addresses controlled by the same wallet?",
      options: [
        "Addresses that received funds on the same day",
        "Addresses used as inputs in the same transaction",
        "Addresses with similar-looking strings",
        "Addresses that appear in the same block",
      ],
      answer: 1,
      explain: "Common-input-ownership: a wallet can only sign inputs it controls, so co-spent inputs almost certainly belong to one owner. It's a strong clue, not proof — shared/custodial wallets break it.",
    },
    {
      q: "Where does the on-chain trail meet a real identity?",
      options: [
        "At the theft transaction itself",
        "At the miner who confirms the block",
        "At a regulated exchange's KYC deposit record",
        "At the victim's wallet provider",
      ],
      answer: 2,
      explain: "Blockchain is pseudonymous — names live off-chain. The exchange deposit address is where KYC (name, ID, IP, device, bank) attaches to the trail.",
    },
  ];

  return {
    id: `trace-${String(i + 1).padStart(3, "0")}`,
    ref: `IC-${2024 + (i % 2)}-${String(4100 + i * 7 + (i % 3) * 131).padStart(4, "0")}`,
    utxo: chain.name === "Bitcoin" || chain.name === "Litecoin" || chain.name === "Bitcoin Cash",
    title: `${crime.crime} — ${chain.name} trail`,
    crime: crime.crime,
    victim: crime.victim,
    amount,
    unit: chain.unit,
    chain: chain.name,
    theftTxid: txid(r, chain.name === "Bitcoin" ? "3" : "0x"),
    hops,
    split,
    clusterSize: 6 + Math.floor(r() * 10),
    exchange: { name: exName, kyc: "Name, government ID, selfie, login IPs, device fingerprint, deposit/withdrawal bank records" },
    evasion: evasion === "structuring" ? "structuring" : evasion,
    quiz,
  };
}

export const TRACE_SCENARIOS: TraceScenario[] = Array.from({ length: 100 }, (_, i) =>
  buildScenario(i)
);

export function traceScenarioById(id: string): TraceScenario | undefined {
  return TRACE_SCENARIOS.find((s) => s.id === id);
}
