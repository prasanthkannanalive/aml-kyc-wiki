// Analyst shift simulation — the ops-floor experience:
// TM alerts arrive on a clock, you pull the 6-month statement, tag the
// suspicious activity, link the parties, attach proof and disposition
// (RFI / L2 / freeze / close) before the SLA runs out.

export interface ShiftTxn {
  id: string;
  date: string;
  desc: string;
  counterparty: string;
  amount: number; // signed: + in, - out
  channel: string;
  suspicious: boolean; // ground truth
  why?: string; // debrief explanation
}

export interface ShiftParty {
  id: string;
  name: string;
  kind: "individual" | "business" | "vasp" | "utility" | "self" | "employee";
  detail: string;
  related: boolean; // ground truth
  why: string; // debrief explanation
}

export interface ShiftAction {
  id: string;
  label: string;
  desc: string;
  /** best = optimal disposition, ok = defensible, bad = examiner finding */
  grade: "best" | "ok" | "bad";
  feedback: string;
}

export interface ShiftCase {
  id: string;
  customer: string;
  alert: {
    id: string;
    rule: string;
    summary: string;
    amount: number;
    fired: string; // simulated clock "HH:MM"
    due: string;
  };
  kyc: { title: string; rows: [string, string][]; notes: string };
  parties: ShiftParty[];
  txns: ShiftTxn[];
  actions: ShiftAction[];
  proofHints: string[];
  /** escalating hints — first ones are free, deeper ones are Pro */
  hints: string[];
  debrief: { headline: string; findings: string[] };
}

export interface ShiftSim {
  id: string;
  title: string;
  shift: string;
  blurb: string;
  startClock: string; // "09:00"
  endClock: string; // "17:30"
  cases: ShiftCase[];
}

/* ------------------------------------------------------------------ */
/* CASE A — dormant account wakes up with structured deposits          */
/* ------------------------------------------------------------------ */

