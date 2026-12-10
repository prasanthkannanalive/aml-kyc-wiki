// Quest-map structure for the SQL track — modules, items, XP values and
// Beginner/Intermediate/Advanced tiers. Shared by /sql (quest map) and
// /sql/ide (tier gating) so both always agree.

export type ItemKind = "lesson" | "challenge" | "tool" | "final";
export type SqlTier = "beginner" | "intermediate" | "advanced";

export interface ModuleItemRef {
  kind: ItemKind;
  id: string;
  tier: SqlTier;
}

export interface ModuleDef {
  id: string;
  title: string;
  blurb: string;
  items: ModuleItemRef[];
}

export const ITEM_XP: Record<ItemKind, number> = {
  lesson: 100,
  challenge: 150,
  tool: 50,
  final: 300,
};

export const TIER_ORDER: Record<SqlTier, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

export const TIER_META: Record<
  SqlTier,
  { label: string; short: string; dot: string; chip: string }
> = {
  beginner: {
    label: "Beginner",
    short: "Beg",
    dot: "bg-emerald-400",
    chip: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  },
  intermediate: {
    label: "Intermediate",
    short: "Int",
    dot: "bg-sky-400",
    chip: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  },
  advanced: {
    label: "Advanced",
    short: "Adv",
    dot: "bg-rose-400",
    chip: "border-rose-400/40 bg-rose-400/10 text-rose-300",
  },
};

