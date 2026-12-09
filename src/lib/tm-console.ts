// US transaction-monitoring console scenarios — FinCEN BSA regime.
// Each alert is worked end-to-end: review ledger → check profile → disposition.

export interface TmTxn {
  id: string;
  date: string;
  desc: string;
  counterparty: string;
  amount: number;
  direction: "in" | "out";
  channel: string;
}

export interface TmAlert {
  id: string;
  rule: string;
  customer: string;
  risk: "High" | "Medium" | "Low";
  openedDaysAgo: number;
  summary: string;
  profile: string[];
  ledger: TmTxn[];
  // analyst actions available; exactly the "correct" disposition scores full marks
  options: {
    label: string;
    kind: "close" | "escalate" | "sar" | "info";
    correct?: boolean;
    partial?: boolean;
    feedback: string;
  }[];
}

export const TM_ALERTS: TmAlert[] = [
  {
    id: "TM-1042",
    rule: "STR-114 · Structuring (cash)",
    customer: "QuickCash Solutions LLC",
    risk: "High",
    openedDaysAgo: 2,
    summary:
      "6 cash deposits of $9,400–$9,800 within 4 days across 3 branches — all just under the $10,000 CTR threshold — followed by same-day outbound wires.",
    profile: [
      "Business account, 14 months old — declared business: food-truck catering",
      "No prior cash activity on file; KYC revenue estimate $8k/mo",
      "Deposits made by 3 different individuals, each stating they deposit 'for a friend'",
      "Outbound wires settle to 'Silverline Ventures LLC', Nevada — formed 6 weeks ago, no web presence",
    ],
    ledger: [
      { id: "t1", date: "Mar 03", desc: "Cash deposit — Branch 114", counterparty: "Third-party depositor", amount: 9400, direction: "in", channel: "Branch cash" },
      { id: "t2", date: "Mar 04", desc: "Cash deposit — Branch 207", counterparty: "Third-party depositor", amount: 9650, direction: "in", channel: "Branch cash" },
      { id: "t3", date: "Mar 05", desc: "Cash deposit — Branch 114", counterparty: "Third-party depositor", amount: 9800, direction: "in", channel: "Branch cash" },
      { id: "t4", date: "Mar 05", desc: "Outbound wire — same day", counterparty: "Silverline Ventures LLC", amount: 28700, direction: "out", channel: "Wire" },
      { id: "t5", date: "Mar 06", desc: "Cash deposit — Branch 332", counterparty: "Third-party depositor", amount: 9200, direction: "in", channel: "Branch cash" },
      { id: "t6", date: "Mar 07", desc: "Cash deposit — Branch 207", counterparty: "Third-party depositor", amount: 9500, direction: "in", channel: "Branch cash" },
      { id: "t7", date: "Mar 07", desc: "Outbound wire — same day", counterparty: "Silverline Ventures LLC", amount: 28300, direction: "out", channel: "Wire" },
    ],
    options: [
      {
        label: "Close — amounts are under $10k so no CTR required",
        kind: "close",
        feedback:
          "Incorrect. The sub-threshold pattern IS the red flag — structuring exists precisely to evade the CTR. Six deposits by different people, immediate pass-through wires to a shell, unexplained business. This needs escalation, not closure.",
      },
      {
        label: "Request updated financials, then close if satisfactory",
        kind: "info",
        partial: true,
        feedback:
          "Partial. KYC refresh is a reasonable parallel step, but closing on it alone ignores active structuring — the pattern is behavioural, not documentary. Continue the investigation.",
      },
      {
        label: "Escalate to BSA Officer — suspicion threshold met, SAR likely",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. Converging red flags — structuring, third-party depositors, pass-through to an opaque Nevada entity, unexplained revenue — meet the 'knows, suspects, or has reason to suspect' standard. The BSA Officer decides the SAR; your job is a clean escalation package.",
      },
      {
        label: "Flag to fraud ops — possible account takeover",
        kind: "escalate",
        feedback:
          "Wrong team. Deposits were made in person by distinct individuals claiming to act for friends — that's placement-layer laundering, not unauthorised access. Route to AML investigations.",
      },
    ],
  },
  {
    id: "TM-2077",
    rule: "VEL-208 · Velocity + high-risk corridor",
    customer: "Meridian Trade Holdings",
    risk: "High",
    openedDaysAgo: 1,
    summary:
      "Dormant Cyprus entity received $1.9M in 40 inbound wires over 72 hours, then fanned out 38 outbound wires to 31 jurisdictions — several in sanctioned-region corridors.",
    profile: [
      "Offshore entity (Cyprus), account opened 3 years ago — dormant 14 months",
      "Declared activity: 'general trading' — no industry detail on file",
      "Inbound wires from 9 unrelated companies across 6 countries",
      "Outbound wires include corridors to jurisdictions under OFAC advisories",
    ],
    ledger: [
      { id: "t1", date: "Mar 09", desc: "Inbound wire — 9 originators", counterparty: "9 unrelated corporates (6 countries)", amount: 475000, direction: "in", channel: "Wire" },
      { id: "t2", date: "Mar 10", desc: "Inbound wire — aggregator", counterparty: "Baltic Trade Hub OÜ", amount: 620000, direction: "in", channel: "Wire" },
      { id: "t3", date: "Mar 10", desc: "Outbound wires ×12 — fan-out", counterparty: "31 beneficiaries, incl. high-risk corridors", amount: 548000, direction: "out", channel: "Wire" },
      { id: "t4", date: "Mar 11", desc: "Inbound wire — aggregator", counterparty: "Caspian Commerce Ltd", amount: 805000, direction: "in", channel: "Wire" },
      { id: "t5", date: "Mar 11", desc: "Outbound wires ×26 — fan-out", counterparty: "Remainder of beneficiary list", amount: 812000, direction: "out", channel: "Wire" },
      { id: "t6", date: "Mar 12", desc: "Balance sweep — fee", counterparty: "Bank charges", amount: 3200, direction: "out", channel: "Internal" },
    ],
    options: [
      {
        label: "Close — trade finance can legitimately look like this",
        kind: "close",
        feedback:
          "Incorrect. Legitimate trade flows show invoice linkage, repeat known counterparties and declared corridors. Dormant-then-explosive velocity, unrelated originators and sanctioned-adjacent corridors is layering behaviour — investigate before closing.",
      },
      {
        label: "Escalate to BSA Officer — possible layering / sanctions nexus",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. Rapid in-and-out through an opaque offshore entity with high-risk corridors meets the suspicion standard. Escalate with the corridor list — the BSA Officer will assess sanctions exposure and SAR need.",
      },
      {
        label: "Freeze the account immediately under OFAC authority",
        kind: "escalate",
        partial: true,
        feedback:
          "Partial — protective action may be warranted, but only the BSA Officer/compliance can direct a freeze, and only on a sanctions nexus. You escalate with recommendations, not unilateral freezes.",
      },
      {
        label: "Request trade invoices and close if provided",
        kind: "info",
        partial: true,
        feedback:
          "Partial — documents are worth requesting, but 'close if provided' skips the corridor and dormancy analysis. Escalate while gathering EDD in parallel.",
      },
    ],
  },
  {
    id: "TM-3310",
    rule: "SAN-099 · Sanctions fuzzy match",
    customer: "Omar Haddad",
    risk: "Medium",
    openedDaysAgo: 0,
    summary:
      "Wire payment to 'O. Haddad General Trading', Dubai — 87% name match to an SDN-listed entity. Address on file differs; customer claims common name coincidence.",
    profile: [
      "Retail customer, 5 years tenure — declared occupation: import/export consultant",
      "KYC address: Dearborn, MI — wire destination: Dubai free-zone address",
      "Beneficiary 'O. Haddad General Trading' matches SDN entry 'Al-Haddad General Trading' at 87%",
      "First transaction to this beneficiary; amount $18,400 — above CTR threshold",
    ],
    ledger: [
      { id: "t1", date: "Mar 12", desc: "Outbound wire — first to beneficiary", counterparty: "O. Haddad General Trading, Dubai", amount: 18400, direction: "out", channel: "Wire" },
      { id: "t2", date: "Mar 12", desc: "Inbound ACH — client payment", counterparty: "Midwest Auto Parts LLC", amount: 9200, direction: "in", channel: "ACH" },
      { id: "t3", date: "Mar 13", desc: "Outbound wire — scheduled", counterparty: "Family support — Amman, JO", amount: 650, direction: "out", channel: "Wire" },
    ],
    options: [
      {
        label: "Close — fuzzy matches below 95% are auto-false-positives",
        kind: "close",
        feedback:
          "Incorrect. No fixed threshold auto-clears a sanctions hit — 87% with a plausible typographical variant is exactly what analysts must disposition manually. Common-name coincidence is a claim to verify, not assume.",
      },
      {
        label: "Escalate to sanctions compliance — do not release the wire pending disposition",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. Hold disposition per your bank's sanctions screening policy and escalate to the sanctions team with the match score, beneficiary details and the customer's explanation. OFAC strict liability makes this the highest-consequence alert type.",
      },
      {
        label: "Release the wire — customer is a US resident, SDN doesn't apply",
        kind: "close",
        feedback:
          "Dangerous. SDN restrictions apply to dealings with listed parties regardless of where the customer sits — a US person cannot lawfully wire funds to a listed entity. Strict liability applies.",
      },
      {
        label: "File a SAR on the customer immediately",
        kind: "sar",
        feedback:
          "Overreach — a potential sanctions match isn't yet 'suspicion' of money laundering. The disposition path is sanctions review first; SAR only if the review confirms suspicious activity.",
      },
    ],
  },
  {
    id: "TM-4471",
    rule: "PEP-055 · PEP transaction monitoring",
    customer: "Elena Vasquez",
    risk: "Medium",
    openedDaysAgo: 3,
    summary:
      "Transactions flagged on a PEP-tagged account: large real-estate wire, cash-intensive business deposits, and transfers to a jurisdiction matching her family's origin.",
    profile: [
      "PEP tag: sister of a regional deputy minister (Tier 2)",
      "Declared business: import/export — cash-intensive category",
      "Account upgraded to Enhanced Due Diligence at onboarding",
      "Expected activity profile: $20–60k/mo — current month: $310k",
    ],
    ledger: [
      { id: "t1", date: "Feb 28", desc: "Inbound wire — property purchase", counterparty: "Coral Gables Realty Escrow", amount: 145000, direction: "in", channel: "Wire" },
      { id: "t2", date: "Mar 02", desc: "Cash deposits ×4 — below CTR", counterparty: "Branch 118", amount: 38200, direction: "in", channel: "Branch cash" },
      { id: "t3", date: "Mar 04", desc: "Outbound wire — family support", counterparty: "Vasquez family, Valencia, ES", amount: 22000, direction: "out", channel: "Wire" },
      { id: "t4", date: "Mar 06", desc: "Cash deposits ×3 — below CTR", counterparty: "Branch 204", amount: 27400, direction: "in", channel: "Branch cash" },
      { id: "t5", date: "Mar 09", desc: "Outbound wire — real estate", counterparty: "852 Ocean Drive LLC", amount: 89000, direction: "out", channel: "Wire" },
    ],
    options: [
      {
        label: "Close — PEP status alone isn't suspicious activity",
        kind: "close",
        partial: true,
        feedback:
          "Partially true — PEP status isn't itself suspicious. But this account also shows 5× expected volume, sub-CTR cash patterning and real-estate flows through an opaque LLC. That's a profile change requiring review, not closure.",
      },
      {
        label: "Escalate to BSA Officer — PEP + unexplained wealth indicators",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. PEP status raises the baseline; the trigger here is activity inconsistent with the EDD profile — volume 5× expected, cash patterning, opaque property vehicles. Escalate for possible SAR and enhanced monitoring.",
      },
      {
        label: "Offboard the customer immediately",
        kind: "escalate",
        feedback:
          "Premature. Offboarding is a compliance decision requiring documented rationale — and SAR rules may require continued monitoring/reporting. Escalate; don't act unilaterally.",
      },
      {
        label: "Request source-of-wealth documentation only",
        kind: "info",
        partial: true,
        feedback:
          "Partial — SOW documentation is exactly the right EDD step, but it belongs inside an escalated review, not as a standalone close-if-satisfactory action.",
      },
    ],
  },
  {
    id: "TM-5590",
    rule: "TBA-071 · Trade-based anomaly",
    customer: "Pacific Rim Imports Inc.",
    risk: "Low",
    openedDaysAgo: 5,
    summary:
      "Invoice values for 'electronics components' consistently 40–60% above market benchmarks; payments routed via third-country intermediaries.",
    profile: [
      "Importer, 6 years tenure — declared HS codes: consumer electronics",
      "Pays suppliers via freight forwarder accounts in 2 intermediary jurisdictions",
      "Trade volumes stable; no prior TM alerts in 24 months",
      "Invoices reviewed show unit prices 40–60% above comparable imports",
    ],
    ledger: [
      { id: "t1", date: "Jan 15", desc: "Wire — supplier invoice #A-221", counterparty: "Via SG intermediary", amount: 412000, direction: "out", channel: "Wire" },
      { id: "t2", date: "Feb 11", desc: "Wire — supplier invoice #A-238", counterparty: "Via HK intermediary", amount: 388000, direction: "out", channel: "Wire" },
      { id: "t3", date: "Mar 02", desc: "Wire — supplier invoice #A-255", counterparty: "Via SG intermediary", amount: 445000, direction: "out", channel: "Wire" },
      { id: "t4", date: "Mar 02", desc: "Inbound ACH — customer payment", counterparty: "BigBox Retail Corp", amount: 198000, direction: "in", channel: "ACH" },
    ],
    options: [
      {
        label: "Close — over-invoicing is a commercial dispute, not money laundering",
        kind: "close",
        feedback:
          "Incorrect. Over/under-invoicing through opaque intermediaries is a classic TBML technique — value is moved across borders disguised as trade. Persistent 40–60% price anomalies with third-country routing meet the review threshold.",
      },
      {
        label: "Escalate for TBML review — over-invoicing + intermediary routing",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. Persistent invoice-value anomalies routed through intermediaries is the textbook TBML pattern from the FATF trade-based laundering typologies. Escalate with the invoice comparisons — trade-finance specialists will verify against market data.",
      },
      {
        label: "Report to customs authorities directly",
        kind: "escalate",
        feedback:
          "Wrong channel — over-invoicing referrals go through your bank's trade-finance compliance, not directly to customs. Escalate internally with the invoice evidence.",
      },
      {
        label: "Request updated invoices and close if consistent",
        kind: "info",
        partial: true,
        feedback:
          "Partial — document requests help, but the anomaly is cross-invoice and cross-jurisdiction; a single updated invoice won't resolve a 3-invoice pattern. Escalate the pattern.",
      },
    ],
  },
];

export const SAR_CLOCK_DAYS = 30; // FinCEN: file within 30 days of initial detection