const apexTxns: ShiftTxn[] = [
  { id: "t01", date: "Mar 15", desc: "Rent", counterparty: "Harbour Properties", amount: -1200, channel: "ACH", suspicious: false },
  { id: "t02", date: "Mar 28", desc: "Utilities", counterparty: "City Power & Light", amount: -340, channel: "ACH", suspicious: false },
  { id: "t03", date: "Apr 02", desc: "Invoice payment", counterparty: "Fresh Mart Supply", amount: 2150, channel: "Wire", suspicious: false },
  { id: "t04", date: "Apr 18", desc: "Software subscription", counterparty: "Ledgerly SaaS", amount: -890, channel: "Card", suspicious: false },
  { id: "t05", date: "May 05", desc: "Freight", counterparty: "Coastline Carriers", amount: -2400, channel: "ACH", suspicious: false },
  { id: "t06", date: "May 22", desc: "Refund", counterparty: "Fresh Mart Supply", amount: 1780, channel: "Wire", suspicious: false },
  { id: "t07", date: "Jun 11", desc: "Utilities", counterparty: "City Power & Light", amount: -310, channel: "ACH", suspicious: false },
  { id: "t08", date: "Jul 08", desc: "Insurance", counterparty: "Shield Mutual", amount: -1050, channel: "ACH", suspicious: false },
  { id: "t09", date: "Aug 14", desc: "Freight", counterparty: "Coastline Carriers", amount: -2900, channel: "ACH", suspicious: false },
  { id: "t10", date: "Sep 02", desc: "Consulting fee", counterparty: "Reyes Holdings", amount: 3200, channel: "Wire", suspicious: false, why: "Related party, but matches declared consulting income — legitimate on its face." },
  { id: "t11", date: "Oct 19", desc: "Bank charges", counterparty: "—", amount: -760, channel: "Fee", suspicious: false },
  { id: "t12", date: "Nov 01", desc: "Rent", counterparty: "Harbour Properties", amount: -1150, channel: "ACH", suspicious: false },
  // — the alert window: 11 structured inbound wires, Nov 4–24 —
  { id: "t13", date: "Nov 04", desc: "Wire in — no invoice", counterparty: "R. Castillo", amount: 4850, channel: "Wire", suspicious: true, why: "First of 11 sub-threshold wires in 9 days — sits inside the $3.8k–$4.9k band, just under the $5k review line." },
  { id: "t14", date: "Nov 06", desc: "Wire in — no invoice", counterparty: "T. Okafor", amount: 4200, channel: "Wire", suspicious: true, why: "Same band, different sender — fan-in pattern." },
  { id: "t15", date: "Nov 08", desc: "Wire in — no invoice", counterparty: "M. Delgado", amount: 4650, channel: "Wire", suspicious: true },
  { id: "t16", date: "Nov 10", desc: "Wire in — no invoice", counterparty: "S. Whitfield", amount: 3900, channel: "Wire", suspicious: true },
  { id: "t17", date: "Nov 12", desc: "Wire in — no invoice", counterparty: "J. Marsh", amount: 4750, channel: "Wire", suspicious: true },
  { id: "t18", date: "Nov 14", desc: "Wire in — no invoice", counterparty: "L. Fontaine", amount: 4100, channel: "Wire", suspicious: true },
  { id: "t19", date: "Nov 16", desc: "Wire in — no invoice", counterparty: "P. Anand", amount: 4400, channel: "Wire", suspicious: true },
  { id: "t20", date: "Nov 18", desc: "Wire in — no invoice", counterparty: "K. Doyle", amount: 4950, channel: "Wire", suspicious: true, why: "At the top of the band — $50 under the internal review threshold." },
  { id: "t21", date: "Nov 20", desc: "Wire in — no invoice", counterparty: "R. Castillo", amount: 4050, channel: "Wire", suspicious: true, why: "Repeat sender — Castillo now totals $8,950 across two wires." },
  { id: "t22", date: "Nov 22", desc: "Wire in — no invoice", counterparty: "T. Okafor", amount: 4300, channel: "Wire", suspicious: true, why: "Repeat sender — Okafor totals $8,500." },
  { id: "t23", date: "Nov 24", desc: "Wire in — no invoice", counterparty: "H. Brandt", amount: 3800, channel: "Wire", suspicious: true },
  // — consolidation: 96% of inflows leave within 48h —
  { id: "t24", date: "Nov 26", desc: "Wire out — consolidated", counterparty: "Bright Path Logistics", amount: -15000, channel: "Wire", suspicious: true, why: "First-time counterparty incorporated 6 weeks ago; takes ~1/3 of the pooled funds." },
  { id: "t25", date: "Nov 28", desc: "Wire out — consolidated", counterparty: "Bright Path Logistics", amount: -15000, channel: "Wire", suspicious: true },
  { id: "t26", date: "Nov 30", desc: "Wire out — consolidated", counterparty: "Bright Path Logistics", amount: -15200, channel: "Wire", suspicious: true, why: "Total out = $45,200 vs $46,850 in — 97% pass-through in 6 days." },
];

