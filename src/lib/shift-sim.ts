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

/* ------------------------------------------------------------------ */
/* CASE C — periodic CDD review: profile drift → EDD + re-rate         */
/* ------------------------------------------------------------------ */

const merTxns: ShiftTxn[] = [
  { id: "m01", date: "Mar 03", desc: "Supplier payment", counterparty: "Greenfield Farms", amount: -8200, channel: "ACH", suspicious: false },
  { id: "m02", date: "Mar 17", desc: "Customer receipt", counterparty: "Corner Deli Group", amount: 6400, channel: "ACH", suspicious: false },
  { id: "m03", date: "Apr 02", desc: "Payroll", counterparty: "—", amount: -12400, channel: "ACH", suspicious: false },
  { id: "m04", date: "Apr 21", desc: "Utilities", counterparty: "Metro Power", amount: -1900, channel: "ACH", suspicious: false },
  { id: "m05", date: "May 06", desc: "Supplier payment", counterparty: "Greenfield Farms", amount: -7900, channel: "ACH", suspicious: false },
  { id: "m06", date: "May 28", desc: "Customer receipt", counterparty: "Harbour Market", amount: 7100, channel: "ACH", suspicious: false },
  { id: "m07", date: "Jun 11", desc: "Insurance", counterparty: "Sentinel Mutual", amount: -2300, channel: "ACH", suspicious: false },
  { id: "m08", date: "Jun 30", desc: "Rent", counterparty: "Dockside Properties", amount: -5400, channel: "ACH", suspicious: false },
  { id: "m09", date: "Jul 15", desc: "Supplier payment", counterparty: "Greenfield Farms", amount: -8100, channel: "ACH", suspicious: false },
  { id: "m10", date: "Aug 04", desc: "Customer receipt", counterparty: "Corner Deli Group", amount: 6800, channel: "ACH", suspicious: false },
  // — drift window: profile says ~$60k/yr, activity now 4× —
  { id: "m11", date: "Sep 08", desc: "Wire in — 'goods advance'", counterparty: "Baltic Grain OU", amount: 18500, channel: "Wire", suspicious: true, why: "First wire from an Estonian entity incorporated 5 months ago; no contract on file." },
  { id: "m12", date: "Sep 19", desc: "Wire in — 'goods advance'", counterparty: "Baltic Grain OU", amount: 22000, channel: "Wire", suspicious: true },
  { id: "m13", date: "Oct 02", desc: "Cash deposit", counterparty: "—", amount: 9800, channel: "Cash", suspicious: true, why: "First cash deposit in 4 years — food distributors don't take cash." },
  { id: "m14", date: "Oct 14", desc: "Wire out — 'equipment'", counterparty: "Caspian Foods FZE", amount: -34000, channel: "Wire", suspicious: true, why: "First payment to a UAE free-zone entity; description doesn't match any purchase order." },
  { id: "m15", date: "Oct 27", desc: "Wire in — 'consulting'", counterparty: "Northgate Trading Ltd", amount: 27500, channel: "Wire", suspicious: true, why: "New counterparty in a high-risk corridor; no invoice provided." },
  { id: "m16", date: "Nov 05", desc: "Wire out — consolidated", counterparty: "Caspian Foods FZE", amount: -41000, channel: "Wire", suspicious: true, why: "Second and largest outflow — cumulative pass-through now exceeds retained margin." },
  { id: "m17", date: "Nov 18", desc: "Customer receipt", counterparty: "Corner Deli Group", amount: 7200, channel: "ACH", suspicious: false, why: "Legitimate customer continues normally — the drift is inbound-side, not the whole account." },
];

