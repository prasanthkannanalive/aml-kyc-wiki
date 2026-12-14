// Exercise datasets for the in-browser Excel lab (/excel-lab).
// Each exercise seeds a worksheet and defines checked tasks — the learner
// builds real formulas in the grid and the lab verifies the results.

import { numToCol } from "@/lib/excel-engine";

export type TaskExpect =
  | { kind: "num"; value: number; tol?: number }
  | { kind: "text"; value: string }
  | { kind: "bool"; value: boolean }
  | { kind: "nonempty" };

export interface ExcelTask {
  id: string;
  prompt: string;
  cell: string;
  /** when true the cell must contain a formula (starts with =) */
  requireFormula?: boolean;
  expect: TaskExpect;
}

export interface ExcelExercise {
  id: string;
  module: number;
  title: string;
  chapter: string;
  minutes: number;
  xp: number;
  brief: string;
  steps: string[];
  /** seed cells — keys are A1 addresses, values are literal text/numbers */
  data: Record<string, string>;
  tasks: ExcelTask[];
}

/** Build a row-major grid: rows[i][j] → column j (A=0), starting at startRow. */
function grid(
  rows: (string | number)[][],
  startRow = 1,
  startCol = 0
): Record<string, string> {
  const out: Record<string, string> = {};
  rows.forEach((row, ri) => {
    row.forEach((v, ci) => {
      if (v === null || v === undefined) return;
      out[`${numToCol(startCol + ci + 1)}${startRow + ri}`] = String(v);
    });
  });
  return out;
}

/* Shared transaction register — the lab's running example.
   A Date · B Ref · C Customer · D Channel · E Amount · F Status · G Analyst · H Segment */
const REGISTER_HEADER = ["Date", "Ref", "Customer", "Channel", "Amount", "Status", "Analyst", "Segment"];
const REGISTER: (string | number)[][] = [
  ["2026-11-02", "TXN-9001", "Northwind Ltd", "Wire", 12400.5, "Settled", "A.Rao", "Corporate"],
  ["2026-11-03", "TXN-9002", "Bluepeak Retail", "ACH", 845, "Settled", "M.Diaz", "Retail"],
  ["2026-11-04", "TXN-9003", "Kaveri Foods", "Wire", 5600.25, "Flagged", "S.Patel", "SME"],
  ["2026-11-05", "TXN-9004", "Orbit Travel", "Card", 132.75, "Settled", "J.Kim", "Retail"],
  ["2026-11-06", "TXN-9005", "Helix Crypto", "Crypto", 9800, "Settled", "A.Rao", "Corporate"],
  ["2026-11-07", "TXN-9006", "Bright Smiles", "ACH", 2140, "Returned", "", "SME"],
  ["2026-11-08", "TXN-9007", "Northwind Ltd", "Wire", 7300, "Settled", "S.Patel", "Corporate"],
  ["2026-11-09", "TXN-9008", "Urban Cycle", "Card", 96.4, "Settled", "J.Kim", "Retail"],
  ["2026-11-10", "TXN-9009", "Kaveri Foods", "Wire", 15200, "Flagged", "A.Rao", "SME"],
  ["2026-11-11", "TXN-9010", "Bluepeak Retail", "ACH", 430.1, "Settled", "M.Diaz", "Retail"],
  ["2026-11-12", "TXN-9011", "Helix Crypto", "Crypto", 2750.6, "Settled", "S.Patel", "Corporate"],
  ["2026-11-13", "TXN-9012", "Orbit Travel", "Card", 58.99, "Returned", "J.Kim", "Retail"],
];

const RATINGS_HEADER = ["Customer", "Segment", "Rating"];
const RATINGS: (string | number)[][] = [
  ["Northwind Ltd", "Corporate", "High"],
  ["Bluepeak Retail", "Retail", "Low"],
  ["Kaveri Foods", "SME", "Medium"],
  ["Orbit Travel", "Retail", "Medium"],
  ["Helix Crypto", "Corporate", "High"],
  ["Bright Smiles", "SME", "Medium"],
];

function registerData(extra: Record<string, string> = {}): Record<string, string> {
  return { ...grid([REGISTER_HEADER, ...REGISTER]), ...extra };
}

