"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import confetti from "canvas-confetti";
import { generate } from "@/components/DataLab";
import { generateChain } from "@/lib/chain-data";
import { SQL_CHALLENGES, DATASET_META } from "@/lib/sql-challenges";
import { CONTACTS, SQL_LESSONS } from "@/lib/sql-lessons";
import {
  generateIbm,
  generateKyc,
  generateRemittances,
  generateVesselCalls,
  SDN_SEED,
  SCREENING_APPLICANTS,
  VESSEL_SEED,
  REMIT_AGENT_SEED,
} from "@/lib/sql-lab-data";
import {
  lowerTierPrereqs,
  questModuleOf,
  questTierOf,
  TIER_META,
} from "@/lib/sql-questmap";

const SEED = 42;

let SQL_PROMISE: Promise<SqlJsStatic> | null = null;
function getSql() {
  if (!SQL_PROMISE)
    SQL_PROMISE = initSqlJs({ locateFile: () => "/sql-wasm.wasm" });
  return SQL_PROMISE;
}

/** Drop the cached init promise so a retry re-fetches the WASM bundle. */
function resetSqlEngine() {
  SQL_PROMISE = null;
}

const fmtTs = (ms: number) =>
  new Date(ms).toISOString().slice(0, 16).replace("T", " ");

interface QueryResult {
  columns: string[];
  values: unknown[][];
}

function normRows(values: unknown[][]): string[] {
  return values.map((r) => r.map((v) => String(v)).join("|")).sort();
}

/** sql.js exec returns one entry per result-producing statement — for
 *  multi-statement scripts the analyst's answer is the LAST one. */
function primaryResult(
  res: { columns: string[]; values: unknown[][] }[]
): { columns: string[]; values: unknown[][] } | undefined {
  const withCols = res.filter((r) => r.columns.length > 0);
  return withCols.length ? withCols[withCols.length - 1] : res[0];
}

const SCHEMA_TXT = `-- aml_core schema (SQLite dialect used in this IDE)
-- Dune mapping: transactions ≈ bank core ledger, chain_transactions ≈ tokens.transfers

transactions(
  id, ts, customer, counterparty, type, amount,
  currency, channel, is_new_cp
)

chain_transactions(
  tx_hash, block_number, block_time,
  from_address, to_address, value, token, chain
)

contacts(
  id, name, email, role, country
)

customers(
  name, kyc_tier, country, onboarded
)

-- sanctions screening lab (OFAC SDN format)
sdn_list(
  name, entry_type, program, dob, pob, nationality
)
screening_applicants(
  id, full_name, first_name, last_name, dob,
  nationality, applicant_type
)

-- KYC / EDD risk lab
kyc_customers(
  id, name, customer_type, geography, country_risk,
  pep_status, sanctions_flag, adverse_media,
  ownership_complexity, cash_intensity, cross_border,
  activity_mismatch, txn_spike, profile_change,
  kyc_complete, monthly_turnover
)

-- IBM Transactions-for-AML (HI-Small) schema benchmark
ibm_trans(
  timestamp, from_bank, account, to_bank, account_to,
  amount_received, receiving_currency, amount_paid,
  payment_currency, payment_format, is_laundering, pattern
)

-- vessel & AIS screening lab
vessels(
  vessel_id, name, owner, sanctions_status
)
port_calls(
  call_id, vessel_id, voyage_date, port, country,
  flag_state, days_dark_before, sts_transfer
)

-- hawala / IVTS remittance lab
remit_agents(
  agent_id, name, country, license_status
)
remittances(
  remit_id, sender, receiver, send_country, receive_country,
  amount_usd, channel, send_date, settle_lag_days, agent_id
)`;

/** KYC reference table — joined to transactions.customer by name. */
const CUSTOMERS_SEED: [string, string, string, string][] = [
  ["Acme Trading", "LOW", "US", "2023-02-11"],
  ["Nova Retail", "HIGH", "US", "2024-06-30"],
  ["BluePeak LLC", "MEDIUM", "GB", "2022-11-05"],
  ["Orbit Foods", "LOW", "DE", "2023-08-19"],
  ["Vertex GmbH", "HIGH", "DE", "2024-01-22"],
  ["Lumen Studio", "MEDIUM", "BR", "2023-04-02"],
  ["Kite Logistics", "HIGH", "NL", "2024-09-14"],
  ["Solstice Travel", "MEDIUM", "AE", "2022-05-27"],
];

/** Column lists for the interactive data explorer. */
const TABLE_COLS: Record<string, string[]> = {
  transactions: [
    "id", "ts", "customer", "counterparty", "type",
    "amount", "currency", "channel", "is_new_cp",
  ],
  chain_transactions: [
    "tx_hash", "block_number", "block_time", "from_address",
    "to_address", "value", "token", "chain",
  ],
  contacts: ["id", "name", "email", "role", "country"],
  customers: ["name", "kyc_tier", "country", "onboarded"],
  sdn_list: ["name", "entry_type", "program", "dob", "pob", "nationality"],
  screening_applicants: [
    "id", "full_name", "first_name", "last_name", "dob",
    "nationality", "applicant_type",
  ],
  kyc_customers: [
    "id", "name", "customer_type", "geography", "country_risk",
    "pep_status", "sanctions_flag", "adverse_media",
    "ownership_complexity", "cash_intensity", "cross_border",
    "activity_mismatch", "txn_spike", "profile_change",
    "kyc_complete", "monthly_turnover",
  ],
  ibm_trans: [
    "timestamp", "from_bank", "account", "to_bank", "account_to",
    "amount_received", "receiving_currency", "amount_paid",
    "payment_currency", "payment_format", "is_laundering", "pattern",
  ],
  vessels: ["vessel_id", "name", "owner", "sanctions_status"],
  port_calls: [
    "call_id", "vessel_id", "voyage_date", "port", "country",
    "flag_state", "days_dark_before", "sts_transfer",
  ],
  remit_agents: ["agent_id", "name", "country", "license_status"],
  remittances: [
    "remit_id", "sender", "receiver", "send_country", "receive_country",
    "amount_usd", "channel", "send_date", "settle_lag_days", "agent_id",
  ],
};
const TABLES = Object.keys(TABLE_COLS);

/** TM-queue framing for each scenario — what the monitoring rule flagged. */
const CHALLENGE_FLAGS: Record<string, string> = {
  "volume-by-customer": "Payment concentration exceeds peer-group threshold",
  "structuring-band": "Multiple deposits detected in sub-threshold band",
  "repeat-structurer": "Repeated sub-$10k deposits — possible smurfing",
  "velocity-day": "Transaction velocity spike vs 90-day baseline",
  "round-layering": "Round-amount transfers to related entity",
  "new-counterparty": "First-seen counterparty activity",
  "chain-peel-trace": "Peel-chain pattern — sequential forwarding addresses",
  "chain-mixer-exposure": "Mixer exposure — sanctioned service interaction",
  "chain-usdc-movers": "Stablecoin outflow concentration",
  "chain-dormant-wake": "Dormant wallet reactivation + burst activity",
  "kyc-tier-exposure": "High-risk tier volume review — quarterly",
  "same-day-burst": "Same-day transaction burst rule trigger",
  "nightly-batch": "Scheduled monitoring batch — daily digest",
  "chain-exchange-inflow": "Exchange hot-wallet inflow — cash-out point",
  "chain-fanin-aggregation": "Fan-in aggregation — many sources converging",
  "screen-surname-sweep": "Onboarding applicant vs SDN list — surname collision",
  "screen-dob-confirm": "Name + DOB two-factor match adjudication",
  "screen-false-positives": "Same-name different-person reject file",
  "screen-entity-exposure": "Corporate name containment vs listed entities",
  "screen-program-map": "Confirmed-match exposure by sanctions program",
  "kyc-edd-queue": "KYC refresh — flag-count EDD threshold review",
  "kyc-incomplete-cdd": "High-risk customers with incomplete CDD files",
  "kyc-pep-geography": "Annual PEP census for the MLRO return",
  "kyc-sanctions-adverse-priority": "Sanctions/adverse-media hard-stop queue",
  "kyc-risk-band-census": "Month-end risk-band MI aggregation",
  "ibm-pattern-census": "Benchmark typology census — pattern distribution",
  "ibm-laundering-accounts": "Hot-account ranking by laundering value",
  "ibm-fanin-detect": "Unsupervised fan-in detection vs labelled truth",
  "ibm-cross-currency": "Currency-mismatch layering indicator",
  "ibm-stacking-window": "Same-day sub-threshold stacking detector",
  "vessel-dark-activity": "AIS gap ≥7d before port call — evasion indicator",
  "vessel-flag-hop": "Flag-state churn across voyage history",
  "vessel-sanctioned-port": "Non-designated vessel at sanctioned-adjacent port",
  "vessel-sts-dark": "STS transfer after AIS-dark period — provenance break",
  "hawala-unlicensed-volume": "Unlicensed MSB flow review",
  "hawala-subthreshold": "Sub-$10k remittance clustering",
  "hawala-fast-settle": "Sub-24h settlement — hawala mechanics",
  "hawala-funnel": "Receiver concentration — collection-node ranking",
};
const SEVERITIES = ["HIGH", "MEDIUM", "LOW"] as const;

/** One-click AML transaction-monitoring queries for the data explorer. */
const TM_PRESETS: { label: string; sql: string }[] = [
  {
    label: "Structuring sweep",
    sql: "SELECT customer, COUNT(*) AS hits FROM transactions WHERE type = 'deposit' AND amount BETWEEN 9000 AND 9999 GROUP BY customer HAVING COUNT(*) >= 3 ORDER BY hits DESC",
  },
  {
    label: "Round-amount layering",
    sql: "SELECT customer, counterparty, amount, ts FROM transactions WHERE type = 'transfer' AND amount % 5000 = 0 ORDER BY ts DESC LIMIT 50",
  },
  {
    label: "New-counterparty rush",
    sql: "SELECT customer, counterparty, amount, channel, ts FROM transactions WHERE is_new_cp = 1 ORDER BY ts DESC LIMIT 50",
  },
  {
    label: "Peel-chain tracer",
    sql: "SELECT block_time, from_address, to_address, value FROM chain_transactions WHERE from_address = '0xWhale01' OR from_address LIKE '0xPeel%' ORDER BY block_time",
  },
  {
    label: "Mixer exposure",
    sql: "SELECT block_time, from_address, to_address, value, token FROM chain_transactions WHERE to_address = '0xTornado01' OR from_address = '0xTornado01' ORDER BY block_time",
  },
  {
    label: "Stablecoin movers",
    sql: "SELECT from_address, SUM(value) AS total_sent FROM chain_transactions WHERE token = 'USDC' GROUP BY from_address ORDER BY total_sent DESC LIMIT 10",
  },
  {
    label: "Fan-in hubs",
    sql: "SELECT to_address, COUNT(DISTINCT from_address) AS sources FROM chain_transactions GROUP BY to_address HAVING sources >= 3 ORDER BY sources DESC LIMIT 20",
  },
];

/* ---------- SQL syntax highlighting (regex tokenizer → HTML) ---------- */

const SQL_TOKEN_RE =
  /--[^\n]*|'(?:[^'\\]|\\.)*'|\b\d+(?:\.\d+)?\b|\b(?:SELECT|FROM|WHERE|AND|OR|NOT|IN|IS|NULL|AS|ON|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|GROUP|BY|HAVING|ORDER|LIMIT|OFFSET|DISTINCT|UNION|ALL|EXISTS|BETWEEN|LIKE|CASE|WHEN|THEN|ELSE|END|ASC|DESC|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|REFERENCES|DEFAULT|CHECK|UNIQUE|INDEX|VIEW|DROP|ALTER|ADD|COLUMN|EXPLAIN|QUERY|PLAN|VACUUM|PRAGMA|BEGIN|COMMIT|ROLLBACK)\b|\b(?:COUNT|SUM|AVG|MIN|MAX|TOTAL|ABS|ROUND|COALESCE|IFNULL|NULLIF|LENGTH|UPPER|LOWER|SUBSTR|SUBSTRING|REPLACE|TRIM|CAST|CURRENT_DATE|DATE|DATETIME|STRFTIME|GROUP_CONCAT|RANDOM|ROW_NUMBER|RANK|DENSE_RANK|LAG|LEAD|FIRST_VALUE|LAST_VALUE|NTILE|PERCENT_RANK|CUME_DIST|EXISTS)\b/gi;

const escHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function highlightSql(src: string): string {
  let out = "";
  let last = 0;
  let m: RegExpExecArray | null;
  SQL_TOKEN_RE.lastIndex = 0;
  while ((m = SQL_TOKEN_RE.exec(src))) {
    out += escHtml(src.slice(last, m.index));
    const t = m[0];
    let cls = "";
    if (t.startsWith("--")) cls = "tk-c";
    else if (t.startsWith("'")) cls = "tk-s";
    else if (/^\d/.test(t)) cls = "tk-n";
    else {
      // function if followed (after spaces) by '('
      const rest = src.slice(m.index + t.length);
      cls = /^\s*\(/.test(rest) ? "tk-f" : "tk-k";
    }
    out += `<span class="${cls}">${escHtml(t)}</span>`;
    last = m.index + t.length;
  }
  out += escHtml(src.slice(last));
  return out || " ";
}

const TOKEN_CSS = `
.tk-k{color:#c084fc;font-weight:600}
.tk-f{color:#60a5fa}
.tk-s{color:#f472b6}
.tk-n{color:#fbbf24}
.tk-c{color:#64748b;font-style:italic}
`;

function downloadCsv(columns: string[], values: unknown[][]) {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [columns.map(esc).join(","), ...values.map((r) => r.map(esc).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "query-results.csv";
  a.click();
  URL.revokeObjectURL(url);
}

type Sel =
  | { kind: "lesson"; idx: number; step: number }
  | { kind: "challenge"; idx: number }
  | { kind: "scratch" };

interface LiveCheck {
  err?: string;
  goal?: boolean;
  hint?: string;
}

export default function SqlIde({
  initialLessonId,
  initialChallengeId,
  doneLessons,
  doneChallenges,
  rankLabel,
  pro = true,
}: {
  initialLessonId?: string;
  initialChallengeId?: string;
  doneLessons: string[];
  doneChallenges: string[];
  /** Analyst rank computed from server progress (e.g. "Lv 2 · Associate Analyst"). */
  rankLabel?: string;
  /** Free users get the scratchpad + first lesson; everything else is Pro. */
  pro?: boolean;
}) {
  const [ready, setReady] = useState(false);
  const [dbErr, setDbErr] = useState("");
  const dbRef = useRef<Database | null>(null);
  const [dbObj, setDbObj] = useState<Database | null>(null);

  const initSel = (): Sel => {
    if (pro && initialChallengeId) {
      const i = SQL_CHALLENGES.findIndex((c) => c.id === initialChallengeId);
      if (i >= 0) return { kind: "challenge", idx: i };
    }
    if (initialLessonId) {
      const i = SQL_LESSONS.findIndex((l) => l.id === initialLessonId);
      if (i >= 0 && (pro || i === 0)) return { kind: "lesson", idx: i, step: 0 };
    }
    return { kind: "lesson", idx: 0, step: 0 };
  };
  const [sel, setSel] = useState<Sel>(initSel);

  const [sql, setSql] = useState("");
  const [tab, setTab] = useState<"editor" | "schema" | "data">("editor");
  /* mobile/tablet pane slider: 0=curriculum, 1=editor, 2=results */
  const [pane, setPane] = useState(0);
  const PANES = ["Curriculum", "Editor", "Results"] as const;
  /* data explorer state */
  const [dTable, setDTable] = useState("transactions");
  const [dCols, setDCols] = useState<string[]>(TABLE_COLS.transactions);
  /** tables created by CSV import — name → column list */
  const [importedCols, setImportedCols] = useState<Record<string, string[]>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  /* resizable panes — curriculum width + results width, persisted */
  const [paneW, setPaneW] = useState({ left: 330, right: 430 });
  useEffect(() => {
    try {
      const raw = localStorage.getItem("sqlide:pane-w");
      if (raw) {
        const p = JSON.parse(raw) as { left?: number; right?: number };
        const w = {
          left: Math.min(560, Math.max(240, p.left ?? 330)),
          right: Math.min(620, Math.max(320, p.right ?? 430)),
        };
        queueMicrotask(() => setPaneW(w));
      }
    } catch {}
  }, []);
  const persistPanes = (w: { left: number; right: number }) => {
    try {
      localStorage.setItem("sqlide:pane-w", JSON.stringify(w));
    } catch {}
  };
  const dragPane =
    (side: "left" | "right") => (e: ReactPointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = paneW[side];
      let last = startW;
      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const w =
          side === "left"
            ? Math.min(560, Math.max(240, startW + dx))
            : Math.min(620, Math.max(320, startW - dx));
        last = w;
        setPaneW((p) => ({ ...p, [side]: w }));
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        persistPanes(
          side === "left"
            ? { left: last, right: paneW.right }
            : { left: paneW.left, right: last }
        );
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    };
  const resetPanes = () => {
    setPaneW({ left: 330, right: 430 });
    persistPanes({ left: 330, right: 430 });
  };
  const paneDivider = (side: "left" | "right") => (
    <div
      key={side}
      onPointerDown={dragPane(side)}
      onDoubleClick={resetPanes}
      title="Drag to resize · double-click to reset"
      className="hidden w-2 shrink-0 cursor-col-resize bg-white/10 transition-colors hover:bg-emerald-400/50 md:block"
    />
  );
  const [dLimit, setDLimit] = useState(50);
  /* optional WHERE filter */
  const [wCol, setWCol] = useState("");
  const [wOp, setWOp] = useState("=");
  const [wVal, setWVal] = useState("");
  const [wCol2, setWCol2] = useState("");
  const [wOp2, setWOp2] = useState("=");
  const [wJoin, setWJoin] = useState<"AND" | "OR">("AND");
  const [wVal2, setWVal2] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [err, setErr] = useState("");
  const [telemetry, setTelemetry] = useState<{ ms: number; rows: number } | null>(null);
  const [isPlan, setIsPlan] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const syncEditorScroll = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };
  const [verdict, setVerdict] = useState<"idle" | "pass" | "fail">("idle");
  const [live, setLive] = useState<LiveCheck | null>(null);
  const [syntaxErr, setSyntaxErr] = useState("");
  const [caseOutcome, setCaseOutcome] = useState<"tp" | "fp" | null>(null);
  /* live activity feed — every action streams into the results pane */
  interface FeedItem {
    id: number;
    time: string;
    kind: "run" | "ok" | "err" | "plan" | "data" | "sys";
    msg: string;
  }
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const feedId = useRef(0);
  const lastSynErr = useRef("");
  const logFeed = useCallback(
    (kind: FeedItem["kind"], msg: string) =>
    setFeed((p) =>
      [
        {
          id: ++feedId.current,
          time: new Date().toLocaleString(),
          kind,
          msg,
        },
        ...p,
      ].slice(0, 40)
    ),
    []
  );

  /* persist the activity feed across reloads (last 30 entries) */
  useEffect(() => {
    try {
      const raw = localStorage.getItem("sqlide:feed");
      if (raw) {
        const saved = JSON.parse(raw) as FeedItem[];
        if (Array.isArray(saved) && saved.length) {
          const items = saved.slice(0, 40);
          queueMicrotask(() => setFeed(items));
          feedId.current = Math.max(...saved.map((f) => f.id), 0);
        }
      }
    } catch {}
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem("sqlide:feed", JSON.stringify(feed.slice(0, 30)));
      } catch {}
    }, 600);
    return () => clearTimeout(t);
  }, [feed]);

  const [doneSteps, setDoneSteps] = useState<Set<string>>(new Set());
  const [sessionDoneLessons, setSessionDoneLessons] = useState<Set<string>>(new Set());
  const [sessionDoneChallenges, setSessionDoneChallenges] = useState<Set<string>>(new Set());
  const [showHint, setShowHint] = useState(false);
  /** set once the learner hits Run — unlocks the solution reveal and
   *  quiets live syntax noise until then */
  const [hasRun, setHasRun] = useState(false);
  /** lesson-complete celebration → signup/Pro modal (free users) */
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [showModel, setShowModel] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const stepIdx = sel.kind === "lesson" ? sel.step : 0;
  const lesson = sel.kind === "lesson" ? SQL_LESSONS[sel.idx] : null;
  const step = lesson ? lesson.steps[stepIdx] : null;
  const challenge = sel.kind === "challenge" ? SQL_CHALLENGES[sel.idx] : null;

  /* ---------- drafts + per-lesson step progress persist locally ---------- */

  const draftsRef = useRef<Record<string, string>>({});
  useEffect(() => {
    try {
      draftsRef.current = JSON.parse(
        localStorage.getItem("sqlide:drafts") || "{}"
      );
    } catch {}
  }, []);

  /** Stable key identifying what the editor is currently editing. */
  const draftKeyFor = (s: Sel): string => {
    if (s.kind === "lesson") {
      const l = SQL_LESSONS[s.idx];
      return l ? `L:${l.id}:${s.step}` : "";
    }
    if (s.kind === "challenge") {
      const c = SQL_CHALLENGES[s.idx];
      return c ? `C:${c.id}` : "";
    }
    return s.kind === "scratch" ? "S" : "";
  };
  const selDraftKey = draftKeyFor(sel);

  /* restore the draft for whatever was selected on load */
  const draftRestored = useRef(false);
  useEffect(() => {
    if (draftRestored.current || !selDraftKey) return;
    draftRestored.current = true;
    const d = draftsRef.current[selDraftKey];
    if (d) setSql(d);
  }, [selDraftKey]);

  /* autosave the editor contents per quest/step */
  useEffect(() => {
    if (!selDraftKey) return;
    const t = setTimeout(() => {
      draftsRef.current[selDraftKey] = sql;
      try {
        localStorage.setItem("sqlide:drafts", JSON.stringify(draftsRef.current));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [sql, selDraftKey]);

  /* completed checkpoint indices persist per lesson — load all once so
     switching lessons never races a save against a not-yet-loaded set */
  useEffect(() => {
    const all = new Set<string>();
    for (const l of SQL_LESSONS) {
      try {
        const raw = localStorage.getItem(`sqlide:steps:${l.id}`);
        if (raw)
          for (const i of JSON.parse(raw) as number[]) all.add(`${l.id}:${i}`);
      } catch {}
    }
    queueMicrotask(() => setDoneSteps(all));
  }, []);

  useEffect(() => {
    if (sel.kind !== "lesson" || !lesson) return;
    const idxs = [...doneSteps]
      .filter((k) => k.startsWith(`${lesson.id}:`))
      .map((k) => Number(k.split(":")[1]));
    try {
      localStorage.setItem(`sqlide:steps:${lesson.id}`, JSON.stringify(idxs));
    } catch {}
  }, [doneSteps, sel.kind, lesson]);

  /* model answer — run the step's reference query so learners can see
     the exact expected output as a table before writing their own */
  const expected = useMemo(() => {
    if (sel.kind !== "lesson" || !step?.referenceSql || !ready) return null;
    try {
      const res = dbObj?.exec(step.referenceSql);
      if (!res?.length) return null;
      return {
        columns: res[0].columns,
        values: res[0].values.slice(0, 12) as unknown[][],
        total: res[0].values.length,
      };
    } catch {
      return null;
    }
  }, [sel, step, dbObj, ready]);

  /* first-visit walkthrough — auto-open the guide once */
  useEffect(() => {
    if (!localStorage.getItem("sqlide:guide-seen")) {
      queueMicrotask(() => setShowGuide(true));
    }
  }, []);
  const closeGuide = () => {
    setShowGuide(false);
    localStorage.setItem("sqlide:guide-seen", "1");
  };

  const isLessonDone = (id: string) =>
    doneLessons.includes(id) || sessionDoneLessons.has(id);
  const isChallengeDone = (id: string) =>
    doneChallenges.includes(id) || sessionDoneChallenges.has(id);

  /* ---------- tier gating — Beginner → Intermediate → Advanced ---------- */

  const questDone = (id: string) => isLessonDone(id) || isChallengeDone(id);
  /** lower-tier IDE quests in the same module must all be cleared first */
  const tierLocked = (id: string) =>
    lowerTierPrereqs(id).some((p) => !questDone(p));
  const selItemId =
    sel.kind === "lesson" ? lesson?.id : sel.kind === "challenge" ? challenge?.id : null;
  const selTierLocked = !!selItemId && tierLocked(selItemId);

  /* ---------- sequential checkpoint access ---------- */

  const firstUndoneStep = lesson
    ? lesson.steps.findIndex((_, i) => !doneSteps.has(`${lesson.id}:${i}`))
    : -1;
  /** a step is reachable once every earlier step is done (or it's next up) */
  const stepReachable = (i: number) =>
    !lesson ||
    doneSteps.has(`${lesson.id}:${i}`) ||
    firstUndoneStep === -1 ||
    i === firstUndoneStep;

  /* ---------------- engine bootstrap ---------------- */

  const [engineNonce, setEngineNonce] = useState(0);
  const [engineSlow, setEngineSlow] = useState(false);

  const reloadEngine = () => {
    dbRef.current?.close();
    dbRef.current = null;
    setDbObj(null);
    setReady(false);
    setDbErr("");
    setEngineSlow(false);
    resetSqlEngine();
    setEngineNonce((n) => n + 1);
  };

  useEffect(() => {
    // if the WASM bundle hangs, surface a reload affordance after 12s
    const t = setTimeout(() => setEngineSlow(true), 12000);
    return () => clearTimeout(t);
  }, [engineNonce]);

  useEffect(() => {
    let dead = false;
    queueMicrotask(() => {
      setReady(false);
      setDbErr("");
    });
    (async () => {
      try {
        const SQL = await getSql();
        const db = new SQL.Database();

        db.run(
          "CREATE TABLE transactions (id INTEGER, ts TEXT, customer TEXT, counterparty TEXT, type TEXT, amount REAL, currency TEXT, channel TEXT, is_new_cp INTEGER)"
        );
        const stmt = db.prepare(
          "INSERT INTO transactions VALUES (?,?,?,?,?,?,?,?,?)"
        );
        for (const t of generate(SEED)) {
          stmt.run([
            t.id, fmtTs(t.ts), t.customer, t.counterparty, t.type,
            t.amount, t.currency, t.channel, t.isNewCp ? 1 : 0,
          ]);
        }
        stmt.free();

        db.run(
          "CREATE TABLE chain_transactions (tx_hash TEXT, block_number INTEGER, block_time TEXT, from_address TEXT, to_address TEXT, value REAL, token TEXT, chain TEXT)"
        );
        const cstmt = db.prepare(
          "INSERT INTO chain_transactions VALUES (?,?,?,?,?,?,?,?)"
        );
        for (const t of generateChain(SEED)) {
          cstmt.run([
            t.tx_hash, t.block_number, t.block_time, t.from_address,
            t.to_address, t.value, t.token, t.chain,
          ]);
        }
        cstmt.free();

        db.run(
          "CREATE TABLE contacts (id INTEGER, name TEXT, email TEXT, role TEXT, country TEXT)"
        );
        const pstmt = db.prepare(
          "INSERT INTO contacts VALUES (?,?,?,?,?)"
        );
        for (const c of CONTACTS) {
          pstmt.run([c.id, c.name, c.email, c.role, c.country]);
        }
        pstmt.free();

        db.run(
          "CREATE TABLE customers (name TEXT, kyc_tier TEXT, country TEXT, onboarded TEXT)"
        );
        const kstmt = db.prepare(
          "INSERT INTO customers VALUES (?,?,?,?)"
        );
        for (const c of CUSTOMERS_SEED) kstmt.run(c);
        kstmt.free();

        db.run(
          "CREATE TABLE sdn_list (name TEXT, entry_type TEXT, program TEXT, dob TEXT, pob TEXT, nationality TEXT)"
        );
        const sstmt = db.prepare(
          "INSERT INTO sdn_list VALUES (?,?,?,?,?,?)"
        );
        for (const s of SDN_SEED) sstmt.run(s);
        sstmt.free();

        db.run(
          "CREATE TABLE screening_applicants (id INTEGER, full_name TEXT, first_name TEXT, last_name TEXT, dob TEXT, nationality TEXT, applicant_type TEXT)"
        );
        const astmt = db.prepare(
          "INSERT INTO screening_applicants VALUES (?,?,?,?,?,?,?)"
        );
        for (const a of SCREENING_APPLICANTS)
          astmt.run([
            a.id, a.fullName, a.firstName, a.lastName, a.dob,
            a.nationality, a.applicantType,
          ]);
        astmt.free();

        db.run(
          "CREATE TABLE kyc_customers (id TEXT, name TEXT, customer_type TEXT, geography TEXT, country_risk TEXT, pep_status INTEGER, sanctions_flag INTEGER, adverse_media INTEGER, ownership_complexity INTEGER, cash_intensity INTEGER, cross_border INTEGER, activity_mismatch INTEGER, txn_spike INTEGER, profile_change INTEGER, kyc_complete INTEGER, monthly_turnover REAL)"
        );
        const ystmt = db.prepare(
          "INSERT INTO kyc_customers VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"
        );
        for (const c of generateKyc(SEED))
          ystmt.run([
            c.id, c.name, c.customerType, c.geography, c.countryRisk,
            c.pepStatus, c.sanctionsFlag, c.adverseMedia,
            c.ownershipComplexity, c.cashIntensity, c.crossBorder,
            c.activityMismatch, c.txnSpike, c.profileChange,
            c.kycComplete, c.monthlyTurnover,
          ]);
        ystmt.free();

        db.run(
          "CREATE TABLE ibm_trans (timestamp TEXT, from_bank TEXT, account TEXT, to_bank TEXT, account_to TEXT, amount_received REAL, receiving_currency TEXT, amount_paid REAL, payment_currency TEXT, payment_format TEXT, is_laundering INTEGER, pattern TEXT)"
        );
        const ismt = db.prepare(
          "INSERT INTO ibm_trans VALUES (?,?,?,?,?,?,?,?,?,?,?,?)"
        );
        for (const t of generateIbm(SEED))
          ismt.run([
            t.timestamp, t.fromBank, t.account, t.toBank, t.accountTo,
            t.amountReceived, t.receivingCurrency, t.amountPaid,
            t.paymentCurrency, t.paymentFormat, t.isLaundering, t.pattern,
          ]);
        ismt.free();

        db.run(
          "CREATE TABLE vessels (vessel_id TEXT, name TEXT, owner TEXT, sanctions_status TEXT)"
        );
        const vvstmt = db.prepare(
          "INSERT INTO vessels VALUES (?,?,?,?)"
        );
        for (const v of VESSEL_SEED)
          vvstmt.run([v.vesselId, v.name, v.owner, v.sanctionsStatus]);
        vvstmt.free();

        db.run(
          "CREATE TABLE port_calls (call_id INTEGER, vessel_id TEXT, voyage_date TEXT, port TEXT, country TEXT, flag_state TEXT, days_dark_before INTEGER, sts_transfer INTEGER)"
        );
        const pcstmt = db.prepare(
          "INSERT INTO port_calls VALUES (?,?,?,?,?,?,?,?)"
        );
        for (const c of generateVesselCalls(SEED))
          pcstmt.run([
            c.callId, c.vesselId, c.voyageDate, c.port, c.country,
            c.flagState, c.daysDarkBefore, c.stsTransfer,
          ]);
        pcstmt.free();

        db.run(
          "CREATE TABLE remit_agents (agent_id TEXT, name TEXT, country TEXT, license_status TEXT)"
        );
        const agstmt = db.prepare(
          "INSERT INTO remit_agents VALUES (?,?,?,?)"
        );
        for (const a of REMIT_AGENT_SEED)
          agstmt.run([a.agentId, a.name, a.country, a.licenseStatus]);
        agstmt.free();

        db.run(
          "CREATE TABLE remittances (remit_id INTEGER, sender TEXT, receiver TEXT, send_country TEXT, receive_country TEXT, amount_usd REAL, channel TEXT, send_date TEXT, settle_lag_days INTEGER, agent_id TEXT)"
        );
        const rmstmt = db.prepare(
          "INSERT INTO remittances VALUES (?,?,?,?,?,?,?,?,?,?)"
        );
        for (const r of generateRemittances(SEED))
          rmstmt.run([
            r.remitId, r.sender, r.receiver, r.sendCountry, r.receiveCountry,
            r.amountUsd, r.channel, r.sendDate, r.settleLagDays, r.agentId,
          ]);
        rmstmt.free();

        if (!dead) {
          dbRef.current = db;
          setDbObj(db);
          setReady(true);
        }
      } catch (e) {
        if (!dead) setDbErr(String(e));
      }
    })();
    return () => {
      dead = true;
    };
  }, [engineNonce]);

  /* ---------------- selection / step helpers ---------------- */

  /** Non-Pro users may only open the scratchpad and lesson 1. */
  const isLocked = (s: Sel) =>
    !pro && (s.kind === "challenge" || (s.kind === "lesson" && s.idx > 0));

  const pick = (s: Sel) => {
    if (isLocked(s)) return;
    if (s.kind === "lesson" || s.kind === "challenge") {
      const id =
        s.kind === "lesson" ? SQL_LESSONS[s.idx]?.id : SQL_CHALLENGES[s.idx]?.id;
      if (id && tierLocked(id)) return; // clear lower tiers first
    }
    setSel(s);
    setSql(draftsRef.current[draftKeyFor(s)] ?? "");
    setResult(null);
    setErr("");
    setVerdict("idle");
    setTelemetry(null);
    setLive(null);
    setShowHint(false);
    setShowModel(false);
    setIsPlan(false);
    setSyntaxErr("");
    setCaseOutcome(null);
    setHasRun(false);
  };

  const gotoStep = (i: number) => {
    if (sel.kind === "lesson" && stepReachable(i))
      pick({ kind: "lesson", idx: sel.idx, step: i });
  };

  const completeStep = () => {
    if (sel.kind !== "lesson" || !live?.goal || !lesson) return;
    const key = `${lesson.id}:${sel.step}`;
    setDoneSteps((p) => new Set(p).add(key));
    if (sel.step + 1 < lesson.steps.length) {
      // pick directly — doneSteps hasn't re-rendered yet, so gotoStep's
      // reachability guard would still see this step as undone
      pick({ kind: "lesson", idx: sel.idx, step: sel.step + 1 });
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
      setToast(`✓ Step ${sel.step + 1} cleared · +10 XP`);
      setTimeout(() => setToast(null), 2600);
    } else {
      setSessionDoneLessons((p) => new Set(p).add(lesson.id));
      logFeed("sys", `lesson complete: ${lesson.title}`);
      confetti({ particleCount: 120, spread: 75, origin: { y: 0.6 } });
      setToast(`🎉 ${lesson.title} complete · +100 XP`);
      setTimeout(() => setToast(null), 3200);
      // free users get the conversion moment once per lesson
      if (!pro) {
        try {
          const k = `sqlide:celebrated:${lesson.id}`;
          if (!localStorage.getItem(k)) {
            localStorage.setItem(k, "1");
            setCelebrate(lesson.title);
          }
        } catch {
          setCelebrate(lesson.title);
        }
      }
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "quiz", id: `sql-lesson/${lesson.id}` }),
      }).catch(() => {});
    }
  };

  /* ---------------- live lesson check (debounced) ---------------- */

  useEffect(() => {
    if (sel.kind !== "lesson" || !ready || !sql.trim() || !step) {
      queueMicrotask(() => setLive(null));
      return;
    }
    const t = setTimeout(() => {
      const db = dbRef.current;
      if (!db) return;
      try {
        const res = db.exec(sql);
        const r = primaryResult(res);
        if (!r) {
          setLive({ err: "Query produced no result set." });
          return;
        }
        if (step.check === "result" && step.referenceSql) {
          const exp = primaryResult(db.exec(step.referenceSql));
          const expNorm = normRows(exp?.values ?? []);
          const ok =
            r.columns.length === (exp?.columns.length ?? -1) &&
            normRows(r.values).length === expNorm.length &&
            normRows(r.values).every((v, i) => v === expNorm[i]);
          setLive({ goal: ok });
        } else {
          // "runs" steps: require a real table read — SELECT 1 alone must not pass
          const readsTable = /\bfrom\b/i.test(sql);
          setLive({
            goal: readsTable && r.values.length > 0,
            ...(readsTable
              ? {}
              : { hint: "Add a FROM clause — the query must read a table." }),
          });
        }
      } catch {
        // mid-typing SQL is usually incomplete — don't flash errors until
        // the learner has explicitly run the query at least once
        setLive(hasRun ? { err: "Syntax or runtime error — check the query." } : null);
      }
    }, 450);
    return () => clearTimeout(t);
  }, [sql, sel, ready, step, hasRun]);

  /* ---------------- realtime syntax check (EXPLAIN — never executes) ---------------- */

  useEffect(() => {
    if (!ready || !sql.trim()) {
      queueMicrotask(() => setSyntaxErr(""));
      return;
    }
    const t = setTimeout(() => {
      const db = dbRef.current;
      if (!db) return;
      try {
        db.exec(`EXPLAIN ${sql}`);
        setSyntaxErr("");
        lastSynErr.current = "";
      } catch (e) {
        const m = String(e).replace(/^Error:\s*/i, "");
        setSyntaxErr(m);
        if (m !== lastSynErr.current) {
          lastSynErr.current = m;
          logFeed("err", `live: ${m}`);
        }
      }
    }, 500);
    return () => clearTimeout(t);
  }, [sql, ready, logFeed]);

  /* ---------------- run query ---------------- */

  const run = () => {
    const db = dbRef.current;
    if (!db) {
      setErr("SQL engine is still loading — try again in a second.");
      return;
    }
    if (!sql.trim()) {
      setErr("Nothing to run — write a query in the editor first.");
      logFeed("err", "run clicked with an empty editor");
      return;
    }
    if (busy) return;
    setBusy(true);
    setHasRun(true);
    setErr("");
    setVerdict("idle");
    setResult(null);
    setTelemetry(null);
    setIsPlan(false);
    setSyntaxErr("");
    const ctx =
      sel.kind === "lesson" && lesson
        ? `L${sel.idx + 1}·S${sel.step + 1}`
        : sel.kind === "challenge" && challenge
          ? `SC${sel.idx + 1}`
          : "scratch";
    logFeed("run", `[${ctx}] ${sql.replace(/\s+/g, " ").trim().slice(0, 100)}`);
    try {
      const t0 = performance.now();
      const res = db.exec(sql);
      const ms = Math.max(1, Math.round(performance.now() - t0));
      const resultSets = res.filter((r) => r.columns.length > 0).length;
      if (resultSets > 1)
        logFeed("sys", `${resultSets} result sets — showing the last`);
      const got = primaryResult(res);
      if (!got || !got.values.length) {
        setTelemetry({ ms, rows: 0 });
        setResult({ columns: got?.columns ?? [], values: [] });
        setErr("Query ran but returned no rows.");
        logFeed("ok", `0 rows · ${ms}ms`);
        setBusy(false);
        return;
      }
      setTelemetry({ ms, rows: got.values.length });
      setResult({ columns: got.columns, values: got.values });
      logFeed("ok", `${got.values.length} rows · ${ms}ms`);
      if (window.innerWidth < 1024) setPane(2); // mobile: jump to results

      if (sel.kind === "challenge" && challenge) {
        const exp = primaryResult(db.exec(challenge.referenceSql));
        const gotNorm = normRows(got.values);
        const expNorm = normRows(exp?.values ?? []);
        const ok =
          got.columns.length === (exp?.columns.length ?? -1) &&
          gotNorm.length === expNorm.length &&
          gotNorm.every((r, i) => r === expNorm[i]);
        setVerdict(ok ? "pass" : "fail");
        logFeed(ok ? "ok" : "err", `verdict: ${ok ? "PASS" : "FAIL — result mismatch"}`);
        if (ok) {
          confetti({ particleCount: 160, spread: 90, origin: { y: 0.6 } });
          setToast(`🎯 Scenario solved · +150 XP`);
          setTimeout(() => setToast(null), 3200);
          setSessionDoneChallenges((p) => new Set(p).add(challenge.id));
          fetch("/api/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "quiz",
              id: `sql-challenge/${challenge.id}`,
            }),
          }).catch(() => {});
        }
      }
    } catch (e) {
      const m = String(e).replace(/^Error:\s*/i, "");
      setErr(m);
      logFeed("err", m);
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- data explorer ---------------- */

  const colsFor = (t: string) => importedCols[t] ?? TABLE_COLS[t] ?? [];
  const dataTables = TABLES.concat(
    Object.keys(importedCols).filter((t) => !(t in TABLE_COLS))
  );

  const switchDataTable = (t: string) => {
    setDTable(t);
    setDCols(colsFor(t));
    setWCol("");
    setWVal("");
    setWCol2("");
    setWVal2("");
  };

  const toggleDataCol = (c: string) =>
    setDCols((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  const DATA_OPS = ["=", "!=", ">", "<", ">=", "<=", "LIKE", "IN"];

  /** Render a filter value as a SQL literal (numbers stay bare, strings quoted). */
  const sqlLit = (raw: string, op: string) => {
    const v = raw.trim();
    if (!v) return "";
    if (op === "IN")
      return `(${v
        .split(",")
        .map((x) => {
          const t = x.trim();
          return /^-?\d+(\.\d+)?$/.test(t) ? t : `'${t.replace(/'/g, "''")}'`;
        })
        .join(", ")})`;
    if (op === "LIKE") return `'${v.replace(/'/g, "''")}'`;
    if (/^-?\d+(\.\d+)?$/.test(v)) return v;
    return `'${v.replace(/'/g, "''")}'`;
  };

  const buildWhere = () => {
    const parts: string[] = [];
    if (wCol && wVal.trim())
      parts.push(`${wCol} ${wOp} ${sqlLit(wVal, wOp)}`);
    if (wCol2 && wVal2.trim())
      parts.push(`${wCol2} ${wOp2} ${sqlLit(wVal2, wOp2)}`);
    if (!parts.length) return "";
    // join the two conditions if both exist
    return parts.length === 2
      ? ` WHERE ${parts[0]} ${wJoin} ${parts[1]}`
      : ` WHERE ${parts[0]}`;
  };

  const runData = () => {
    const db = dbRef.current;
    if (!db || busy || dCols.length === 0) return;
    const q = `SELECT ${dCols.join(", ")} FROM ${dTable}${buildWhere()} LIMIT ${Math.min(
      500,
      Math.max(1, dLimit || 50)
    )}`;
    setBusy(true);
    setErr("");
    setVerdict("idle");
    setIsPlan(false);
    logFeed("data", `explorer: ${q.slice(0, 110)}`);
    try {
      const t0 = performance.now();
      const res = db.exec(q);
      const ms = Math.max(1, Math.round(performance.now() - t0));
      const got = res[0];
      setTelemetry({ ms, rows: got?.values.length ?? 0 });
      setResult({
        columns: got?.columns ?? dCols,
        values: got?.values ?? [],
      });
      setSql(q); // mirror into the editor so learners see the generated SQL
      setTab("editor");
    } catch (e) {
      const m = String(e).replace(/^Error:\s*/i, "");
      setErr(m);
      logFeed("err", m);
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- CSV import — real data bridge ---------------- */

  /** RFC-4180-ish CSV parser: quoted fields, "" escapes, embedded commas/newlines. */
  const parseCsv = (text: string): string[][] => {
    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQ) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else inQ = false;
        } else field += c;
      } else if (c === '"') inQ = true;
      else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        field = "";
        if (row.some((f) => f.trim() !== "")) rows.push(row);
        row = [];
      } else field += c;
    }
    if (field !== "" || row.length) {
      row.push(field);
      if (row.some((f) => f.trim() !== "")) rows.push(row);
    }
    return rows;
  };

  const NUM_RE = /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/;
  const cleanIdent = (s: string, fallback: string) => {
    const v = s
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40);
    return /^[a-z_]/.test(v) ? v : `${fallback}_${v || "col"}`.slice(0, 40);
  };

  /** Load a CSV export (Dune, Cryo, TM extract…) as a queryable table. */
  const importCsv = async (file: File) => {
    const db = dbRef.current;
    if (!db || !ready) {
      setErr("Engine still loading — try the import again in a moment.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const rows = parseCsv(await file.text());
      if (rows.length < 2)
        throw new Error("CSV needs a header row plus at least one data row.");
      const seen = new Map<string, number>();
      const cols = rows[0].map((h, i) => {
        const c = cleanIdent(h, `col${i + 1}`) || `col${i + 1}`;
        const n = seen.get(c) ?? 0;
        seen.set(c, n + 1);
        return n ? `${c}_${n + 1}` : c;
      });
      const data = rows
        .slice(1)
        .filter((r) => r.some((c) => c.trim() !== ""))
        .slice(0, 2000);
      if (!data.length) throw new Error("No data rows found in the file.");
      // per-column type: REAL only if every non-empty value is numeric
      const types = cols.map((_, ci) => {
        const vals = data
          .map((r) => (r[ci] ?? "").trim())
          .filter((v) => v !== "");
        return vals.length && vals.every((v) => NUM_RE.test(v))
          ? "REAL"
          : "TEXT";
      });
      const tbl =
        cleanIdent(file.name.replace(/\.[^.]+$/, ""), "imported") || "imported";
      const qcol = (c: string) => `"${c}"`;
      db.run(`DROP TABLE IF EXISTS "${tbl}"`);
      db.run(
        `CREATE TABLE "${tbl}" (${cols.map((c, i) => `${qcol(c)} ${types[i]}`).join(", ")})`
      );
      for (let i = 0; i < data.length; i += 100) {
        const chunk = data.slice(i, i + 100);
        const values = chunk
          .map(
            (r) =>
              `(${cols
                .map((_, ci) => {
                  const v = (r[ci] ?? "").trim();
                  if (v === "") return "NULL";
                  if (types[ci] === "REAL" && NUM_RE.test(v)) return v;
                  return `'${v.replace(/'/g, "''")}'`;
                })
                .join(",")})`
          )
          .join(",");
        db.run(`INSERT INTO "${tbl}" (${cols.map(qcol).join(",")}) VALUES ${values}`);
      }
      setImportedCols((p) => ({ ...p, [tbl]: cols }));
      setDTable(tbl);
      setDCols(cols);
      setSql(`SELECT * FROM "${tbl}" LIMIT 20`);
      setTab("editor");
      setResult(null);
      logFeed(
        "data",
        `csv import: ${data.length} rows × ${cols.length} cols → table '${tbl}'`
      );
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
    } catch (e) {
      const m = `CSV import failed: ${String(e).replace(/^Error:\s*/i, "")}`;
      setErr(m);
      logFeed("err", m);
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- explain plan ---------------- */

  const explain = () => {
    const db = dbRef.current;
    if (!db || !sql.trim() || busy) return;
    setBusy(true);
    setErr("");
    setVerdict("idle");
    setIsPlan(true);
    logFeed("plan", "EXPLAIN QUERY PLAN");
    try {
      const t0 = performance.now();
      const res = db.exec(`EXPLAIN QUERY PLAN ${sql}`);
      const ms = Math.max(1, Math.round(performance.now() - t0));
      const got = res[0];
      setTelemetry({ ms, rows: got?.values.length ?? 0 });
      setResult({
        columns: got?.columns ?? ["id", "parent", "notused", "detail"],
        values: got?.values ?? [],
      });
      logFeed("plan", `${got?.values.length ?? 0} plan steps · ${ms}ms`);
    } catch (e) {
      setIsPlan(false);
      const m = String(e).replace(/^Error:\s*/i, "");
      setErr(m);
      logFeed("err", m);
    } finally {
      setBusy(false);
    }
  };

  /* SAR narrative draft — generated from the graded investigation */
  const buildSar = () => {
    if (!challenge || sel.kind !== "challenge") return "";
    const rows = result?.values.length ?? 0;
    const sev = SEVERITIES[sel.idx % 3];
    const meta = DATASET_META[challenge.dataset];
    return `SUSPICIOUS ACTIVITY REPORT — DRAFT (not yet filed)