const apexParties: ShiftParty[] = [
  { id: "p1", name: "Bright Path Logistics LLC", kind: "business", related: true, detail: "Counterparty on the three outbound wires. Incorporated 6 weeks ago; registered agent is a mailbox service.", why: "TRUE LINK — receives 97% of pooled funds within days; shell-age counterparty is the classic consolidation sink." },
  { id: "p2", name: "Daniel Reyes", kind: "self", related: true, detail: "UBO (60%). Declared occupation: import broker. No direct wires in the window.", why: "TRUE LINK — the beneficial owner whose dormant account is being used; indirect control is still attribution." },
  { id: "p3", name: "Reyes Holdings", kind: "business", related: true, detail: "UBO's other company. Paid Apex $3,200 'consulting' on Sep 02.", why: "TRUE LINK — related party, but that payment matches declared income and is NOT part of the suspicious flow." },
  { id: "p4", name: "R. Castillo", kind: "individual", related: true, detail: "Sender of two wires ($4,850 + $4,050). No prior relationship with Apex.", why: "TRUE LINK — repeat sender inside the structuring band; likely a funnel account." },
  { id: "p5", name: "T. Okafor", kind: "individual", related: true, detail: "Sender of two wires ($4,200 + $4,300). No prior relationship.", why: "TRUE LINK — same pattern as Castillo." },
  { id: "p6", name: "Fresh Mart Supply", kind: "business", related: false, detail: "Recurring supplier; invoice amounts match payments.", why: "NOT LINKED — documented trade relationship, amounts reconcile." },
  { id: "p7", name: "Coastline Carriers", kind: "business", related: false, detail: "Freight vendor paid monthly for 6+ months.", why: "NOT LINKED — ordinary course expense." },
  { id: "p8", name: "City Power & Light", kind: "utility", related: false, detail: "Utility bills, consistent amounts.", why: "NOT LINKED — utility." },
];

const apexCase: ShiftCase = {
  id: "apex-dormant",
  customer: "Apex Trading Ltd",
  alert: {
    id: "ALT-2214",
    rule: "S-114 · Velocity × structuring band",
    summary: "Dormant 14 months → 11 inbound wires in 9 days ($46,850), all inside the $3.8k–$4.9k band, then 97% wired out to a first-time counterparty.",
    amount: 46850,
    fired: "09:42",
    due: "13:00",
  },
  kyc: {
    title: "Customer profile — onboarded 2023, reviewed 2025",
    rows: [
      ["Entity", "Apex Trading Ltd — import/export broker"],
      ["UBO", "Daniel Reyes (60%) — declared occupation: import broker"],
      ["Declared revenue", "~$48k / year"],
      ["Expected activity", "Occasional supplier payments, low velocity"],
      ["Risk rating", "Medium"],
      ["Account status", "Dormant — last transaction Mar 2026 (14 months)"],
      ["KYC freshness", "Reviewed 4 months ago — docs current"],
    ],
    notes: "Nothing in the KYC explains a sudden $47k inflow from 9 unrelated individuals, or a first-time logistics counterparty incorporated weeks ago.",
  },
  parties: apexParties,
  txns: apexTxns,
  actions: [
    { id: "a1", label: "Escalate to L2 — recommend SAR + freeze pending review", desc: "Hand the file to the senior analyst with your tagged evidence; recommend filing and a precautionary freeze.", grade: "best", feedback: "Correct desk practice — the analyst builds the evidence pack; L2 owns the SAR/freeze decision. Document everything." },
    { id: "a2", label: "Escalate to L2 — EDD first: request source-of-funds, hold disposition", desc: "Send to L2 recommending enhanced due diligence and an RFI before any filing decision.", grade: "ok", feedback: "Defensible — but 97% pass-through to a 6-week-old counterparty is already past the 'gather more' stage for most programmes." },
    { id: "a3", label: "Freeze account and file SAR directly", desc: "Take the freeze yourself and draft the SAR without L2 review.", grade: "ok", feedback: "Directionally right, procedurally risky — freezes and SAR decisions sit above analyst grade in most programmes. Escalate with a recommendation." },
    { id: "a4", label: "Request information only — keep monitoring", desc: "Send an RFI for source of funds and leave the account open.", grade: "bad", feedback: "Under-escalation — the money is already 97% gone. An RFI alone lets the layer finish while you wait." },
    { id: "a5", label: "Close — all amounts are under thresholds", desc: "Disposition as no suspicion; sub-threshold wires don't require CTRs.", grade: "bad", feedback: "The structuring IS the suspicion — engineering deposits under review lines is the typology. Thresholds don't define suspicion." },
  ],
  proofHints: [
    "Structuring band: 11 wires all inside $3.8k–$4.9k",
    "Dormant 14 months → sudden velocity",
    "Fan-in: 9 different senders, 2 repeat",
    "Pass-through: $45,200 out vs $46,850 in (97%)",
    "Counterparty age: Bright Path Logistics incorporated 6 weeks ago",
    "KYC mismatch: declared ~$4k/month vs $47k in 9 days",
  ],
  hints: [
    "Start with the KYC tab — what was this account supposed to look like before it went quiet?",
    "In the statement, look at the Nov 4–24 window: how many wires came IN, and what do their amounts have in common?",
    "Now scroll to the bottom of that window — where did almost all of that money go, and who is the counterparty?",
    "Check the parties tab: which names appear on BOTH sides of the flow, and which entity was incorporated weeks before receiving $45k?",
  ],
  debrief: {
    headline: "Textbook placement → layering on a reactivated dormant account",
    findings: [
      "The $3.8k–$4.9k band is engineered — nobody's legitimate receipts cluster $50 under a review threshold by accident.",
      "Two senders repeat (Castillo, Okafor) — fan-in with consolidation, not 9 independent customers.",
      "Bright Path Logistics took 97% within 6 days of a 14-month silence — the money didn't stay.",
      "Reyes Holdings is related but legitimate-looking — linking parties ≠ flagging every related transaction.",
    ],
  },
};

