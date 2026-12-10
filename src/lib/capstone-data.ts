// Capstone Case File — the full-investigation drill: one customer file
// taken end-to-end like a real case. Stage 1 KYC risk rating, Stage 2
// transaction triage, Stage 3 SAR decision + narrative, Stage 4 examiner
// questions. Every stage feeds the next — a missed red flag in stage 1
// should change your stage-3 answer.

export type RiskBand = "low" | "medium" | "high";

/* ---------------- Stage 1: KYC / CDD review ---------------- */

export interface CapstoneKyc {
  customer: string;
  segment: string;
  facts: string[];
  /** risk band a calibrated analyst assigns */
  answerBand: RiskBand;
  /** CDD elements genuinely missing from the file (multi-select) */
  missingElements: string[];
  /** candidate elements shown to the learner */
  elementOptions: string[];
  explanation: string;
}

export const CAPSTONE_KYC: CapstoneKyc = {
  customer: "Meridian Freight Systems Ltd",
  segment: "Corporate — freight forwarding · onboarded 14 months ago",
  facts: [
    "UK-registered company, 6 employees, declares 'freight forwarding & customs clearance'",
    "Ownership: 100% held by 'Baltic Holdings SA' (Panama) — nominee director listed, no natural-person UBO identified on file",
    "Source of wealth: 'retained earnings' — no financial statements provided",
    "Transaction profile: weekly USD wires to 'Gulf Shipping Services' (Dubai) + EUR invoices to EU clients",
    "Two transactions flagged by TM: $92k and $88k wires 3 days apart, both just under review threshold",
    "Adverse media: none found; sanctions screening: clear",
  ],
  answerBand: "high",
  missingElements: [
    "Natural-person UBO identification",
    "Source-of-wealth documentation",
    "Ownership-structure documentation (Panama entity)",
  ],
  elementOptions: [
    "Natural-person UBO identification",
    "Source-of-wealth documentation",
    "Ownership-structure documentation (Panama entity)",
    "Customer's VAT registration certificate",
    "Board resolution authorising the Dubai payments",
    "Audited financial statements for FY-2024",
  ],
  explanation:
    "Unresolved UBO through a Panama holdco + undocumented SOW + nominee director = high risk on three independent drivers. VAT certs and board resolutions are operational documents, not CDD elements. The missing items are exactly what EDD must obtain before the relationship continues.",
};

/* ---------------- Stage 2: transaction triage ---------------- */

export interface CapstoneTxn {
  id: string;
  date: string;
  desc: string;
  amount: string;
  suspicious: boolean;
}

export const CAPSTONE_TXNS: CapstoneTxn[] = [
  { id: "t1", date: "2025-01-06", desc: "Invoice payment — EU client, freight services, matches declared activity", amount: "€14,200", suspicious: false },
  { id: "t2", date: "2025-01-08", desc: "USD wire $92,000 to 'Gulf Shipping Services' Dubai — invoice INV-0042 references 'consulting' not freight", amount: "$92,000", suspicious: true },
  { id: "t3", date: "2025-01-09", desc: "EUR collection €8,900 from declared EU client — matches contract", amount: "€8,900", suspicious: false },
  { id: "t4", date: "2025-01-11", desc: "USD wire $88,000 to same Dubai beneficiary — second 'consulting' invoice, 3 days after first", amount: "$88,000", suspicious: true },
  { id: "t5", date: "2025-01-13", desc: "Cash deposit £4,800 — customer states 'office petty cash reimbursement'", amount: "£4,800", suspicious: false },
  { id: "t6", date: "2025-01-15", desc: "Third wire $95,000 to Dubai entity — customer now calls it 'agent commission', no invoice produced", amount: "$95,000", suspicious: true },
  { id: "t7", date: "2025-01-18", desc: "Salary run — 6 employees, total £31,000, matches payroll records", amount: "£31,000", suspicious: false },
  { id: "t8", date: "2025-01-20", desc: "Wire $47,000 to 'Baltic Holdings SA' Panama — 'management fee', exceeds annual revenue", amount: "$47,000", suspicious: true },
];

/* ---------------- Stage 3: SAR decision + narrative ---------------- */

export type SarDecision = "file" | "more_info" | "close";