const merParties: ShiftParty[] = [
  { id: "r1", name: "Baltic Grain OU", kind: "business", related: true, detail: "Two inbound wires ($40,500). Estonian entity, incorporated 5 months ago, nominee director.", why: "TRUE LINK — new, opaque counterparty funding the drift; likely a funnel source." },
  { id: "r2", name: "Caspian Foods FZE", kind: "business", related: true, detail: "Two outbound wires ($75,000). UAE free-zone entity; no PO or invoice on file.", why: "TRUE LINK — the drain. Free-zone + no documentation + largest outflows = probable layering sink." },
  { id: "r3", name: "Northgate Trading Ltd", kind: "business", related: true, detail: "Inbound $27,500 'consulting' — first transaction, high-risk corridor, no invoice.", why: "TRUE LINK — unexplained third source of funds." },
  { id: "r4", name: "Greenfield Farms", kind: "business", related: false, detail: "Supplier for 3+ years; payments consistent with declared cost base.", why: "NOT LINKED — the legitimate baseline this drift is measured against." },
  { id: "r5", name: "Corner Deli Group", kind: "business", related: false, detail: "Regular customer, monthly ACH receipts matching sales history.", why: "NOT LINKED — documented revenue." },
  { id: "r6", name: "Sentinel Mutual", kind: "business", related: false, detail: "Insurance premium, annual.", why: "NOT LINKED — ordinary expense." },
  { id: "r7", name: "Rosa Delgado", kind: "self", related: true, detail: "Owner (100%). Declared revenue ~$60k/yr at onboarding.", why: "TRUE LINK — the principal whose profile no longer matches activity." },
];

const merCase: ShiftCase = {
  id: "meridian-drift",
  customer: "Meridian Food Distributors",
  alert: {
    id: "ALT-2301",
    rule: "CDD-118 · Periodic review — activity drift",
    summary: "3-year-old Medium-risk customer: inflows up 4× vs declared profile, first cash deposit ever, new counterparties in elevated-risk jurisdictions.",
    amount: 142800,
    fired: "10:05",
    due: "14:00",
  },
  kyc: {
    title: "Customer profile — onboarded 2023, last review 2025",
    rows: [
      ["Entity", "Meridian Food Distributors — wholesale foods"],
      ["Owner", "Rosa Delgado (100%)"],
      ["Declared revenue", "~$60k / year, cash-light ACH model"],
      ["Expected activity", "Supplier ACH payments, 4–6 retail customers, no cash"],
      ["Risk rating", "Medium"],
      ["Review cycle", "Periodic — due now (annual)"],
      ["EDD on file", "Standard CDD only — no EDD triggers at last review"],
    ],
    notes: "Nothing in the file explains $142k of new inflows, a first-ever cash deposit, or counterparties in the UAE/Estonia that don't appear in any purchase order.",
  },
  parties: merParties,
  txns: merTxns,
  actions: [
    { id: "a1", label: "Escalate to L2 — EDD + re-rate to High; SAR assessment on the drift", desc: "Hand off with tagged evidence: request source of funds, UBO refresh, and re-rate the customer. Recommend SAR assessment on the unexplained inflows.", grade: "best", feedback: "Correct — this is a periodic-review catch working as designed. The profile drift IS the trigger; EDD answers whether it's growth or laundering. Document the re-rate rationale." },
    { id: "a2", label: "Escalate to L2 — EDD only, hold the risk rating", desc: "Request source-of-funds documentation but keep the Medium rating pending EDD outcome.", grade: "ok", feedback: "Defensible sequencing — but 4× drift + first cash + opaque counterparties already meets most programmes' re-rate threshold. Waiting for EDD to re-rate understates current risk." },
    { id: "a3", label: "File SAR directly and freeze", desc: "Skip EDD, file on the drift pattern as-is.", grade: "ok", feedback: "Directionally aggressive — the pattern is suspicious, but SAR narratives survive better with the EDD responses attached. Freeze decisions also sit above analyst grade." },
    { id: "a4", label: "RFI the customer — keep rating, monitor 30 days", desc: "Ask Delgado to explain the new activity and watch.", grade: "bad", feedback: "Under-response — the customer is unresponsive-prone in exactly this scenario, and 'monitor' lets the Caspian outflows finish layering while you wait." },
    { id: "a5", label: "Close — business grew, update revenue figure", desc: "Treat as organic growth; update declared revenue to ~$250k and close.", grade: "bad", feedback: "The growth story has no commercial leg — no POs, no invoices, no new customers on the receivable side. You'd be writing the launderer's narrative into the KYC file." },
  ],
  proofHints: [
    "Profile baseline: declared ~$60k/yr, no cash, 4–6 retail customers",
    "Observed: $142,800 in new inflows in 10 weeks — ~4× annualised",
    "First cash deposit in 4 years — inconsistent with declared cash-light model",
    "Baltic Grain OU: Estonian, 5 months old, nominee director, no contract",
    "Caspian Foods FZE: UAE free-zone, $75k out, no PO/invoice",
    "Northgate 'consulting' $27.5k — third unexplained source, high-risk corridor",
    "Legitimate baseline intact (Greenfield, Corner Deli) — drift is additive, not replacement",
  ],
  hints: [
    "Open the KYC tab first — what did this account declare it would look like? Now compare the statement window against that baseline.",
    "In the statement, find the first transaction that CANNOT be explained by the declared business — what changed in September?",
    "Follow the money OUT: where did the new inflows go, and does that counterparty have any documentation on file?",
    "Check parties: which counterparties are new since onboarding, and which jurisdictions are they in? The legitimate baseline names should NOT be linked.",
  ],
  debrief: {
    headline: "Periodic review working: profile drift → EDD + re-rate",
    findings: [
      "CDD isn't a one-time event — the annual review exists precisely to catch accounts that outgrow their declared profile.",
      "The cash deposit is the quiet tell: a 'cash-light ACH model' business doesn't suddenly bank $9,800 cash.",
      "Greenfield and Corner Deli staying normal is what makes this layering-adjacent rather than total replacement — launderers add illicit flows alongside legitimate ones.",
      "Re-rating to High is a risk decision, not an accusation — EDD then determines whether the relationship continues.",
    ],
  },
};