Alert: ALERT-${1040 + sel.idx} | Severity: ${sev} | Source: ${meta.source} engine
Typology: ${meta.typology}
Investigation: analyst ran investigative SQL against the ${meta.table}; query returned ${rows} matching record(s).
Findings: ${challenge.explain}
Recommended action: escalate to MLRO for STR filing within regulatory timelines. Preserve the query text and result export as audit evidence.`;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sql, sel, busy, ready]);

  /* ---------------- render ---------------- */

  const totalItems = SQL_LESSONS.length + SQL_CHALLENGES.length;
  // Free preview = lesson 1 only; the counter should reflect what the
  // current plan can actually complete, not the full catalogue.
  const accessibleItems = pro ? totalItems : 1;
  const doneCount =
    SQL_LESSONS.filter((l) => isLessonDone(l.id)).length +
    SQL_CHALLENGES.filter((c) => isChallengeDone(c.id)).length;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#0a0f1a] shadow-2xl">
      <style>{TOKEN_CSS}</style>
      {/* IDE top strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0d1322] px-4 py-2.5">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono font-semibold uppercase tracking-widest text-emerald-400">
            AML/KYC SQL IDE
          </span>
          <span className="hidden text-slate-500 sm:inline">/</span>
          <span className="hidden text-slate-400 sm:inline">
            {sel.kind === "lesson" && lesson
              ? `Lesson: ${lesson.title}`
              : sel.kind === "challenge" && challenge
                ? `Scenario: ${challenge.title}`
                : "Scratchpad"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {rankLabel && (
            <span
              title="Analyst rank — earned XP across the SQL track"
              className="hidden rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 sm:inline"
            >
              {rankLabel}
            </span>
          )}
          {!pro && (
            <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
              FREE PREVIEW
            </span>
          )}
          <div
            className="flex items-center gap-1"
            title={
              pro
                ? "Hands-on items completed"
                : `Free preview — Pro unlocks all ${totalItems} lessons & scenarios — up next: ${[
                    ...SQL_LESSONS.slice(1, 3).map((l) => l.title),
                    ...SQL_CHALLENGES.slice(0, 2).map((c) => c.title),
                  ].join(" · ")}`
            }
          >
            {Array.from({ length: accessibleItems }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 w-5 rounded-full ${
                  i < Math.min(doneCount, accessibleItems)
                    ? "bg-emerald-500"
                    : "bg-slate-700"
                }`}
              />
            ))}
          </div>
          <span className="font-mono text-[10px] text-slate-500">
            {Math.min(doneCount, accessibleItems)}/{accessibleItems}
            {!pro && (
              <span className="text-slate-600"> · Pro: {totalItems}</span>
            )}
          </span>
          <button
            onClick={() => setShowGuide(true)}
            title="How this IDE works — guided walkthrough"
            className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 font-mono text-[11px] font-bold text-slate-400 transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
          >
            ?
          </button>
        </div>
      </div>

      <div
        className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row"
        style={
          {
            "--sql-lw": `${paneW.left}px`,
            "--sql-rw": `${paneW.right}px`,
          } as CSSProperties
        }
      >
        {/* mobile/tablet pane slider — one pane at a time below lg */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0d1322] px-3 py-2 md:hidden">
          <button
            onClick={() => setPane((pane + PANES.length - 1) % PANES.length)}
            aria-label="Previous pane"
            className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10"
          >
            ←
          </button>
          <div className="flex items-center gap-1">
            {PANES.map((p, i) => (
              <button
                key={p}
                onClick={() => setPane(i)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  pane === i
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            onClick={() => setPane((pane + 1) % PANES.length)}
            aria-label="Next pane"
            className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10"
          >
            →
          </button>
        </div>
        <p className="border-b border-white/10 bg-[#0d1322] px-3 pb-1.5 text-[9px] text-slate-600 md:hidden">
          Three panes — Curriculum · Editor · Results. Slide or tap to switch.
        </p>

        {/* ---------- left: curriculum sidebar ---------- */}
        <aside
          className={`${
            pane === 0 ? "min-h-0 flex-1" : "hidden "
          }w-full shrink-0 overflow-y-auto border-b border-white/10 bg-[#0d1322] p-4 md:block md:w-[var(--sql-lw)] md:flex-none md:border-b-0 md:border-r`}
        >
          {/* section header — mirrors the mockup's "SECTION n OF m" block */}
          <div className="rounded-lg border border-white/10 bg-[#090e1a] p-3">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
              <span className="text-emerald-400">
                {sel.kind === "lesson" && lesson
                  ? `Lesson ${sel.idx + 1} of ${SQL_LESSONS.length}`
                  : sel.kind === "challenge" && challenge
                    ? `Scenario ${sel.idx + 1} of ${SQL_CHALLENGES.length}`
                    : "Free scratchpad"}
              </span>
              <span className="text-slate-400">
                {sel.kind === "lesson" && lesson
                  ? `${Math.round((lesson.steps.filter((_, i) => doneSteps.has(`${lesson.id}:${i}`)).length / lesson.steps.length) * 100)}%`
                  : sel.kind === "challenge" && challenge
                    ? isChallengeDone(challenge.id) ? "100%" : "0%"
                    : "—"}
              </span>
            </div>
            <p className="mt-1 text-xs font-bold leading-snug text-slate-100">
              {sel.kind === "lesson" && lesson
                ? lesson.title
                : sel.kind === "challenge" && challenge
                  ? challenge.title
                  : "Query all three tables freely"}
            </p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{
                  width:
                    sel.kind === "lesson" && lesson
                      ? `${(lesson.steps.filter((_, i) => doneSteps.has(`${lesson.id}:${i}`)).length / lesson.steps.length) * 100}%`
                      : sel.kind === "challenge" && challenge
                        ? isChallengeDone(challenge.id) ? "100%" : "0%"
                        : "0%",
                }}
              />
            </div>
          </div>
          {selTierLocked && selItemId && (
            <p className="mt-2 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-[10px] leading-4 text-amber-200">
              🔒 {TIER_META[questTierOf(selItemId) ?? "advanced"].label} quest
              — clear the Beginner/Intermediate quests in &quot;
              {questModuleOf(selItemId)?.title ?? "this module"}&quot; first.
            </p>
          )}
          <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Curriculum
          </p>
          <div className="mt-3 space-y-1">
            <button
              onClick={() => pick({ kind: "scratch" })}
              className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                sel.kind === "scratch"
                  ? "border-emerald-400/60 bg-emerald-400/10 text-slate-100"
                  : "border-white/10 text-slate-400 hover:border-emerald-400/40 hover:text-slate-200"
              }`}
            >
              <span className="font-semibold">Scratchpad</span>
              <span className="mt-0.5 block text-[10px] text-slate-500">
                free query on all three tables
              </span>
            </button>
            <p className="px-1 pt-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Lessons
            </p>
            {SQL_LESSONS.map((l, i) => {
              const done = isLessonDone(l.id);
              const active = sel.kind === "lesson" && sel.idx === i;
              const proLocked = isLocked({ kind: "lesson", idx: i, step: 0 });
              const tLocked = !done && tierLocked(l.id);
              const locked = proLocked || tLocked;
              const tier = questTierOf(l.id);
              const tierMeta = tier ? TIER_META[tier] : null;
              return (
                <button
                  key={l.id}
                  onClick={() => pick({ kind: "lesson", idx: i, step: 0 })}
                  disabled={locked}
                  title={
                    tLocked
                      ? `${tierMeta?.label} quest — clear the lower tiers in "${questModuleOf(l.id)?.title ?? "this module"}" first`
                      : proLocked
                        ? "Pro — unlock with upgrade"
                        : undefined
                  }
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? "border-emerald-400/60 bg-emerald-400/10 text-slate-100"
                      : locked
                        ? "cursor-not-allowed border-white/5 text-slate-600"
                        : "border-white/10 text-slate-400 hover:border-emerald-400/40 hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                      done
                        ? "bg-emerald-400 text-zinc-950"
                        : active
                          ? "border border-emerald-400 text-emerald-300"
                          : locked
                            ? "border border-slate-700 text-slate-600"
                            : "border border-slate-600 text-slate-500"
                    }`}
                  >
                    {done ? "✓" : locked ? "🔒" : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{l.title}</span>
                    <span className="block text-[10px] text-slate-500">
                      {l.steps.length} steps
                      {tierMeta && (
                        <span
                          className={`ml-1.5 rounded-full border px-1.5 py-px font-mono text-[8px] font-bold uppercase tracking-wider ${tierMeta.chip}`}
                        >
                          {tierMeta.short}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
            <p className="px-1 pt-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Scenarios
            </p>
            {SQL_CHALLENGES.map((c, i) => {
              const done = isChallengeDone(c.id);
              const active = sel.kind === "challenge" && sel.idx === i;
              const proLocked = isLocked({ kind: "challenge", idx: i });
              const tLocked = !done && tierLocked(c.id);
              const locked = proLocked || tLocked;
              const tier = questTierOf(c.id);
              const tierMeta = tier ? TIER_META[tier] : null;
              return (
                <button
                  key={c.id}
                  onClick={() => pick({ kind: "challenge", idx: i })}
                  disabled={locked}
                  title={
                    tLocked
                      ? `${tierMeta?.label} quest — clear the lower tiers in "${questModuleOf(c.id)?.title ?? "this module"}" first`
                      : proLocked
                        ? "Pro — unlock with upgrade"
                        : undefined
                  }
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? "border-emerald-400/60 bg-emerald-400/10 text-slate-100"
                      : locked
                        ? "cursor-not-allowed border-white/5 text-slate-600"
                        : "border-white/10 text-slate-400 hover:border-emerald-400/40 hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                      done
                        ? "bg-emerald-400 text-zinc-950"
                        : active
                          ? "border border-emerald-400 text-emerald-300"
                          : locked
                            ? "border border-slate-700 text-slate-600"
                            : "border border-slate-600 text-slate-500"
                    }`}
                  >
                    {done ? "✓" : locked ? "🔒" : "?"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{c.title}</span>
                    <span className="block text-[10px] text-slate-500">
                      {DATASET_META[c.dataset].tag}
                      {tierMeta && (
                        <span
                          className={`ml-1.5 rounded-full border px-1.5 py-px font-mono text-[8px] font-bold uppercase tracking-wider ${tierMeta.chip}`}
                        >
                          {tierMeta.short}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* current item detail — Codecademy-style lesson pane */}
          <div className="mt-4 border-t border-white/10 pt-4">
            {sel.kind === "lesson" && lesson && step && (
              <div>
                {/* lesson header */}
                <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                    Lesson {sel.idx + 1} of {SQL_LESSONS.length} ·{" "}
                    {lesson.table.replace("_", " ")} table
                  </p>
                  <h3 className="mt-1 text-sm font-bold leading-snug text-slate-100">
                    {lesson.title}
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-slate-400">
                    {lesson.blurb}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-slate-500">
                    {lesson.steps.length} checkpoints · ~
                    {Math.max(1, lesson.steps.length * 2)} min
                  </p>
                </div>

                {/* concept guide — Codecademy-style: learn the idea before the drill */}
                {lesson.guide && (
                  <div className="mt-2 rounded-lg border border-sky-400/20 bg-sky-400/5 p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-300">
                      Concept
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-300">
                      {lesson.guide.concept}
                    </p>
                    <pre className="mt-2 overflow-x-auto rounded border border-white/10 bg-[#080b12] p-2 font-mono text-[10px] leading-4 text-emerald-300">
                      {lesson.guide.syntax}
                    </pre>
                    <p className="mt-1.5 text-[10px] leading-4 text-slate-500">
                      AML example — {lesson.guide.example}
                    </p>
                  </div>
                )}


                {/* checkpoint navigation lives in the stepper at the foot of
                    the results pane — no duplicate controls here */}
              </div>
            )}

            {sel.kind === "challenge" && challenge && (
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  Scenario {sel.idx + 1} of {SQL_CHALLENGES.length} ·{" "}
                  {DATASET_META[challenge.dataset].table}
                </p>
                <h3 className="mt-1 text-sm font-bold text-slate-100">
                  {challenge.title}
                </h3>
                {/* TM alert card — the work item an analyst actually picks up */}
                <div className="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/5 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-rose-300">
                      🚨 ALERT-{1040 + sel.idx}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                        SEVERITIES[sel.idx % 3] === "HIGH"
                          ? "bg-rose-500/20 text-rose-300"
                          : SEVERITIES[sel.idx % 3] === "MEDIUM"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-slate-500/20 text-slate-300"
                      }`}
                    >
                      {SEVERITIES[sel.idx % 3]}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] leading-4 text-slate-400">
                    Flagged: {CHALLENGE_FLAGS[challenge.id] ?? "Anomalous activity pattern"}
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] text-slate-600">
                    source: {DATASET_META[challenge.dataset].source} · rule auto-generated
                  </p>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {challenge.scenario}
                </p>
                <p className="mt-2 text-xs font-medium leading-5 text-slate-200">
                  {challenge.prompt}
                </p>
                {isChallengeDone(challenge.id) && verdict !== "pass" && (
                  <p className="mt-2 text-[11px] font-medium text-emerald-400">
                    ✓ Solved — replay to practice again.
                  </p>
                )}
                {/* action for this section */}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={run}
                    disabled={!ready || busy}
                    className="rounded-md bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy ? "Checking…" : "Run query to check"}
                  </button>
                  <button
                    onClick={() => setShowHint((v) => !v)}
                    className="text-[11px] font-medium text-emerald-400/80 hover:text-emerald-300"
                  >
                    {showHint ? "Hide hint" : "Hint"}
                  </button>
                </div>
                {showHint && challenge.hint && (
                  <p className="mt-2 rounded-md border border-amber-400/30 bg-amber-400/10 p-2.5 text-[11px] leading-5 text-amber-200">
                    💡 {challenge.hint}
                  </p>
                )}
              </div>
            )}

            {sel.kind === "scratch" && (
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  Scratchpad
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  Query any of the four tables freely —{" "}
                  <code className="rounded bg-white/10 px-1 font-mono text-[10px] text-slate-200">
                    transactions
                  </code>
                  ,{" "}
                  <code className="rounded bg-white/10 px-1 font-mono text-[10px] text-slate-200">
                    chain_transactions
                  </code>
                  ,{" "}
                  <code className="rounded bg-white/10 px-1 font-mono text-[10px] text-slate-200">
                    contacts
                  </code>
                  ,{" "}
                  <code className="rounded bg-white/10 px-1 font-mono text-[10px] text-slate-200">
                    customers
                  </code>
                  . Open the Schema tab for columns — try joining{" "}
                  <code className="rounded bg-white/10 px-1 font-mono text-[10px] text-slate-200">
                    transactions
                  </code>{" "}
                  to{" "}
                  <code className="rounded bg-white/10 px-1 font-mono text-[10px] text-slate-200">
                    customers
                  </code>{" "}
                  on customer = name.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[
                    "SELECT * FROM transactions LIMIT 10",
                    "SELECT type, COUNT(*) AS n FROM transactions GROUP BY type",
                    "SELECT chain, COUNT(*) AS txns FROM chain_transactions GROUP BY chain",
                    "SELECT * FROM contacts WHERE country = 'Germany'",
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => setSql(q)}
                      className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-slate-400 transition-colors hover:border-emerald-400/40 hover:text-emerald-300"
                    >
                      {q.length > 44 ? q.slice(0, 44) + "…" : q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
        {paneDivider("left")}

        {/* ---------- center: editor ---------- */}
        <section
          className={`${
            pane === 1 ? "" : "hidden "
          }flex min-h-0 min-w-0 flex-1 flex-col border-b border-white/10 md:flex md:border-b-0 md:border-r`}
        >
          {/* tabs */}
          <div className="flex items-center gap-1 border-b border-white/10 bg-[#0d1322] px-2 pt-1">
            {(
              [
                [
                  "editor",
                  sel.kind === "lesson" && lesson
                    ? `${lesson.id}.sql`
                    : sel.kind === "challenge" && challenge
                      ? `${challenge.id}.sql`
                      : "scratchpad.sql",
                ],
                ["schema", "schema.sql"],
                ["data", "data explorer"],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-t-md border-x border-t px-3 py-1.5 font-mono text-[11px] transition-colors ${
                  tab === t
                    ? "border-white/10 bg-[#0a0f1a] text-slate-200"
                    : "border-transparent text-slate-500 hover:text-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
            <span className="ml-auto hidden pr-2 font-mono text-[10px] text-slate-600 sm:inline">
              SQLite · in-browser
            </span>
          </div>

          {/* error alert — pinned under the tabs so failures are
              impossible to miss, regardless of which pane is visible */}
          {err && (
            <div className="flex items-start gap-2 border-b border-rose-500/30 bg-rose-500/10 px-4 py-2">
              <span className="mt-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-rose-300">
                Error
              </span>
              <p className="flex-1 text-[11px] leading-4 text-rose-200">
                {err}
              </p>
              <button
                onClick={() => setErr("")}
                className="px-1 text-xs text-rose-300/70 transition-colors hover:text-rose-200"
                title="Dismiss"
              >
                ✕
              </button>
            </div>
          )}

          {tab === "data" ? (
            /* ---------- interactive data explorer ---------- */
            <div className="flex-1 space-y-4 overflow-auto bg-[#090d16] p-4">
              {/* TM rule presets — one click loads a monitoring query */}
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  ⚡ TM rule presets — or start from a monitoring query
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TM_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => {
                        setSql(p.sql);
                        setTab("editor");
                      }}
                      title={p.sql}
                      className="rounded-md border border-emerald-400/30 bg-emerald-400/5 px-2.5 py-1 text-[10px] font-medium text-emerald-300 transition-colors hover:bg-emerald-400/15"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* real-data bridge — import a CSV export as a queryable table */}
              <div className="rounded-lg border border-violet-400/25 bg-violet-400/5 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-violet-300">
                      🌐 Real data — import a CSV export
                    </p>
                    <p className="mt-0.5 text-[10px] leading-4 text-slate-500">
                      Dune, Cryo or any TM extract loads as a table you can query —
                      e.g. run structuring detection on actual chain transfers.
                    </p>
                  </div>
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={!ready || busy}
                    className="rounded-md border border-violet-400/40 bg-violet-400/10 px-3 py-1.5 text-[11px] font-bold text-violet-200 transition-colors hover:bg-violet-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy ? "Importing…" : "Import CSV"}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void importCsv(f);
                      e.target.value = "";
                    }}
                  />
                </div>
              </div>

              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  1 · Pick a table
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {dataTables.map((t) => (
                    <button
                      key={t}
                      onClick={() => switchDataTable(t)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                        dTable === t
                          ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300"
                          : "border-white/10 text-slate-400 hover:border-emerald-400/40 hover:text-slate-200"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  2 · Pick columns
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {colsFor(dTable).map((c) => {
                    const on = dCols.includes(c);
                    return (
                      <button
                        key={c}
                        onClick={() => toggleDataCol(c)}
                        className={`rounded-md border px-2 py-1.5 text-left font-mono text-[11px] transition-colors ${
                          on
                            ? "border-sky-400/50 bg-sky-400/10 text-sky-300"
                            : "border-white/10 text-slate-500 hover:border-white/25 hover:text-slate-300"
                        }`}
                      >
                        {on ? "☑" : "☐"} {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* optional WHERE filter — two conditions with AND/OR */}
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  3 · Filter (optional)
                </p>
                <div className="mt-2 space-y-1.5">
                  {(
                    [
                      [wCol, setWCol, wOp, setWOp, wVal, setWVal, "cond 1"],
                      [wCol2, setWCol2, wOp2, setWOp2, wVal2, setWVal2, "cond 2"],
                    ] as const
                  ).map(([col, setCol, op, setOp, val, setVal, tag], ci) => (
                    <div key={tag} className="flex flex-wrap items-center gap-1.5">
                      {ci === 1 && (
                        <select
                          value={wJoin}
                          onChange={(e) => setWJoin(e.target.value as "AND" | "OR")}
                          className="rounded-md border border-white/10 bg-[#0b111e] px-1.5 py-1.5 font-mono text-[10px] text-slate-300 outline-none"
                        >
                          <option value="AND">AND</option>
                          <option value="OR">OR</option>
                        </select>
                      )}
                      {ci === 0 && (
                        <span className="w-11 font-mono text-[9px] text-slate-600">
                          WHERE
                        </span>
                      )}
                      <select
                        value={col}
                        onChange={(e) => setCol(e.target.value)}
                        className="rounded-md border border-white/10 bg-[#0b111e] px-1.5 py-1.5 font-mono text-[10px] text-slate-300 outline-none"
                      >
                        <option value="">column…</option>
                        {colsFor(dTable).map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <select
                        value={op}
                        onChange={(e) => setOp(e.target.value)}
                        className="rounded-md border border-white/10 bg-[#0b111e] px-1.5 py-1.5 font-mono text-[10px] text-slate-300 outline-none"
                      >
                        {DATA_OPS.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                      <input
                        value={val}
                        onChange={(e) => setVal(e.target.value)}
                        placeholder={op === "IN" ? "a, b, c" : op === "LIKE" ? "%text%" : "value"}
                        className="w-32 rounded-md border border-white/10 bg-[#0b111e] px-2 py-1.5 font-mono text-[10px] text-slate-200 outline-none placeholder:text-slate-600 focus:border-emerald-400/50"
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-1.5 text-[9px] text-slate-600">
                  Tip: LIKE needs % wildcards · IN takes comma-separated values ·
                  numbers can stay unquoted.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    4 · Rows
                  </p>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={dLimit}
                    onChange={(e) => setDLimit(Number(e.target.value))}
                    className="mt-1 w-24 rounded-md border border-white/10 bg-[#0b111e] px-2 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-emerald-400/50"
                  />
                </div>
                <button
                  onClick={runData}
                  disabled={!ready || busy || dCols.length === 0}
                  className="mt-4 flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all hover:bg-emerald-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  {busy ? "Running…" : "Preview data"}
                </button>
                <p className="mt-4 max-w-[220px] text-[10px] leading-4 text-slate-500">
                  Runs a real{" "}
                  <code className="font-mono text-slate-400">SELECT</code>{" "}
                  against the in-browser dataset and drops the generated SQL into
                  the editor.
                </p>
              </div>
            </div>
          ) : tab === "schema" ? (
            <pre className="flex-1 overflow-auto bg-[#090d16] p-4 font-mono text-[12px] leading-6 text-slate-300">
              {SCHEMA_TXT}
            </pre>
          ) : (
            <>
              {/* editor: line-number gutter + syntax-highlighted code under a
                  transparent textarea (caret stays visible, text is the highlight) */}
              <div className="flex min-h-[220px] flex-1 overflow-hidden bg-[#090d16] font-mono text-[13px] leading-6">
                <div
                  ref={gutterRef}
                  className="w-11 shrink-0 select-none overflow-hidden border-r border-slate-900 bg-[#080b12] py-3 pl-2 pr-2 text-right font-mono text-xs leading-6 text-slate-600"
                >
                  {Array.from({ length: Math.max(1, sql.split("\n").length) }).map(
                    (_, i) => (
                      <div key={i}>{i + 1}</div>
                    )
                  )}
                </div>
                <div className="relative flex-1 overflow-hidden">
                  {/* realtime bug notify — syntax errors as you type */}
                  {syntaxErr && tab === "editor" && (
                    <div className="absolute right-2 top-2 z-20 max-w-[80%] rounded-md border border-rose-500/40 bg-rose-950/90 px-2.5 py-1.5 text-[10px] leading-4 text-rose-200 shadow-lg backdrop-blur">
                      <span className="font-bold">⚠ {syntaxErr}</span>
                    </div>
                  )}
                  <pre
                    ref={preRef}
                    aria-hidden
                    className="absolute inset-0 overflow-auto whitespace-pre p-3 text-slate-200"
                    dangerouslySetInnerHTML={{ __html: highlightSql(sql) }}
                  />
                  <textarea
                    ref={taRef}
                    value={sql}
                    onChange={(e) => setSql(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key !== "Tab") return;
                      e.preventDefault();
                      const t = e.currentTarget;
                      const s = t.selectionStart;
                      const en = t.selectionEnd;
                      if (e.shiftKey) {
                        // dedent: strip up to 2 leading spaces per selected line
                        const ls = sql.lastIndexOf("\n", s - 1) + 1;
                        const le = sql.indexOf("\n", en);
                        const end = le === -1 ? sql.length : le;
                        const dedented = sql
                          .slice(ls, end)
                          .replace(/^( {1,2})/gm, "");
                        setSql(sql.slice(0, ls) + dedented + sql.slice(end));
                        requestAnimationFrame(() => {
                          t.selectionStart = s;
                          t.selectionEnd = s;
                        });
                        return;
                      }
                      setSql(sql.slice(0, s) + "  " + sql.slice(en));
                      requestAnimationFrame(() => {
                        t.selectionStart = t.selectionEnd = s + 2;
                      });
                    }}
                    onScroll={syncEditorScroll}
                    spellCheck={false}
                    wrap="off"
                    placeholder={
                      sel.kind === "lesson" && step?.hint
                        ? `-- ${step.hint}\nSELECT ...`
                        : "SELECT ..."
                    }
                    className="absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 font-mono text-[13px] leading-6 text-transparent caret-emerald-300 outline-none selection:bg-emerald-500/30 placeholder:text-slate-600"
                  />
                </div>
              </div>
              {/* console bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0b111e] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <button
                    onClick={run}
                    disabled={!ready || busy}
                    className="flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all hover:bg-emerald-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    {busy ? "Running…" : "Run Query"}
                    <span className="ml-1 rounded bg-emerald-600/40 px-1 py-0.5 font-mono text-[10px] font-normal opacity-75">
                      ⌘↵
                    </span>
                  </button>
                  <button
                    onClick={explain}
                    disabled={!ready || busy || !sql.trim()}
                    title="EXPLAIN QUERY PLAN — see how SQLite will execute this"
                    className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Explain Plan
                  </button>
                  <button
                    onClick={() => {
                      setSql("");
                      setErr("");
                      logFeed("sys", "editor reset to blank");
                    }}
                    disabled={!sql.trim()}
                    title="Clear the editor back to a blank slate"
                    className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Reset
                  </button>
                  {sel.kind === "lesson" && step && live?.goal && (
                    <button
                      onClick={completeStep}
                      className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      Complete step →
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400">
                  {telemetry && (
                    <>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        {telemetry.ms}ms
                      </span>
                      <span className="text-slate-600">•</span>
                      <span>{telemetry.rows} rows</span>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
        {paneDivider("right")}

        {/* ---------- right: results ---------- */}
        <section
          className={`${
            pane === 2 ? "flex-1" : "hidden "
          }flex min-h-0 w-full shrink-0 flex-col overflow-y-auto bg-[#0b101c] md:flex md:flex-none md:w-[var(--sql-rw)]`}
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0d1322] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                {isPlan ? "Query Plan" : "Query Results"}
              </span>
              {result && (
                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  {result.values.length} {isPlan ? "steps" : "rows"}
                </span>
              )}
            </div>
            {result && result.values.length > 0 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    navigator.clipboard
                      ?.writeText(JSON.stringify({ columns: result.columns, rows: result.values }, null, 2))
                      .catch(() => {});
                    logFeed("sys", "copied results as JSON");
                  }}
                  title="Copy results as JSON"
                  className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
                <button
                  onClick={() => {
                    downloadCsv(result.columns, result.values);
                    logFeed("sys", "exported results as CSV");
                  }}
                  title="Export results as CSV"
                  className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* mission strip — context label only; the task text lives in the
              curriculum pane so this column stays dedicated to output */}
          <div className="flex shrink-0 items-center gap-2 border-b border-amber-400/20 bg-amber-400/5 px-4 py-1.5">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-300">
              {sel.kind === "lesson" && lesson
                ? `Mission · ${lesson.title} · step ${sel.step + 1}/${lesson.steps.length}`
                : sel.kind === "challenge" && challenge
                  ? `Mission · Scenario ${sel.idx + 1} — ${challenge.title}`
                  : "Mission · Scratchpad"}
            </span>
            <span className="ml-auto font-mono text-[9px] text-amber-200/50">
              {sel.kind === "lesson" && lesson
                ? lesson.table.replace("_", " ")
                : sel.kind === "challenge" && challenge
                  ? DATASET_META[challenge.dataset].table
                  : "all tables"}
            </span>
          </div>

          {/* live activity feed — every action streams here */}
          {feed.length > 0 && (
            <div className="shrink-0 border-b border-white/10 bg-[#0a0f1a]">
              <p className="px-4 pt-1.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-slate-500">
                ⚡ Activity feed
              </p>
              <div className="max-h-24 overflow-auto px-4 py-1 font-mono text-[10px] leading-[18px]">
                {feed.map((f) => (
                  <div key={f.id} className="flex items-baseline gap-2">
                    <span className="shrink-0 text-slate-600">{f.time}</span>
                    <span
                      className={`w-11 shrink-0 font-bold ${
                        f.kind === "run"
                          ? "text-sky-400"
                          : f.kind === "ok"
                            ? "text-emerald-400"
                            : f.kind === "err"
                              ? "text-rose-400"
                              : f.kind === "plan"
                                ? "text-violet-400"
                                : f.kind === "data"
                                  ? "text-amber-400"
                                  : "text-slate-400"
                      }`}
                    >
                      {f.kind === "run"
                        ? "▶ RUN"
                        : f.kind === "ok"
                          ? "✓ OK"
                          : f.kind === "err"
                            ? "✗ ERR"
                            : f.kind === "plan"
                              ? "◇ PLAN"
                              : f.kind === "data"
                                ? "▦ DATA"
                                : "● SYS"}
                    </span>
                    <span className="truncate text-slate-400">{f.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-auto">
            {err && (
              <p className="m-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs leading-5 text-rose-300">
                {err}
              </p>
            )}
            {!result && !err && (
              <p className="m-4 text-xs leading-5 text-slate-500">
                {sel.kind === "lesson" && step?.hint
                  ? `Try: ${step.hint}`
                  : "Write a query and hit Run — or pick a lesson/scenario on the left."}
              </p>
            )}
            {result && (
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 bg-[#090d16]">
                    {result.columns.map((c) => (
                      <th
                        key={c}
                        className="px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono text-[11px]">
                  {result.values.slice(0, 200).map((row, i) => (
                    <tr key={i} className="hover:bg-white/5">
                      {row.map((v, j) => (
                        <td key={j} className="max-w-[160px] truncate px-3 py-2 text-slate-300">
                          {v === null ? (
                            <span className="text-slate-600">NULL</span>
                          ) : (
                            String(v)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {result && result.values.length > 200 && (
              <p className="px-4 py-2 text-[10px] text-slate-500">
                showing first 200 of {result.values.length} rows
              </p>
            )}
          </div>

          {/* status card */}
          <div className="border-t border-white/10 bg-[#0a0f1c] p-4">
            {sel.kind === "lesson" && lesson && step && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Expected result — step {sel.step + 1} of{" "}
                  {lesson?.steps.length}
                </p>
                {expected && (
                  <div className="rounded-md border border-sky-400/25 bg-sky-400/5">
                    <button
                      onClick={() => setShowModel((v) => !v)}
                      className="flex w-full items-center justify-between px-2.5 py-1.5 text-left"
                    >
                      <span className="font-mono text-[9px] font-semibold uppercase tracking-widest text-sky-300">
                        Model result · {expected.total} row
                        {expected.total === 1 ? "" : "s"}
                      </span>
                      <span className="text-[10px] text-sky-300/70">
                        {showModel ? "hide ▴" : "peek ▾"}
                      </span>
                    </button>
                    {showModel && (
                      <div className="max-h-44 overflow-auto border-t border-sky-400/15">
                        <table className="w-full text-left font-mono text-[10px]">
                          <thead className="sticky top-0 bg-[#0a1424]">
                            <tr>
                              {expected.columns.map((c) => (
                                <th
                                  key={c}
                                  className="border-b border-white/10 px-2 py-1 font-semibold text-sky-300"
                                >
                                  {c}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {expected.values.map((r, ri) => (
                              <tr key={ri} className="border-b border-white/5">
                                {r.map((v, ci) => (
                                  <td
                                    key={ci}
                                    className="max-w-40 truncate px-2 py-1 text-slate-300"
                                  >
                                    {v === null ? (
                                      <span className="text-slate-600">NULL</span>
                                    ) : (
                                      String(v)
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {expected.total > expected.values.length && (
                          <p className="px-2 py-1 text-[9px] text-slate-500">
                            +{expected.total - expected.values.length} more rows —
                            your grid shows the full set
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {live?.err && (
                  <p className="text-[11px] text-amber-300">{live.err}</p>
                )}
                {live?.hint && !live.goal && (
                  <p className="text-[11px] text-slate-500">{live.hint}</p>
                )}
                {live?.goal ? (
                  <div className="rounded-md border border-emerald-500/40 bg-emerald-500/15 p-2.5">
                    <p className="text-[11px] font-bold text-emerald-300">
                      ✓ Checkpoint {sel.step + 1}/{lesson.steps.length} passed!
                    </p>
                    <button
                      onClick={completeStep}
                      className="mt-1.5 rounded-md bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 transition-colors hover:bg-emerald-400"
                    >
                      {sel.step + 1 < lesson.steps.length
                        ? "Continue to next checkpoint →"
                        : "Finish lesson →"}
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Live-checking your query as you type…
                  </p>
                )}
                {showHint === false && step.hint && (
                  <button
                    onClick={() => setShowHint(true)}
                    className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300"
                  >
                    Need a hint? →
                  </button>
                )}
                {showHint && step.hint && (
                  <p className="rounded-md border border-amber-400/30 bg-amber-400/10 p-2 text-[11px] leading-5 text-amber-200">
                    💡 {step.hint}
                  </p>
                )}
                {/* Get Unstuck — last resort: reveal the reference query.
                    Hidden until the learner asks for a hint or has run at
                    least one query, so it can't be clicked as a shortcut. */}
                {step.referenceSql && (showHint || hasRun) && (
                  <button
                    onClick={() => {
                      setSql(step.referenceSql!);
                      setShowHint(false);
                      logFeed("sys", "solution revealed — study it, then try variations");
                    }}
                    className="text-[11px] font-medium text-slate-500 underline decoration-dotted underline-offset-2 transition-colors hover:text-slate-300"
                  >
                    Completely stuck? View solution →
                  </button>
                )}
              </div>
            )}

            {sel.kind === "challenge" && challenge && (
              <div className="space-y-2.5">
                {/* compliance commentary card — mirrors the IDE mockup's
                    "PMLA Typology Match Analysis" panel */}
                <div className="rounded-lg border border-white/10 bg-[#070b13] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-200">
                      <svg className="h-3.5 w-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      Typology Match Analysis
                    </span>
                    <span className="rounded border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 font-mono text-[9px] text-rose-400">
                      {DATASET_META[challenge.dataset].typology}
                    </span>
                  </div>

                  {verdict === "idle" && (
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Run your query — it&apos;s checked against the reference
                      result set row-for-row.
                    </p>
                  )}
                  {verdict === "pass" && (
                    <p className="mt-2 text-xs leading-5 text-slate-300">
                      {challenge.explain}
                    </p>
                  )}
                  {verdict === "fail" && (
                    <p className="mt-2 text-xs leading-5 text-rose-300">
                      Not quite — {result?.values.length ?? 0} rows vs expected.
                      Re-check filters, joins and aggregates, then run again.
                    </p>
                  )}

                  {/* analyst debrief — what a real investigator does next */}
                  <div className="mt-2.5 space-y-1 rounded border border-white/10 bg-slate-900/80 p-2.5 text-[11px] text-slate-400">
                    <div className="font-medium text-slate-300">
                      {verdict === "pass"
                        ? "Case notes — what a real analyst writes next:"
                        : "Recommended next step:"}
                    </div>
                    {verdict === "pass" ? (
                      <ul className="list-inside list-disc space-y-0.5">
                        {DATASET_META[challenge.dataset].caseNotes.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ul>
                    ) : (
                      <div>
                        Adjust the WHERE/GROUP BY/HAVING clauses to match the
                        typology, then re-run.
                      </div>
                    )}
                  </div>

                  {/* action row */}
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                    <button
                      onClick={() =>
                        navigator.clipboard?.writeText(sql).catch(() => {})
                      }
                      className="text-[11px] font-medium text-slate-400 transition-colors hover:text-slate-200"
                    >
                      Copy query
                    </button>
                    <div className="flex items-center gap-2">
                      {sel.idx + 1 < SQL_CHALLENGES.length &&
                        !isLocked({ kind: "challenge", idx: sel.idx + 1 }) && (
                          <button
                            onClick={() =>
                              pick({ kind: "challenge", idx: sel.idx + 1 })
                            }
                            className="rounded bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 shadow transition-colors hover:bg-emerald-400"
                          >
                            Next scenario →
                          </button>
                        )}
                    </div>
                  </div>
                </div>

                {/* case outcome — file a verdict like a real investigator */}
                {verdict === "pass" && !caseOutcome && (
                  <div className="rounded-lg border border-white/10 bg-[#070b13] p-3">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Case outcome
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        onClick={() => setCaseOutcome("tp")}
                        className="rounded-md bg-rose-500/90 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-rose-400"
                      >
                        True Positive — escalate
                      </button>
                      <button
                        onClick={() => setCaseOutcome("fp")}
                        className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition-colors hover:bg-slate-700"
                      >
                        False Positive — close
                      </button>
                    </div>
                  </div>
                )}
                {caseOutcome === "fp" && (
                  <p className="rounded-md border border-slate-700 bg-slate-800/60 p-2.5 text-[11px] text-slate-400">
                    Case closed as false positive — alert suppressed, activity
                    logged for QA sampling. Good instinct: verify before you
                    escalate.
                  </p>
                )}
                {caseOutcome === "tp" && challenge && (
                  <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-300">
                        SAR draft — ready to file
                      </p>
                      <button
                        onClick={() =>
                          navigator.clipboard
                            ?.writeText(buildSar())
                            .catch(() => {})
                        }
                        className="rounded border border-rose-500/40 px-2 py-0.5 text-[10px] font-semibold text-rose-300 hover:bg-rose-500/10"
                      >
                        Copy
                      </button>
                    </div>
                    <pre className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap rounded border border-white/10 bg-[#070b13] p-2.5 font-mono text-[10px] leading-4 text-slate-300">
                      {buildSar()}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {sel.kind === "scratch" && (
              <p className="text-[11px] leading-5 text-slate-500">
                Free exploration — nothing is graded here. Try the Schema tab,
                then attempt a lesson or scenario from the left.
              </p>
            )}
          </div>

          {/* checkpoints — task list lives at the foot of the results column */}
          {sel.kind === "lesson" && lesson && (
            <div className="max-h-56 shrink-0 overflow-y-auto border-t border-white/10 bg-[#0a0f1c] px-4 py-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Checkpoints · step {sel.step + 1}/{lesson.steps.length}
              </p>
              <ol className="mt-2 list-none space-y-2">
                  {lesson.steps.map((s, i) => {
                    const d = doneSteps.has(`${lesson.id}:${i}`);
                    const current = i === sel.step;
                    const reachable = stepReachable(i);
                    return (
                      <li
                        key={i}
                        className={`rounded-lg border p-2.5 transition-colors ${
                          current
                            ? "border-emerald-400/50 bg-emerald-400/10 ring-1 ring-emerald-400/30"
                            : "border-white/10 bg-white/[0.02]"
                        } ${reachable ? "" : "opacity-50"}`}
                      >
                        <button
                          onClick={() => gotoStep(i)}
                          disabled={!reachable}
                          title={
                            reachable
                              ? undefined
                              : "Clear the earlier checkpoints first"
                          }
                          className="flex w-full items-start gap-2 text-left disabled:cursor-not-allowed"
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                              d
                                ? "bg-emerald-400 text-zinc-950"
                                : current
                                  ? "border border-emerald-400 text-emerald-300"
                                  : "border border-slate-600 text-slate-500"
                            }`}
                          >
                            {d ? "✓" : i + 1}
                          </span>
                          <span
                            className={`text-[11px] leading-5 ${
                              current ? "text-slate-100" : "text-slate-400"
                            }`}
                          >
                            {s.instruction}
                          </span>
                        </button>
                        {current && !d && (
                          <p className="mt-1.5 flex items-center gap-1.5 pl-6 font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-300">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            </span>
                            Active task — your queries answer this checkpoint
                          </p>
                        )}
                        {/* per-checkpoint action */}
                        {current && (
                          <div className="mt-2 flex items-center gap-2 pl-6">
                            {d ? (
                              <span className="text-[10px] font-medium text-emerald-400">
                                ✓ Complete
                              </span>
                            ) : live?.goal ? (
                              <button
                                onClick={completeStep}
                                className="rounded bg-emerald-500 px-2.5 py-1 text-[10px] font-bold text-slate-950 transition-colors hover:bg-emerald-400"
                              >
                                Complete checkpoint
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-500">
                                Write the query, then it checks itself
                              </span>
                            )}
                            {s.hint && (
                              <button
                                onClick={() => setShowHint((v) => !v)}
                                className="text-[10px] font-medium text-emerald-400/80 hover:text-emerald-300"
                              >
                                {showHint ? "Hide hint" : "Hint"}
                              </button>
                            )}
                          </div>
                        )}
                        {current && showHint && s.hint && (
                          <p className="mt-1.5 rounded border border-amber-400/30 bg-amber-400/10 p-2 pl-6 text-[10px] leading-4 text-amber-200">
                            💡 {s.hint}
                          </p>
                        )}
                      </li>
                    );
                  })}
              </ol>
            </div>
          )}
        </section>
      </div>

      {!ready && !dbErr && (
        <div className="flex items-center justify-center gap-3 border-t border-white/10 bg-[#0a0f1a] px-4 py-1.5 text-center font-mono text-[10px] text-slate-500">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
          SQLite engine loading — you can keep typing
          {engineSlow && (
            <button
              onClick={reloadEngine}
              className="rounded border border-white/15 px-1.5 py-0.5 text-[9px] text-slate-400 transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
              title="Re-fetch the SQL engine"
            >
              Reload engine
            </button>
          )}
        </div>
      )}
      {dbErr && (
        <div className="flex items-center justify-center gap-3 border-t border-white/10 bg-[#0a0f1a] px-4 py-3 text-center text-xs text-rose-400">
          <span>SQL engine failed to load: {dbErr}</span>
          <button
            onClick={reloadEngine}
            className="rounded-md border border-rose-400/40 bg-rose-400/10 px-2.5 py-1 text-[10px] font-semibold text-rose-300 transition-colors hover:bg-rose-400/20"
          >
            Reload SQL Engine
          </button>
        </div>
      )}

      {/* lesson-complete conversion modal — free users only, once per lesson */}
      {celebrate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setCelebrate(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-emerald-400/40 bg-[#0d1322] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-3xl">🎉</p>
            <h3 className="mt-2 text-lg font-bold text-slate-100">
              You mastered {celebrate}!
            </h3>
            <p className="mt-2 text-[12px] leading-5 text-slate-400">
              Create a free account to save your XP and progress across
              devices — or unlock the rest of the SQL track and 15 real AML
              alert scenarios with Pro.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href="/signup"
                className="rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-emerald-300"
              >
                Create free account →
              </a>
              <a
                href="/pricing"
                className="rounded-lg border border-emerald-400/40 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/10"
              >
                Unlock all lessons + AML scenarios — Pro
              </a>
              <button
                onClick={() => setCelebrate(null)}
                className="mt-1 text-[11px] text-slate-500 transition-colors hover:text-slate-300"
              >
                Keep practicing free
              </button>
            </div>
          </div>
        </div>
      )}

      {/* XP / completion toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce rounded-xl border border-emerald-400/50 bg-[#0d1322] px-4 py-2.5 font-mono text-[11px] font-bold text-emerald-300 shadow-2xl">
          {toast}
        </div>
      )}

      {/* ---------- guided walkthrough ---------- */}
      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeGuide}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-emerald-400/30 bg-[#0d1322] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  Guided walkthrough
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-100">
                  SQL for AML — what it is & how to use it
                </h2>
              </div>
              <button
                onClick={closeGuide}
                className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-5 text-[13px] leading-6 text-slate-300">
              {/* what this module is */}
              <section>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                  What this is
                </h3>
                <p className="mt-2 text-slate-400">
                  A hands-on SQL workspace built for AML/KYC analysts. Instead of
                  slides, you query <strong className="text-slate-200">realistic
                  transaction-monitoring tables</strong> — customer ledgers,
                  KYC records and on-chain transfers — the same shapes you&apos;ll
                  meet in a bank&apos;s alert queue or a Dune dashboard.
                </p>
                <p className="mt-2 text-slate-400">
                  <strong className="text-slate-200">8 guided lessons</strong> take
                  you from <code className="rounded bg-white/10 px-1 text-emerald-300">SELECT</code> to
                  JOINs, window functions and CTEs. <strong className="text-slate-200">15 AML
                  scenarios</strong> then drop you into live investigations —
                  structuring sweeps, peel chains, mixer exposure — where a
                  correct query earns a SAR-ready verdict. Everything runs
                  locally in your browser; nothing you type leaves the page.
                </p>
              </section>

              {/* the core loop */}
              <section>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
                  The loop — every lesson & scenario follows this
                </h3>
                <ol className="mt-2 list-none space-y-2">
                  {[
                    ["Pick a mission", "Left pane: Lessons are guided checkpoints; Scenarios are alert investigations; Scratchpad is free exploration."],
                    ["Read the goal", "Each checkpoint states its objective. In the Results pane, open the Model result table to see the exact expected output before you write anything."],
                    ["Write SQL", "The editor highlights keywords as you type and live-checks syntax — red toasts flag errors before you even hit Run."],
                    ["Run & compare", "⌘↵ or Run Query. The Mission pane shows your rows, timing, the activity feed, and whether your output matches the goal."],
                    ["Complete", "When the live check matches, Complete checkpoint arms → confetti, progress, and XP on the quest map."],
                  ].map(([t, d], i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 font-mono text-[10px] font-bold text-emerald-300">
                        {i + 1}
                      </span>
                      <span>
                        <span className="font-semibold text-slate-100">{t}.</span>{" "}
                        <span className="text-slate-400">{d}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>

              {/* scenarios */}
              <section>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-300">
                  Scenario flow — real TM work
                </h3>
                <ol className="mt-2 list-none space-y-2">
                  {[
                    "An alert card opens with ID, severity and the rule that fired — this is your case file.",
                    "Investigate with SQL until your query reproduces the expected result set — the verdict card grades PASS/FAIL live.",
                    "On PASS, file the outcome: True Positive generates a copy-ready SAR draft; False Positive closes the case.",
                  ].map((d, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="mt-0.5 font-mono text-[10px] font-bold text-rose-300">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-slate-400">{d}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {/* power tools */}
              <section>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-300">
                  Power tools in the Editor pane
                </h3>
                <ul className="mt-2 space-y-1.5 text-slate-400">
                  <li>· <span className="text-slate-200">Data explorer</span> — pick a table, columns and filters; it writes real SQL into the editor for you.</li>
                  <li>· <span className="text-slate-200">TM presets</span> — one-click monitoring queries (structuring sweep, peel-chain tracer, mixer exposure…).</li>
                  <li>· <span className="text-slate-200">Explain Plan</span> — see how SQLite will execute your query, step by step.</li>
                  <li>· <span className="text-slate-200">Exports</span> — copy results as JSON or download CSV from the Results header.</li>
                  <li>· <span className="text-slate-200">Activity feed</span> — every run, error, plan and export streams in with timestamps and the task that prompted it.</li>
                  <li>· <span className="text-slate-200">Schema tab</span> — all four tables and their columns at a glance.</li>
                </ul>
              </section>

              {/* hands-on first steps */}
              <section>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-violet-300">
                  Your first 10 minutes — hands on
                </h3>
                <ol className="mt-2 list-none space-y-2">
                  {[
                    ["Run the starter query", "In Lesson 1, type SELECT * FROM contacts; and hit ⌘↵ (or Run Query). You&apos;ll see the real contacts table — this is what every query starts from."],
                    ["Peek at the model answer", "Open the Model result tab in Results to see the expected output for the current checkpoint — compare it to yours, row by row."],
                    ["Get unstuck the smart way", "Stuck? Hint first, model table second, reference queries in Data explorer presets last. The goal is reps, not copying."],
                    ["Try a real investigation", "When Lesson 1 clicks, open a Scenario from the left pane — each one is a transaction-monitoring alert you must query your way out of."],
                  ].map(([t, d], i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-400/15 font-mono text-[10px] font-bold text-violet-300">
                        {i + 1}
                      </span>
                      <span>
                        <span className="font-semibold text-slate-100">{t}.</span>{" "}
                        <span className="text-slate-400">{d}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>

              <p className="rounded-lg border border-emerald-400/25 bg-emerald-400/5 p-3 text-[12px] leading-5 text-emerald-100/90">
                <span className="font-semibold">Pro tip:</span> stuck on a
                checkpoint? Reveal the Hint first, peek at the Model result
                table second, and only then look at the reference-style
                queries in the Data explorer presets. Real analysts iterate —
                so should you.
              </p>
            </div>

            <button
              onClick={closeGuide}
              className="mt-6 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              Got it — start querying
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