/* ------------------------------------------------------------------ */
/* CASE B — brand-new account, fast money, instant crypto off-ramp     */
/* ------------------------------------------------------------------ */

const pierTxns: ShiftTxn[] = [
  { id: "n01", date: "Oct 20", desc: "Opening deposit", counterparty: "—", amount: 500, channel: "Cash", suspicious: false },
  { id: "n02", date: "Oct 27", desc: "Client payment — Aldergate Media", counterparty: "Aldergate Media", amount: 1800, channel: "ACH", suspicious: false, why: "Matches declared consulting work; invoice on file." },
  { id: "n03", date: "Oct 30", desc: "Bank charges", counterparty: "—", amount: -45, channel: "Fee", suspicious: false },
  // — alert window: 6 wires from individuals, Nov 3–14 —
  { id: "n04", date: "Nov 03", desc: "Wire in — 'consulting fee'", counterparty: "E. Novak", amount: 2100, channel: "Wire", suspicious: true, why: "No contract, no invoice — first of six unexplained individual wires." },
  { id: "n05", date: "Nov 05", desc: "Wire in — 'consulting fee'", counterparty: "G. Ferreira", amount: 3400, channel: "Wire", suspicious: true },
  { id: "n06", date: "Nov 06", desc: "Crypto purchase", counterparty: "QuickSwap Exchange", amount: -2000, channel: "Crypto", suspicious: true, why: "Off-ramp within 24h of receipt — layering signature." },
  { id: "n07", date: "Nov 07", desc: "Wire in — 'consulting fee'", counterparty: "S. Lindqvist", amount: 6800, channel: "Wire", suspicious: true, why: "Largest of the six — still under the $7k review line." },
  { id: "n08", date: "Nov 08", desc: "Wire in — 'consulting fee'", counterparty: "D. Osei", amount: 2950, channel: "Wire", suspicious: true },
  { id: "n09", date: "Nov 09", desc: "Crypto purchase", counterparty: "QuickSwap Exchange", amount: -3200, channel: "Crypto", suspicious: true },
  { id: "n10", date: "Nov 10", desc: "Wire in — 'consulting fee'", counterparty: "M. Haddad", amount: 4100, channel: "Wire", suspicious: true },
  { id: "n11", date: "Nov 11", desc: "Wire in — 'consulting fee'", counterparty: "P. Ricci", amount: 2650, channel: "Wire", suspicious: true },
  { id: "n12", date: "Nov 12", desc: "Crypto purchase", counterparty: "QuickSwap Exchange", amount: -3900, channel: "Crypto", suspicious: true },
  { id: "n13", date: "Nov 13", desc: "Wire in — 'consulting fee'", counterparty: "E. Novak", amount: 3800, channel: "Wire", suspicious: true, why: "Repeat sender — Novak totals $5,900." },
  { id: "n14", date: "Nov 14", desc: "Wire in — 'consulting fee'", counterparty: "S. Lindqvist", amount: 2200, channel: "Wire", suspicious: true, why: "Repeat sender — Lindqvist totals $9,000." },
  { id: "n15", date: "Nov 14", desc: "Crypto purchase", counterparty: "QuickSwap Exchange", amount: -6400, channel: "Crypto", suspicious: true, why: "Largest single conversion — sweeps most of the accumulated balance." },
  { id: "n16", date: "Nov 15", desc: "Wire out — 'equipment deposit'", counterparty: "Vertex Equipment", amount: -1500, channel: "Wire", suspicious: true, why: "First-time counterparty, vague purpose, drains remaining fiat — possibly the last leg." },
  { id: "n17", date: "Nov 18", desc: "Client payment — Aldergate Media", counterparty: "Aldergate Media", amount: 2200, channel: "ACH", suspicious: false, why: "Legitimate client, documented work — contrast case." },
];