/* ------------------------------------------------------------------ */
/* CASE D — sanctions fuzzy match → confirmed true match + PEP file    */
/* ------------------------------------------------------------------ */

const alpTxns: ShiftTxn[] = [
  { id: "s01", date: "Mar 09", desc: "Client receipt", counterparty: "Hartwell Partners", amount: 42000, channel: "Wire", suspicious: false },
  { id: "s02", date: "Mar 24", desc: "Office rent", counterparty: "Kingsway Estates", amount: -8800, channel: "ACH", suspicious: false },
  { id: "s03", date: "Apr 11", desc: "Client receipt", counterparty: "Hartwell Partners", amount: 38000, channel: "Wire", suspicious: false },
  { id: "s04", date: "May 02", desc: "Professional fees", counterparty: "Ashcombe LLP", amount: -6500, channel: "Wire", suspicious: false },
  { id: "s05", date: "May 19", desc: "Client receipt", counterparty: "Nordvik Capital", amount: 51000, channel: "Wire", suspicious: false },
  { id: "s06", date: "Jun 08", desc: "Board expenses", counterparty: "—", amount: -2100, channel: "Card", suspicious: false },
  // — alert window: wire to SDN-matched counterparty —
  { id: "s07", date: "Jul 14", desc: "Wire out — 'consulting retainer'", counterparty: "V. Sorokin", amount: -48000, channel: "Wire", suspicious: true, why: "Payee name fuzzy-matches SDN entry 'Sorokin, Viktor Andreyevich' — DOB on beneficiary details (1968) aligns on secondary check." },
  { id: "s08", date: "Jul 21", desc: "Crypto purchase", counterparty: "VaultBridge Exchange", amount: -12000, channel: "Crypto", suspicious: true, why: "New crypto exposure for a 'conservative holdings' entity — off-ramp to obscure layering." },
  { id: "s09", date: "Aug 04", desc: "Wire out — 'consulting retainer'", counterparty: "V. Sorokin", amount: -35000, channel: "Wire", suspicious: true, why: "Second payment to the same matched counterparty after the first was NOT blocked." },
  { id: "s10", date: "Aug 15", desc: "Wire out — 'advisory'", counterparty: "Meridian Advisory FZE", amount: -27000, channel: "Wire", suspicious: true, why: "New UAE counterparty days after Sorokin payments — probable layer-out." },
  { id: "s11", date: "Sep 02", desc: "Client receipt", counterparty: "Hartwell Partners", amount: 46000, channel: "Wire", suspicious: false, why: "Legitimate client continues — funds available to satisfy obligations." },
];