export const CAPSTONE_SAR: {
  decisionOptions: { id: SarDecision; label: string; desc: string }[];
  answer: SarDecision;
  narrativeElements: { id: string; label: string; patterns: string[] }[];
  modelNarrative: string[];
  explanation: string;
} = {
  decisionOptions: [
    { id: "file", label: "File SAR — suspicion standard met", desc: "Facts + typology support a reportable suspicion" },
    { id: "more_info", label: "Request more information first", desc: "RFI the customer/counterparty before deciding" },
    { id: "close", label: "Close — legitimate freight business", desc: "Explained by declared activity" },
  ],
  answer: "file",
  narrativeElements: [
    { id: "who", label: "Who — customer + counterparties identified", patterns: ["meridian", "gulf shipping", "baltic holdings", "customer", "entity"] },
    { id: "what", label: "What — the suspicious transactions described", patterns: ["wire", "transfer", "payment", "\\$\\d", "usd", "eur", "usd"] },
    { id: "when", label: "When — dates or timeframe stated", patterns: ["january", "2025", "\\d{4}", "days", "week"] },
    { id: "where", label: "Where — jurisdictions/corridors", patterns: ["dubai", "panama", "uk", "uae", "jurisdiction", "corridor"] },
    { id: "why", label: "Why suspicious — typology named", patterns: ["structuring", "layering", "tbml", "trade", "over.?invoic", "suspicious", "unusual", "mismatch", "nominee", "ubo"] },
    { id: "how", label: "How it moves — the mechanism explained", patterns: ["invoice", "consulting", "management fee", "agent", "freight", "forward", "pass.?through", "channel"] },
  ],
  modelNarrative: [
    "Meridian Freight Systems Ltd (UK) received three USD wires totaling $275,000 to Gulf Shipping Services (Dubai) between 8-20 January 2025, each just below the $100k review threshold.",
    "Invoices described the payments as 'consulting' and 'agent commission' — inconsistent with the customer's declared freight-forwarding activity and its actual invoice flow to EU clients.",
    "A fourth wire of $47,000 went to Baltic Holdings SA (Panama), the customer's sole shareholder — a nominee structure with no identified UBO, suggesting pass-through layering to an offshore owner.",
    "Suspicion: trade-based layering via fabricated service invoices, structuring below review thresholds, and concealment of beneficial ownership — potential TBML/sanctions-evasion corridor via Dubai.",
  ],
  explanation:
    "The facts meet the suspicion standard: unexplained service invoices to a Dubai entity + sub-threshold clustering + unexplained offshore 'management fee' + unresolved UBO. An SAR is required within 30 days of detection. 'More info' was already tried implicitly — the customer changed the story from 'consulting' to 'agent commission' when questioned, which itself is a red flag.",
};

/* ---------------- Stage 4: examiner questions ---------------- */

export interface CapstoneExamQ {
  id: string;
  question: string;
  options: string[];
  answer: number;
  why: string;
}

export const CAPSTONE_EXAM: CapstoneExamQ[] = [
  {
    id: "ex1",
    question: "The TM alert fired on 8 January but the SAR wasn't filed until analyst review completed on 12 February — 35 days later. What went wrong?",
    options: [
      "Nothing — SAR deadline is 30 days from filing decision, not detection",
      "The SAR deadline runs from when the institution knew or should have known of the suspicious activity — detection + internal delay doesn't stop the clock; 35 days is a late filing",
      "The deadline only applies to law enforcement, not banks",
      "The analyst should have filed a CTR instead",
    ],
    answer: 1,
    why: "FinCEN's 30-day clock runs from awareness of suspicious activity — internal investigation time counts against it. The continuing-activity provision exists precisely because investigations take time; you file on suspicion, not proof.",
  },
  {
    id: "ex2",
    question: "An examiner asks: 'Why didn't your CDD catch the Panama nominee structure at onboarding?' The best answer is:",
    options: [
      "Our screening tool doesn't check offshore registries",
      "CDD at onboarding was deficient — the file lacked UBO identification and SOW documentation that FATF R.10/R.22 require for a high-risk structure; the gap should have been remediated or the account declined before the wires flowed",
      "The customer lied on the application",
      "Panama entities are always high risk so we would have caught it",
    ],
    answer: 1,
    why: "Examiners don't accept tool limitations as excuses — the control failed at onboarding. The honest answer names the CDD gap, its root cause, and the remediation (retroactive EDD + lookback on similar files).",
  },
  {
    id: "ex3",
    question: "The customer's board now claims the Dubai wires were 'prepaid freight services'. What's the correct investigative step?",
    options: [
      "Accept the explanation — freight companies pay freight agents",
      "Verify against the vessel manifests and bills of lading — if the 'prepaid services' don't correspond to actual shipments, the explanation fails and the SAR narrative gets stronger",
      "File a second SAR with the new explanation",
      "Close the case — customer cooperated",
    ],
    answer: 1,
    why: "New explanations after SAR filing are standard — test them against independent evidence (shipping docs, AIS, bills of lading). Cooperation that produces verifiable documents is reassuring; cooperation that produces only assertions is not.",
  },
];