const pierParties: ShiftParty[] = [
  { id: "q1", name: "QuickSwap Exchange", kind: "vasp", related: true, detail: "Unregistered offshore VASP; no travel-rule data on any transfer.", why: "TRUE LINK — the off-ramp. Every crypto leg lands here within ~24h of fiat arrival." },
  { id: "q2", name: "E. Novak", kind: "individual", related: true, detail: "Two wires ($2,100 + $3,800). Social links to UBO found in adverse media.", why: "TRUE LINK — repeat sender with a documented connection to the customer." },
  { id: "q3", name: "S. Lindqvist", kind: "individual", related: true, detail: "Two wires ($6,800 + $2,200). Same metro area as UBO; shared employer history.", why: "TRUE LINK — repeat sender, plausible associate." },
  { id: "q4", name: "G. Ferreira", kind: "individual", related: false, detail: "Single wire $3,400. No known link — account likely a mule or victim.", why: "NOT LINKED — sender side of the funnel; the wire itself is still suspicious activity on THIS account." },
  { id: "q5", name: "D. Osei", kind: "individual", related: false, detail: "Single wire $2,950. No known link.", why: "NOT LINKED — same funnel logic." },
  { id: "q6", name: "M. Haddad", kind: "individual", related: false, detail: "Single wire $4,100. No known link.", why: "NOT LINKED." },
  { id: "q7", name: "P. Ricci", kind: "individual", related: false, detail: "Single wire $2,650. No known link.", why: "NOT LINKED." },
  { id: "q8", name: "Aldergate Media", kind: "business", related: false, detail: "Real client — contracts and invoices on file for both payments.", why: "NOT LINKED — legitimate revenue that makes the suspicious wires blend in." },
  { id: "q9", name: "Sam Whitfield", kind: "self", related: true, detail: "UBO — account opened 18 days ago.", why: "TRUE LINK — the account principal; new-account + immediate layering is the risk." },
  { id: "q10", name: "Vertex Equipment", kind: "business", related: true, detail: "Single $1,500 wire-out, 'equipment deposit'. Registry shows it was formed 3 weeks ago by an associate of the UBO.", why: "TRUE LINK — newly-formed counterparty draining the last fiat — probable final layer." },
];