export const MODULES: ModuleDef[] = [
  {
    id: "boot",
    title: "Boot Camp — First Queries",
    blurb: "SELECT, WHERE, ORDER BY — the queries every AML report starts with.",
    items: [
      { kind: "lesson", id: "select-intro", tier: "beginner" },
      { kind: "lesson", id: "filter-sort", tier: "beginner" },
      { kind: "challenge", id: "volume-by-customer", tier: "intermediate" },
      { kind: "challenge", id: "structuring-band", tier: "advanced" },
    ],
  },
  {
    id: "aggregate",
    title: "Aggregate & Detect",
    blurb: "GROUP BY, HAVING, velocity — turn raw rows into typology signals.",
    items: [
      { kind: "lesson", id: "first-aggregates", tier: "beginner" },
      { kind: "lesson", id: "cte-monitoring", tier: "beginner" },
      { kind: "challenge", id: "repeat-structurer", tier: "intermediate" },
      { kind: "challenge", id: "velocity-day", tier: "intermediate" },
      { kind: "challenge", id: "round-layering", tier: "intermediate" },
      { kind: "challenge", id: "new-counterparty", tier: "advanced" },
      { kind: "challenge", id: "same-day-burst", tier: "advanced" },
    ],
  },
  {
    id: "kyc",
    title: "KYC Context & Windows",
    blurb:
      "JOIN money to identity; window functions for streaks and running totals.",
    items: [
      { kind: "lesson", id: "joins-kyc", tier: "beginner" },
      { kind: "lesson", id: "window-velocity", tier: "intermediate" },
      { kind: "challenge", id: "kyc-tier-exposure", tier: "intermediate" },
      { kind: "challenge", id: "nightly-batch", tier: "advanced" },
    ],
  },
  {
    id: "onchain",
    title: "On-Chain Investigator",
    blurb:
      "DuneSQL dialect, peel chains, mixers, fan-in — real chain forensics.",
    items: [
      { kind: "lesson", id: "onchain-basics", tier: "beginner" },
      { kind: "lesson", id: "onchain-dune-sql", tier: "beginner" },
      { kind: "challenge", id: "chain-usdc-movers", tier: "beginner" },
      { kind: "challenge", id: "chain-peel-trace", tier: "intermediate" },
      { kind: "challenge", id: "chain-mixer-exposure", tier: "intermediate" },
      { kind: "challenge", id: "chain-dormant-wake", tier: "advanced" },
      { kind: "challenge", id: "chain-exchange-inflow", tier: "advanced" },
      { kind: "challenge", id: "chain-fanin-aggregation", tier: "advanced" },
    ],
  },
  {
    id: "labs",
    title: "Screening, KYC & Field Labs",
    blurb:
      "Real-world datasets — OFAC-style name screening, EDD risk files, the IBM laundering benchmark, vessel AIS evasion and hawala remittance flows.",
    items: [
      { kind: "challenge", id: "screen-surname-sweep", tier: "beginner" },
      { kind: "challenge", id: "screen-dob-confirm", tier: "beginner" },
      { kind: "challenge", id: "screen-false-positives", tier: "intermediate" },
      { kind: "challenge", id: "screen-entity-exposure", tier: "intermediate" },
      { kind: "challenge", id: "screen-program-map", tier: "advanced" },
      { kind: "challenge", id: "kyc-edd-queue", tier: "beginner" },
      { kind: "challenge", id: "kyc-incomplete-cdd", tier: "intermediate" },
      { kind: "challenge", id: "kyc-pep-geography", tier: "beginner" },
      { kind: "challenge", id: "kyc-sanctions-adverse-priority", tier: "intermediate" },
      { kind: "challenge", id: "kyc-risk-band-census", tier: "advanced" },
      { kind: "challenge", id: "ibm-pattern-census", tier: "beginner" },
      { kind: "challenge", id: "ibm-laundering-accounts", tier: "intermediate" },
      { kind: "challenge", id: "ibm-fanin-detect", tier: "intermediate" },
      { kind: "challenge", id: "ibm-cross-currency", tier: "advanced" },
      { kind: "challenge", id: "ibm-stacking-window", tier: "advanced" },
      { kind: "challenge", id: "vessel-dark-activity", tier: "intermediate" },
      { kind: "challenge", id: "vessel-flag-hop", tier: "intermediate" },
      { kind: "challenge", id: "vessel-sanctioned-port", tier: "advanced" },
      { kind: "challenge", id: "vessel-sts-dark", tier: "advanced" },
      { kind: "challenge", id: "hawala-unlicensed-volume", tier: "beginner" },
      { kind: "challenge", id: "hawala-subthreshold", tier: "intermediate" },
      { kind: "challenge", id: "hawala-fast-settle", tier: "intermediate" },
      { kind: "challenge", id: "hawala-funnel", tier: "advanced" },
    ],
  },
  {
    id: "regtool",
    title: "Regulatory & Tooling Gaps",
    blurb:
      "The non-SQL knowledge JDs screen for — open each resource to close the gap.",
    items: [
      { kind: "tool", id: "fatf-foundation", tier: "beginner" },
      { kind: "tool", id: "travel-rule", tier: "beginner" },
      { kind: "tool", id: "sar-drafting", tier: "intermediate" },
      { kind: "tool", id: "chain-analytics-tools", tier: "intermediate" },
      { kind: "tool", id: "cert-prep", tier: "advanced" },
    ],
  },
  {
    id: "capstone",
    title: "Capstone — Final Assessment",
    blurb: "Prove it end-to-end across every section of the track.",
    items: [{ kind: "final", id: "final", tier: "advanced" }],
  },
];

const ITEM_INDEX = new Map<string, { mod: ModuleDef; ref: ModuleItemRef }>();
for (const mod of MODULES)
  for (const ref of mod.items) ITEM_INDEX.set(ref.id, { mod, ref });

export function questModuleOf(id: string): ModuleDef | undefined {
  return ITEM_INDEX.get(id)?.mod;
}

export function questTierOf(id: string): SqlTier | undefined {
  return ITEM_INDEX.get(id)?.ref.tier;
}

/** Ids of IDE-doable quests (lessons + scenarios) in the same module that
 *  sit at a lower tier than `id`. Used for tier gating — tools and the
 *  capstone are excluded since they aren't completed inside the IDE. */
export function lowerTierPrereqs(id: string): string[] {
  const entry = ITEM_INDEX.get(id);
  if (!entry) return [];
  const myRank = TIER_ORDER[entry.ref.tier];
  return entry.mod.items
    .filter(
      (r) =>
        (r.kind === "lesson" || r.kind === "challenge") &&
        TIER_ORDER[r.tier] < myRank
    )
    .map((r) => r.id);
}