export const EXCEL_EXERCISES: ExcelExercise[] = [
  /* ---------- Module 1 — clean data ---------- */
  {
    id: "xl-clean",
    module: 1,
    title: "The inherited workbook",
    chapter: "1.3",
    minutes: 8,
    xp: 60,
    brief:
      "A processor left you a register where Amount is a mess — currency symbols, thousands separators, stray spaces, one word, one blank. Build a clean numeric column they could actually SUM.",
    steps: [
      "Column J is headed 'Clean amount'. In J2 enter =IF(E2=\"\",\"\",IFERROR(VALUE(E2),\"Review\")).",
      "Copy the formula down J2:J11 (select J2, drag the fill handle).",
      "Check the flagged cells: the blank stays blank, 'pending' becomes Review.",
    ],
    data: {
      ...grid([
        ["Date", "Ref", "Customer", "Channel", "Amount", "Status"],
        ["2026-11-02", "TXN-1001", "Northwind Ltd", "Wire", "'$1,240.50", "Settled"],
        ["2026-11-03", "TXN-1002", "Bluepeak Retail", "ACH", "' 980 ", "Settled"],
        ["2026-11-04", "TXN-1003", "Kaveri Foods", "Wire", "'2,015", "Settled"],
        ["2026-11-05", "TXN-1004", "Orbit Travel", "Card", "'450.75", "Settled"],
        ["2026-11-06", "TXN-1005", "Helix Crypto", "Crypto", "'pending", "Flagged"],
        ["2026-11-07", "TXN-1006", "Bright Smiles", "ACH", "'1,020.00", "Settled"],
        ["2026-11-08", "TXN-1007", "Urban Cycle", "Card", "", "Settled"],
        ["2026-11-09", "TXN-1008", "Urban Cycle", "Card", "'88.10", "Settled"],
        ["2026-11-10", "TXN-1009", "Northwind Ltd", "Wire", "'3,300", "Settled"],
        ["2026-11-11", "TXN-1010", "Kaveri Foods", "Wire", "'N/A", "Returned"],
      ]),
      J1: "Clean amount",
    },
    tasks: [
      { id: "t1", prompt: "J2 shows the first cleaned amount as a number", cell: "J2", requireFormula: true, expect: { kind: "num", value: 1240.5 } },
      { id: "t2", prompt: "J3 cleaned ' 980 ' to a number", cell: "J3", expect: { kind: "num", value: 980 } },
      { id: "t3", prompt: "J5 cleaned '450.75'", cell: "J5", expect: { kind: "num", value: 450.75 } },
      { id: "t4", prompt: "J6 flags 'pending' as Review instead of an error", cell: "J6", expect: { kind: "text", value: "Review" } },
      { id: "t5", prompt: "J8 (blank amount) stays empty, not an error", cell: "J8", expect: { kind: "text", value: "" } },
      { id: "t6", prompt: "J10 cleaned 'N/A' to Review", cell: "J10", expect: { kind: "text", value: "Review" } },
      { id: "t7", prompt: "J11 cleaned '3,300' to 3300", cell: "J11", expect: { kind: "num", value: 3300 } },
    ],
  },
  {
    id: "xl-audit",
    module: 1,
    title: "Register audit",
    chapter: "1.4",
    minutes: 6,
    xp: 60,
    brief:
      "Before you trust a pack, count what's actually in it. Blank analysts, duplicate refs, real row counts — the three checks every MIS reviewer runs first.",
    steps: [
      "In K2 count populated refs: =COUNTA(B2:B13).",
      "In K3 count blank analyst cells: =COUNTBLANK(G2:G13).",
      "In K4 count how many times ref TXN-9002 appears: =COUNTIF(B2:B13,\"TXN-9002\") — one is a duplicate.",
      "In K5 total settled value: =SUMIF(F2:F13,\"Settled\",E2:E13).",
      "In K6 flagged rows: =COUNTIF(F2:F13,\"Flagged\").",
    ],
    data: registerData({
      // planted duplicate: row 5 reuses TXN-9002 (also on row 3)
      B5: "TXN-9002",
    }),
    tasks: [
      { id: "t1", prompt: "K2 — number of populated transaction refs", cell: "K2", requireFormula: true, expect: { kind: "num", value: 12 } },
      { id: "t2", prompt: "K3 — blank analyst cells in G2:G13", cell: "K3", expect: { kind: "num", value: 2 } },
      { id: "t3", prompt: "K4 — TXN-9002 appears twice (duplicate)", cell: "K4", expect: { kind: "num", value: 2 } },
      { id: "t4", prompt: "K5 — total Settled amount (SUMIF)", cell: "K5", expect: { kind: "num", value: 33755.35, tol: 0.01 } },
      { id: "t5", prompt: "K6 — count of Flagged rows (COUNTIF)", cell: "K6", expect: { kind: "num", value: 2 } },
    ],
  },

  /* ---------- Module 2 — core formulas ---------- */
  {
    id: "xl-sumifs",
    module: 2,
    title: "Morning MIS pack",
    chapter: "2.1",
    minutes: 10,
    xp: 80,
    brief:
      "The 8:55 AM pack: settled wire volume, flagged count, average ticket, big-ticket count. Four numbers, four formulas — the exact SUMIFS/COUNTIFS block ops leads ask you to write live.",
    steps: [
      "K2 total settled Wire volume: =SUMIFS($E$2:$E$13,$D$2:$D$13,\"Wire\",$F$2:$F$13,\"Settled\")",
      "K3 flagged transactions: =COUNTIFS($F$2:$F$13,\"Flagged\")",
      "K4 average ticket across all rows: =AVERAGE($E$2:$E$13)",
      "K5 transactions over $10,000: =COUNTIF($E$2:$E$13,\">10000\")",
      "K6 settled volume across ALL channels: =SUMIFS($E$2:$E$13,$F$2:$F$13,\"Settled\")",
    ],
    data: registerData(),
    tasks: [
      { id: "t1", prompt: "K2 — settled Wire volume only (two conditions)", cell: "K2", requireFormula: true, expect: { kind: "num", value: 19700.5, tol: 0.01 } },
      { id: "t2", prompt: "K3 — flagged transaction count", cell: "K3", expect: { kind: "num", value: 2 } },
      { id: "t3", prompt: "K4 — average ticket size", cell: "K4", expect: { kind: "num", value: 4729.549, tol: 0.01 } },
      { id: "t4", prompt: "K5 — count of amounts over 10,000", cell: "K5", expect: { kind: "num", value: 2 } },
      { id: "t5", prompt: "K6 — all-channel settled volume", cell: "K6", expect: { kind: "num", value: 33755.35, tol: 0.01 } },
    ],
  },
  {
    id: "xl-ifs",
    module: 2,
    title: "Alert routing logic",
    chapter: "2.2",
    minutes: 8,
    xp: 80,
    brief:
      "Every alert needs a route: big money goes to EDD, flagged goes to an analyst, mid-size gets enhanced review, the rest straight-through. IFS tests conditions top-down — order matters.",
    steps: [
      "In I2 enter: =IFS(E2>10000,\"EDD review\",F2=\"Flagged\",\"Analyst review\",E2>5000,\"Enhanced review\",TRUE,\"Straight-through\")",
      "Fill down I2:I13.",
      "Spot-check: a flagged $15,200 row should land on EDD review (first match wins), a flagged $5,600 row on Analyst review.",
    ],
    data: registerData(),
    tasks: [
      { id: "t1", prompt: "I2 ($12,400 settled) routes to EDD review", cell: "I2", requireFormula: true, expect: { kind: "text", value: "EDD review" } },
      { id: "t2", prompt: "I3 ($5,600 flagged) routes to Analyst review", cell: "I3", expect: { kind: "text", value: "Analyst review" } },
      { id: "t3", prompt: "I5 ($9,800 settled) routes to Enhanced review", cell: "I5", expect: { kind: "text", value: "Enhanced review" } },
      { id: "t4", prompt: "I9 ($15,200 flagged) — EDD beats Analyst (order matters)", cell: "I9", expect: { kind: "text", value: "EDD review" } },
      { id: "t5", prompt: "I8 ($96.40 card) routes Straight-through", cell: "I8", expect: { kind: "text", value: "Straight-through" } },
    ],
  },

  /* ---------- Module 3 — lookups ---------- */
  {
    id: "xl-vlookup",
    module: 3,
    title: "Enrich the register",
    chapter: "3.2",
    minutes: 10,
    xp: 90,
    brief:
      "The register has customer names; the ratings table has risk. Join them — VLOOKUP for the everyday case, XLOOKUP when you want leftward lookup and a clean not-found message.",
    steps: [
      "I2: =VLOOKUP(C2,$J$2:$L$6,3,FALSE) — pull Rating for each customer, fill down I2:I13.",
      "N2: =XLOOKUP(C2,$J$2:$J$6,$L$2:$L$6,\"Unrated\") — same join, leftward, with a fallback.",
      "N9: =XLOOKUP(\"Helix*\",$J$2:$J$6,$L$2:$L$6,\"Unrated\",2) — wildcard match.",
      "N14: =XLOOKUP(\"Unknown Co\",$J$2:$J$6,$L$2:$L$6,\"Unrated\") — graceful miss.",
    ],
    data: {
      ...registerData(),
      ...grid([RATINGS_HEADER, ...RATINGS], 1, 9), // J1:L6
      I1: "Rating",
    },
    tasks: [
      { id: "t1", prompt: "I2 — Northwind Ltd rating via VLOOKUP", cell: "I2", requireFormula: true, expect: { kind: "text", value: "High" } },
      { id: "t2", prompt: "I3 — Bluepeak Retail rating", cell: "I3", expect: { kind: "text", value: "Low" } },
      { id: "t3", prompt: "N2 — same rating via XLOOKUP", cell: "N2", expect: { kind: "text", value: "High" } },
      { id: "t4", prompt: "N9 — XLOOKUP wildcard 'Helix*'", cell: "N9", expect: { kind: "text", value: "High" } },
      { id: "t5", prompt: "N14 — unknown customer returns 'Unrated', not #N/A", cell: "N14", expect: { kind: "text", value: "Unrated" } },
    ],
  },
  {
    id: "xl-indexmatch",
    module: 3,
    title: "Two-way risk matrix",
    chapter: "3.4",
    minutes: 10,
    xp: 90,
    brief:
      "Risk isn't one column — it's segment × channel. INDEX-MATCH does the two-way lookup VLOOKUP can't: find the row by segment, the column by channel, return the score at the intersection.",
    steps: [
      "The matrix sits at A16:E20 — segments down the side, channels across the top, scores inside.",
      "J2 holds each txn's segment (already filled), K2 its channel.",
      "L2: =INDEX($B$17:$E$20,MATCH(J2,$A$17:$A$20,0),MATCH(K2,$B$16:$E$16,0)) — fill down.",
    ],
    data: {
      ...registerData({
        // per-row segment + channel lookup helpers in J/K
        J1: "Seg", K1: "Chan",
      }),
      J2: "Corporate", K2: "Wire",
      J3: "Retail", K3: "ACH",
      J4: "SME", K4: "Wire",
      J5: "Retail", K5: "Card",
      J6: "Corporate", K6: "Crypto",
      J7: "SME", K7: "ACH",
      J8: "Corporate", K8: "Wire",
      J9: "Retail", K9: "Card",
      J10: "SME", K10: "Wire",
      J11: "Corporate", K11: "Crypto",
      J12: "Retail", K12: "Card",
      J13: "Retail", K13: "Card",
      // matrix at A16:E20: header row 16, segments A17:A20, scores B17:E20
      ...grid(
        [
          ["Segment \\ Channel", "Wire", "ACH", "Card", "Crypto"],
          ["Retail", 3, 1, 1, 4],
          ["SME", 2, 2, 2, 3],
          ["Corporate", 1, 1, 1, 2],
          ["NPO", 1, 1, 1, 1],
        ],
        16
      ),
    },
    tasks: [
      { id: "t1", prompt: "L2 — Corporate × Wire score", cell: "L2", requireFormula: true, expect: { kind: "num", value: 1 } },
      { id: "t2", prompt: "L3 — Retail × ACH score", cell: "L3", expect: { kind: "num", value: 1 } },
      { id: "t3", prompt: "L5 — Retail × Card score", cell: "L5", expect: { kind: "num", value: 1 } },
      { id: "t4", prompt: "L6 — Corporate × Crypto score", cell: "L6", expect: { kind: "num", value: 2 } },
      { id: "t5", prompt: "L11 — Corporate × Crypto again (consistency)", cell: "L11", expect: { kind: "num", value: 2 } },
    ],
  },

  /* ---------- Module 4 — pivots & dashboards ---------- */
  {
    id: "xl-pivot",
    module: 4,
    title: "Pivot by hand",
    chapter: "4.1",
    minutes: 10,
    xp: 90,
    brief:
      "No PivotTable button here — rebuild what a pivot does with SUMIFS/COUNTIFS: one row per channel, volume + count + average. When you can do this with formulas, a pivot is just a shortcut.",
    steps: [
      "J2:J5 already list the four channels. K2: =SUMIFS($E$2:$E$13,$D$2:$D$13,J2)",
      "L2: =COUNTIFS($D$2:$D$13,J2)", "M2: =IFERROR(K2/L2,\"\")",
      "Fill K2:M2 down to row 5.",
    ],
    data: {
      ...registerData({
        J1: "Channel", K1: "Volume", L1: "Count", M1: "Avg",
        J2: "Wire", J3: "ACH", J4: "Card", J5: "Crypto",
      }),
    },
    tasks: [
      { id: "t1", prompt: "K2 — Wire volume", cell: "K2", requireFormula: true, expect: { kind: "num", value: 40500.75, tol: 0.01 } },
      { id: "t2", prompt: "L2 — Wire count", cell: "L2", expect: { kind: "num", value: 4 } },
      { id: "t3", prompt: "K3 — ACH volume", cell: "K3", expect: { kind: "num", value: 3415.1, tol: 0.01 } },
      { id: "t4", prompt: "M2 — Wire average ticket", cell: "M2", expect: { kind: "num", value: 10125.1875, tol: 0.01 } },
      { id: "t5", prompt: "K5 — Crypto volume", cell: "K5", expect: { kind: "num", value: 12550.6, tol: 0.01 } },
    ],
  },
  {
    id: "xl-dashboard",
    module: 4,
    title: "The KPI strip",
    chapter: "4.4",
    minutes: 8,
    xp: 80,
    brief:
      "A dashboard is five formulas that never lie. Total volume, transaction count, average ticket, largest single transaction, flagged share — the strip every ops lead glances at first.",
    steps: [
      "K2 total volume: =SUM($E$2:$E$13)",
      "K3 transaction count: =COUNTA($B$2:$B$13)",
      "K4 average ticket: =AVERAGE($E$2:$E$13)",
      "K5 largest single transaction: =MAX($E$2:$E$13)",
      "K6 flagged share: =COUNTIF($F$2:$F$13,\"Flagged\")/COUNTA($B$2:$B$13) — format as % in real Excel.",
    ],
    data: registerData({
      J1: "KPI", K1: "Value",
      J2: "Total volume", J3: "Txn count", J4: "Avg ticket", J5: "Max txn", J6: "Flagged share",
    }),
    tasks: [
      { id: "t1", prompt: "K2 — total volume", cell: "K2", requireFormula: true, expect: { kind: "num", value: 56754.59, tol: 0.01 } },
      { id: "t2", prompt: "K3 — transaction count", cell: "K3", expect: { kind: "num", value: 12 } },
      { id: "t3", prompt: "K4 — average ticket", cell: "K4", expect: { kind: "num", value: 4729.549, tol: 0.01 } },
      { id: "t4", prompt: "K5 — largest transaction", cell: "K5", expect: { kind: "num", value: 15200 } },
      { id: "t5", prompt: "K6 — flagged share as a decimal (0.1667)", cell: "K6", expect: { kind: "num", value: 0.16667, tol: 0.001 } },
    ],
  },

  /* ---------- Module 5 — QA, dates, capstone ---------- */
  {
    id: "xl-qa",
    module: 5,
    title: "Pre-distribution QA",
    chapter: "5.2",
    minutes: 8,
    xp: 80,
    brief:
      "Column M was auto-enriched with VLOOKUPs before you arrived — and three customers aren't in the ratings table at J:K, so #N/A is already showing. A good MIS pack counts its own errors before anyone else finds them.",
    steps: [
      "Look at column M — three cells already show #N/A. That's the point.",
      "O2 count failed lookups: =COUNTIF(M2:M13,\"#N/A\")",
      "O3 blank analyst cells: =COUNTBLANK(G2:G13)",
      "O4 numeric amount cells: =COUNT(E2:E13)",
      "O5 safe lookup for an unknown name: =IFERROR(VLOOKUP(\"Orbit Travel\",$J$2:$K$6,2,FALSE),\"Unrated\")",
    ],
    data: {
      ...registerData(),
      // ratings table at J1:K6 — Orbit Travel & Urban Cycle deliberately missing
      ...grid(
        [
          ["Customer", "Rating"],
          ["Northwind Ltd", "High"],
          ["Bluepeak Retail", "Low"],
          ["Kaveri Foods", "Medium"],
          ["Helix Crypto", "High"],
          ["Bright Smiles", "Medium"],
        ],
        1,
        9 // J1:K6
      ),
      // pre-seeded lookups that produce #N/A for the three missing customers
      M1: "Rating (auto)",
      M2: "=VLOOKUP(C2,$J$2:$K$6,2,FALSE)",
      M3: "=VLOOKUP(C3,$J$2:$K$6,2,FALSE)",
      M4: "=VLOOKUP(C4,$J$2:$K$6,2,FALSE)",
      M5: "=VLOOKUP(C5,$J$2:$K$6,2,FALSE)",
      M6: "=VLOOKUP(C6,$J$2:$K$6,2,FALSE)",
      M7: "=VLOOKUP(C7,$J$2:$K$6,2,FALSE)",
      M8: "=VLOOKUP(C8,$J$2:$K$6,2,FALSE)",
      M9: "=VLOOKUP(C9,$J$2:$K$6,2,FALSE)",
      M10: "=VLOOKUP(C10,$J$2:$K$6,2,FALSE)",
      M11: "=VLOOKUP(C11,$J$2:$K$6,2,FALSE)",
      M12: "=VLOOKUP(C12,$J$2:$K$6,2,FALSE)",
      M13: "=VLOOKUP(C13,$J$2:$K$6,2,FALSE)",
      N1: "QA check", O1: "Result",
    },
    tasks: [
      { id: "t1", prompt: "O2 — count of #N/A lookups in M2:M13 (Orbit Travel ×2 + Urban Cycle)", cell: "O2", requireFormula: true, expect: { kind: "num", value: 3 } },
      { id: "t2", prompt: "O3 — blank analyst cells", cell: "O3", expect: { kind: "num", value: 2 } },
      { id: "t3", prompt: "O4 — count of numeric amounts", cell: "O4", expect: { kind: "num", value: 12 } },
      { id: "t4", prompt: "O5 — IFERROR-wrapped lookup returns 'Unrated'", cell: "O5", expect: { kind: "text", value: "Unrated" } },
      { id: "t5", prompt: "M2 — first lookup still resolves to High", cell: "M2", expect: { kind: "text", value: "High" } },
    ],
  },
  {
    id: "xl-dates",
    module: 5,
    title: "KYC freshness report",
    chapter: "5.3",
    minutes: 8,
    xp: 80,
    brief:
      "Compliance asks a simple question: which customers haven't been reviewed in 30 days? Date arithmetic plus IF gives you the flag column; COUNTIF gives you the number for the report.",
    steps: [
      "H1 holds the as-of date via =DATE(2026,12,15).",
      "I2: =$H$1-F2 — days since last review (dates coerce to numbers). Fill down.",
      "J2: =IF(I2>30,\"STALE\",\"OK\") — fill down.",
      "K2: =COUNTIF(I2:I13,\">30\") — the headline number.",
    ],
    data: {
      ...grid(
        [
          ["Date", "Ref", "Customer", "Channel", "Amount", "Last KYC review"],
          ["2026-11-02", "TXN-9001", "Northwind Ltd", "Wire", 12400.5, "2026-12-01"],
          ["2026-11-03", "TXN-9002", "Bluepeak Retail", "ACH", 845, "2026-11-02"],
          ["2026-11-04", "TXN-9003", "Kaveri Foods", "Wire", 5600.25, "2026-10-15"],
          ["2026-11-05", "TXN-9004", "Orbit Travel", "Card", 132.75, "2026-12-08"],
          ["2026-11-06", "TXN-9005", "Helix Crypto", "Crypto", 9800, "2026-09-30"],
          ["2026-11-07", "TXN-9006", "Bright Smiles", "ACH", 2140, "2026-11-28"],
          ["2026-11-08", "TXN-9007", "Northwind Ltd", "Wire", 7300, "2026-08-11"],
          ["2026-11-09", "TXN-9008", "Urban Cycle", "Card", 96.4, "2026-12-05"],
          ["2026-11-10", "TXN-9009", "Kaveri Foods", "Wire", 15200, "2026-11-20"],
          ["2026-11-11", "TXN-9010", "Bluepeak Retail", "ACH", 430.1, "2026-07-22"],
          ["2026-11-12", "TXN-9011", "Helix Crypto", "Crypto", 2750.6, "2026-11-14"],
          ["2026-11-13", "TXN-9012", "Orbit Travel", "Card", 58.99, "2026-12-12"],
        ]
      ),
      G1: "As of",
      H1: "=DATE(2026,12,15)",
      I1: "Days since review",
      J1: "Freshness",
      K1: "Stale count",
    },
    tasks: [
      { id: "t1", prompt: "I3 — days since the 2026-11-02 review (43)", cell: "I3", requireFormula: true, expect: { kind: "num", value: 43 } },
      { id: "t2", prompt: "J3 — that row flags STALE", cell: "J3", expect: { kind: "text", value: "STALE" } },
      { id: "t3", prompt: "J2 — the 2026-12-01 review stays OK", cell: "J2", expect: { kind: "text", value: "OK" } },
      { id: "t4", prompt: "K2 — total stale rows (>30 days)", cell: "K2", expect: { kind: "num", value: 6 } },
      { id: "t5", prompt: "I13 — freshest review shows 3 days", cell: "I13", expect: { kind: "num", value: 3 } },
    ],
  },
  {
    id: "xl-capstone",
    module: 5,
    title: "The Friday pack",
    chapter: "5.5",
    minutes: 12,
    xp: 120,
    brief:
      "Final drill: enrich every row with segment + rating via lookup, then produce the segment summary a manager actually reads — volume, count, flagged share — and prove the unknowns are handled.",
    steps: [
      "N2: =VLOOKUP(C2,$J$2:$L$7,2,FALSE) — segment per customer, fill down N2:N13.",
      "O2: =VLOOKUP(C2,$J$2:$L$7,3,FALSE) — rating, fill down O2:O13.",
      "Summary at P2:P5 (Corporate, SME, Retail, NPO): Q2 =SUMIFS($E$2:$E$13,$N$2:$N$13,P2), R2 =COUNTIFS($N$2:$N$13,P2).",
      "S2 average: =IFERROR(Q2/R2,\"-\") — fill down.",
      "T2: =IFERROR(VLOOKUP(\"Unknown Co\",$J$2:$L$7,3,FALSE),\"Unrated\")",
    ],
    data: {
      ...registerData(),
      // ratings+segment table at J2:L7
      ...grid(
        [
          ["Customer", "Segment", "Rating"],
          ["Northwind Ltd", "Corporate", "High"],
          ["Bluepeak Retail", "Retail", "Low"],
          ["Kaveri Foods", "SME", "Medium"],
          ["Orbit Travel", "Retail", "Medium"],
          ["Helix Crypto", "Corporate", "High"],
          ["Bright Smiles", "SME", "Medium"],
        ],
        2,
        9 // J2:L7
      ),
      P1: "Segment", Q1: "Volume", R1: "Count", S1: "Avg", T1: "Probe",
      P2: "Corporate", P3: "SME", P4: "Retail", P5: "NPO",
      N1: "Segment", O1: "Rating",
    },
    tasks: [
      { id: "t1", prompt: "N2 — Northwind's segment via lookup", cell: "N2", requireFormula: true, expect: { kind: "text", value: "Corporate" } },
      { id: "t2", prompt: "O5 — Helix Crypto rating", cell: "O5", expect: { kind: "text", value: "High" } },
      { id: "t3", prompt: "Q2 — Corporate volume", cell: "Q2", expect: { kind: "num", value: 32251.1, tol: 0.01 } },
      { id: "t4", prompt: "R3 — SME transaction count", cell: "R3", expect: { kind: "num", value: 3 } },
      { id: "t5", prompt: "S4 — Retail average ticket", cell: "S4", expect: { kind: "num", value: 312.648, tol: 0.01 } },
      { id: "t6", prompt: "T2 — unknown customer handled gracefully", cell: "T2", expect: { kind: "text", value: "Unrated" } },
    ],
  },
];

export function getExercise(id: string): ExcelExercise | undefined {
  return EXCEL_EXERCISES.find((e) => e.id === id);
}