const alpParties: ShiftParty[] = [
  { id: "t1", name: "V. Sorokin", kind: "individual", related: true, detail: "Two wires totalling $83,000. Beneficiary DOB 1968, Ekaterinburg address — matches SDN 'Sorokin, Viktor Andreyevich' on secondary identifiers.", why: "TRUE MATCH — transliterated name hid it from the first screen; DOB + address confirm. Payments continuing after the first hit is the escalation failure." },
  { id: "t2", name: "VaultBridge Exchange", kind: "vasp", related: true, detail: "Crypto off-ramp, $12k. No travel-rule data; entity never declared crypto activity.", why: "TRUE LINK — sudden crypto conversion mid-sanctions-exposure is layering behaviour." },
  { id: "t3", name: "Meridian Advisory FZE", kind: "business", related: true, detail: "UAE free-zone 'advisory' firm paid $27k days after Sorokin wires. Formed 7 weeks ago; registered agent only.", why: "TRUE LINK — probable layer-out counterparty for the sanctioned payments." },
  { id: "t4", name: "Elias Brandt", kind: "self", related: true, detail: "UBO — a retired deputy minister (foreign PEP, status flagged 2 years ago). EDD refresh is 14 months overdue.", why: "TRUE LINK — the PEP connection + stale EDD compounds the sanctions hit; senior approval required for the relationship." },
  { id: "t5", name: "Hartwell Partners", kind: "business", related: false, detail: "Core client, 3-year relationship, invoices on file.", why: "NOT LINKED — legitimate revenue." },
  { id: "t6", name: "Nordvik Capital", kind: "business", related: false, detail: "Client, documented mandate.", why: "NOT LINKED." },
  { id: "t7", name: "Ashcombe LLP", kind: "business", related: false, detail: "External counsel, invoiced fees.", why: "NOT LINKED — professional services." },
  { id: "t8", name: "Kingsway Estates", kind: "business", related: false, detail: "Landlord.", why: "NOT LINKED." },
];