const pierCase: ShiftCase = {
  id: "pier-fastmoney",
  customer: "North Pier Consulting",
  alert: {
    id: "ALT-2219",
    rule: "S-207 · New-account velocity → crypto off-ramp",
    summary: "Account 18 days old → 8 inbound wires from individuals ($27,050) → 97% converted to crypto via unregistered VASP within 24h each time.",
    amount: 27050,
    fired: "11:15",
    due: "15:00",
  },
  kyc: {
    title: "Customer profile — onboarded 18 days ago",
    rows: [
      ["Entity", "North Pier Consulting — solo consultancy"],
      ["Principal", "Sam Whitfield — declared freelance consultant"],
      ["Declared revenue", "~$3k / month, project-based"],
      ["Expected activity", "Occasional client ACH payments, low velocity"],
      ["Risk rating", "Low-Medium (new customer)"],
      ["Source of funds", "Declared: personal savings + client invoices"],
      ["Crypto exposure", "None declared at onboarding"],
    ],
    notes: "KYC says small consultancy. Nothing declared explains eight wires from unrelated individuals or instant crypto conversion.",
  },
  parties: pierParties,
  txns: pierTxns,
  actions: [
    { id: "a1", label: "Escalate to L2 — recommend SAR + freeze", desc: "Tag evidence, recommend SAR and precautionary freeze to the senior analyst.", grade: "best", feedback: "Correct — mule/layering pattern on a new account with instant crypto off-ramp meets the bar; L2 decides." },
    { id: "a2", label: "Escalate to L2 — RFI first: verify the 'consulting fees'", desc: "Have L2 request invoices/contracts for the eight wires before deciding.", grade: "ok", feedback: "Reasonable first instinct — but the crypto legs already happened; evidence is perishable." },
    { id: "a3", label: "Freeze and file SAR directly", desc: "Freeze the account yourself and draft the SAR.", grade: "ok", feedback: "Right instinct, wrong seat — escalate with the recommendation; the freeze decision sits above analyst grade." },
    { id: "a4", label: "Enhanced monitoring only — no escalation", desc: "Watch it for 30 days; new accounts are noisy.", grade: "bad", feedback: "The money already left via crypto. Monitoring observes; it doesn't recover or report." },
    { id: "a5", label: "Close — wires are plausible consulting income", desc: "Treat as normal freelance revenue.", grade: "bad", feedback: "Eight unexplained individual wires + instant crypto conversion + a shell counterparty is not plausible income — it's a funnel." },
  ],
  proofHints: [
    "Account age: 18 days at alert time",
    "8 wires from individuals, no invoices — 'consulting fee' boilerplate",
    "Amounts clustered $2.1k–$6.8k, all under the $7k line",
    "Crypto conversion within ~24h of each receipt (97% pass-through)",
    "Unregistered VASP — no travel-rule data",
    "Vertex Equipment: formed 3 weeks ago by a UBO associate",
    "Contrast: Aldergate Media payments are documented — pattern recognition needs the baseline",
  ],
  hints: [
    "The account is only 18 days old — compare that against the KYC's declared monthly revenue. What does the inflow actually look like?",
    "Group the inbound wires by sender. How many UNIQUE people are funding this 'consultancy', and do any of them repeat?",
    "Look at the outbound side: what happens to the money within ~24 hours of each wire arriving?",
    "In parties — which counterparty is a VASP with no travel-rule data, and which business was formed 3 weeks ago by someone connected to the UBO?",
  ],
  debrief: {
    headline: "New-account funnel: individuals → consultancy → crypto → shell",
    findings: [
      "Six individuals funding a 'consultancy' with boilerplate descriptions and no paperwork is a mule signature.",
      "The ~24h fiat→crypto conversion is the tell — legitimate consultants don't off-ramp instantly.",
      "Vertex Equipment (formed 3 weeks ago, UBO associate) is the probable final layer — linking parties mattered.",
      "Aldergate Media looks identical on the statement but reconciles — the difference is documentation, not amount.",
    ],
  },
};

export const SHIFT_SIMS: ShiftSim[] = [
  {
    id: "tuesday-ops",
    title: "Tuesday Ops Floor",
    shift: "Shift A · 09:00–17:30",
    blurb:
      "Two TM alerts land on your queue. Work them like the desk does: pull the 6-month statement, tag what's suspicious, link the parties, attach proof, and disposition before the SLA — on the clock.",
    startClock: "09:00",
    endClock: "17:30",
    cases: [apexCase, pierCase],
  },
];