const alpCase: ShiftCase = {
  id: "alpine-sanctions",
  customer: "Alpine Crest Holdings",
  alert: {
    id: "ALT-2317",
    rule: "SAN-042 · Sanctions fuzzy match + PEP stale EDD",
    summary: "Outbound wire payee 'V. Sorokin' fuzzy-matched SDN on name only; secondary identifiers (DOB 1968, Ekaterinburg) now align. UBO is a flagged PEP with EDD 14 months overdue.",
    amount: 83000,
    fired: "09:58",
    due: "12:30",
  },
  kyc: {
    title: "Customer profile — private holdings, PEP-flagged",
    rows: [
      ["Entity", "Alpine Crest Holdings — private investment vehicle"],
      ["UBO", "Elias Brandt — retired deputy minister (foreign PEP)"],
      ["PEP status", "Flagged 2 years ago — EDD refresh OVERDUE (14 months)"],
      ["Risk rating", "High — PEP, but review lapsed"],
      ["Declared activity", "Conservative portfolio holdings, client wires in/out"],
      ["Sanctions screening", "Counterparty 'V. Sorokin' — name fuzzy 78%, identifiers pending"],
    ],
    notes: "Two compounding failures: a PEP file that was never refreshed, and a sanctions match that was deprioritised as 'probably a namesake' — then paid twice.",
  },
  parties: alpParties,
  txns: alpTxns,
  actions: [
    { id: "a1", label: "Freeze outbound + escalate to MLRO — confirmed SDN match; blocking obligation", desc: "Reject future Sorokin payments, freeze available funds per sanctions policy, escalate immediately — a true match carries a blocking and reporting duty.", grade: "best", feedback: "Correct — once secondary identifiers confirm, this is a strict-liability exposure. Freeze, block, escalate to the MLRO/sanctions officer, document the identifier match. Speed matters: every hour unblocked is exposure." },
    { id: "a2", label: "Escalate to L2 — hold payments pending sanctions-officer review", desc: "Stop new Sorokin wires and hand to L2 for sanctions confirmation before freezing.", grade: "ok", feedback: "Reasonable if policy allows a short verification window — but DOB+address already align; most programmes treat confirmed-identifier matches as freeze-first, verify-second." },
    { id: "a3", label: "RFI the customer — ask about the Sorokin payments", desc: "Request explanation before deciding; customer is PEP so approach carefully.", grade: "bad", feedback: "Dangerous — you don't ask a sanctioned-payee question of the account and wait. Tipping-off risk plus ongoing exposure; the obligation triggers on the match, not on the customer's answer." },
    { id: "a4", label: "Close as namesake false positive", desc: "Different first name initial handling — clear it and note the PEP file separately.", grade: "bad", feedback: "The initial screen said 78% namesake — the secondary check says otherwise. Clearing on the weak identifier set while DOB/address align is exactly how strict-liability penalties happen." },
    { id: "a5", label: "File SAR but leave account operational", desc: "Report the suspicious activity, keep banking the customer.", grade: "ok", feedback: "SAR may well be right — but sanctions matches carry blocking duties that a SAR doesn't discharge. You'd file and still violate the sanctions rule." },
  ],
  proofHints: [
    "Name-only score was 78% — the decisive data is secondary: DOB 1968 + Ekaterinburg address",
    "SDN transliteration: 'Sorokin' vs 'Sorokin' — screen on identifiers, not name strings",
    "Payment #2 went out AFTER the first match — the queue didn't block",
    "Meridian Advisory FZE (7 weeks old, UAE) received $27k days later — layer-out",
    "Crypto purchase $12k — undeclared, new for this entity",
    "UBO is a flagged PEP with EDD 14 months overdue — compounding failure",
  ],
  hints: [
    "The alert has TWO parts — read the rule name again. What two obligations does this case actually carry?",
    "In parties, compare 'V. Sorokin' against the SDN description in the alert summary — which identifiers match and which don't?",
    "Look at the statement order: when did the SECOND Sorokin payment happen relative to the first match? What does that tell you about the queue's controls?",
    "Check the KYC tab — when was this PEP's EDD last refreshed, and what does a stale PEP file mean for the relationship decision?",
  ],
  debrief: {
    headline: "Confirmed sanctions match + stale PEP file — freeze, block, escalate",
    findings: [
      "Sanctions screening isn't a name game — transliteration defeats string matching; DOB, address and nationality are the identifiers that decide.",
      "A true match creates blocking and reporting duties immediately — 'probably a namesake' is not a defence once secondary identifiers align.",
      "The second Sorokin payment after the first match is a process failure: matches must be hard-blocked pending disposition, not just flagged.",
      "PEP and sanctions failures compound — the stale EDD means even the customer-risk decision was unmade when the sanctions hit landed.",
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
  {
    id: "thursday-compliance",
    title: "Thursday Compliance Floor",
    shift: "Shift B · 09:00–17:30",
    blurb:
      "The harder half of the desk: a periodic CDD review catching profile drift, and a sanctions fuzzy match that turns out to be real. EDD decisions, risk re-rates and blocking obligations — the calls that get examined.",
    startClock: "09:00",
    endClock: "17:30",
    cases: [merCase, alpCase],
  },
];
