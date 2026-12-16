/* AML/KYC Drill Bank — 200 generated disposition drills, "noob to hero".
   Ten domains × five levels × four variants. Deterministic (seeded) so the
   same case file renders identically every visit. Each drill is a compact
   case: narrative + signals + context → pick Suspicious / Legitimate /
   Unclear, then read the senior-analyst explanation. */

export type DrillVerdict = "suspicious" | "legitimate" | "unclear";
export type DrillLevel = "Novice" | "Intermediate" | "Advanced" | "Expert" | "Hero";

export interface DrillCase {
  id: string;
  ref: string;
  domain: string;
  level: DrillLevel;
  title: string;
  narrative: string;
  signals: string[];
  context: string[];
  answer: DrillVerdict;
  explanation: string;
}

export const DRILL_LEVELS: { id: DrillLevel; blurb: string }[] = [
  { id: "Novice", blurb: "Obvious patterns — learn to spot the classic tells" },
  { id: "Intermediate", blurb: "Familiar typologies with realistic noise" },
  { id: "Advanced", blurb: "Subtler layering — fewer, weaker signals" },
  { id: "Expert", blurb: "Red herrings and edge cases — judgement calls" },
  { id: "Hero", blurb: "Ambiguous files where the desk lead disagrees — earn the grade" },
];

export const DRILL_OPTIONS: { id: DrillVerdict; label: string; desc: string }[] = [
  {
    id: "suspicious",
    label: "Suspicious — escalate",
    desc: "Document red flags, open an investigation / SAR assessment",
  },
  {
    id: "legitimate",
    label: "Legitimate — clear",
    desc: "Activity reconciles with the profile and source of funds",
  },
  {
    id: "unclear",
    label: "Unclear — verify & monitor",
    desc: "Step-up authentication, request information, watch 24–72h",
  },
];

/* ------------------------------ rng -------------------------------- */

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

const pickN = <T,>(r: () => number, arr: readonly T[], n: number): T[] => {
  const copy = [...arr];
  const out: T[] = [];
  while (out.length < n && copy.length) {
    out.push(copy.splice(Math.floor(r() * copy.length), 1)[0]);
  }
  return out;
};

/* --------------------------- pools --------------------------------- */

const FIRST = ["Amara", "Jonas", "Priya", "Tomas", "Leila", "Marcus", "Ingrid", "Ravi", "Sofia", "Kwame", "Elena", "Omar", "Nadia", "Felix", "Yuki", "Andre", "Maya", "Dmitri", "Clara", "Hassan", "Lena", "Victor", "Aisha", "Pavel", "Renata", "Samuel", "Zara", "Ivan", "Tessa", "Oluwaseun"] as const;
const LAST = ["Okafor", "Lindqvist", "Moreau", "Petrov", "Haddad", "Novak", "Ferreira", "Kowalski", "Tanaka", "Mensah", "Rossi", "Ali", "Dubois", "Serrano", "Weber", "Costa", "Ivanova", "Nakamura", "Bakker", "Farouk", "Larsen", "Ricci", "Adeyemi", "Silva", "Kaur", "Mbeki", "Fischer", "Costa", "Reyes", "Novakova"] as const;
const BUS = ["Meridian Foods Ltd", "Cobalt Trading FZE", "Harbourline Logistics", "Atlas Components GmbH", "Bluefin Textiles", "Northgate Imports", "Silverline Ventures", "Redwood Supplies Inc", "Ironpeak Manufacturing", "Solstice Trading Co", "Kestrel Freight", "Aurora Digital Services", "Beacon Wholesale", "Cascade Retail Group", "Delta Provisions", "Everline Holdings", "Frontier Exports", "Granite Supply Co", "Halcyon Trading", "Juniper Goods"] as const;
const JURIS = ["UAE (DMCC)", "Hong Kong", "Singapore", "Cyprus", "Malta", "Lithuania", "Panama", "BVI", "Seychelles", "Estonia", "Turkey", "Mauritius", "Delaware (US)", "UK", "Germany", "Switzerland"] as const;
const HIGH_RISK = ["Myanmar", "Belarus", "Russia", "Iran", "North Korea", "Venezuela", "Syria", "Cuba"] as const;
const CITIES = ["London", "Dubai", "Singapore", "Limassol", "Tallinn", "Panama City", "Casablanca", "Lagos", "Istanbul", "Hong Kong", "Frankfurt", "Nicosia", "Valletta", "Vilnius", "Tbilisi"] as const;

const person = (r: () => number) => `${pick(r, FIRST)} ${pick(r, LAST)}`;
const money = (r: () => number, lo: number, hi: number) =>
  `$${Math.round(lo + r() * (hi - lo)).toLocaleString()}`;

/* ------------------------- level shaping ---------------------------- */

const LEVELS: DrillLevel[] = ["Novice", "Intermediate", "Advanced", "Expert", "Hero"];
const LEVEL_CFG: Record<DrillLevel, { sigMin: number; sigMax: number; decoys: number }> = {
  Novice: { sigMin: 5, sigMax: 5, decoys: 0 },
  Intermediate: { sigMin: 4, sigMax: 4, decoys: 1 },
  Advanced: { sigMin: 3, sigMax: 3, decoys: 2 },
  Expert: { sigMin: 2, sigMax: 3, decoys: 3 },
  Hero: { sigMin: 2, sigMax: 2, decoys: 3 },
};

const DECOYS = [
  "Customer has travelled internationally twice in the past year for business",
  "Account shows a long-standing relationship with a local gym membership",
  "Customer recently updated their phone number — no adverse media found",
  "Employer confirmed the salary deposits match the declared income",
  "Customer asked about mortgage pre-approval last month — standard retail activity",
  "Address verified via utility bill dated within 90 days",
  "Customer's transaction history includes regular payroll and utility payments",
  "No prior alerts on this customer in the last 36 months",
  "Customer attended a fraud-awareness webinar the bank hosted",
  "Standing orders to a verified family member in another country — longstanding",
] as const;

/* ------------------------- archetype type -------------------------- */

interface Archetype {
  truth: DrillVerdict;
  title: (r: () => number) => string;
  narrative: (r: () => number) => string;
  signals: string[];
  contextOk: string[];
  explanation: (r: () => number) => string;
}

/* ======================= DOMAIN 1 — STRUCTURING ===================== */

const STRUCTURING: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "Sub-threshold cash pattern",
    narrative: (r) =>
      `A retail customer made ${pick(r, ["nine", "eleven", "twelve"])} cash deposits over ${pick(r, ["6", "8", "10"])} days, each between $8,200 and $9,600 — all under the $10,000 CTR threshold. The deposits come from three branches ${pick(r, ["40", "60", "80"])} km apart.`,
    signals: [
      "Every deposit sits in a narrow band just under the reporting threshold",
      "Deposits spread across multiple branches on the same days",
      "Customer's profile: salaried employee, declared cash income minimal",
      "Funds withdrawn within 24–48h in a single wire to a new payee",
      "No matching point-of-sale or business activity to explain cash volume",
    ],
    contextOk: [
      "Customer runs a small market stall — some cash income is plausible",
      "Deposits are mostly round amounts consistent with till takings",
    ],
    explanation: () =>
      "The banding is the tell — humans don't naturally cluster receipts $400–$1,800 under a reporting line. Structuring (smurfing) is itself the offence regardless of whether each deposit is legal. Escalate: tag the pattern, request source of funds, SAR assessment. Do NOT close as 'under threshold'.",
  },
  {
    truth: "suspicious",
    title: () => "Peer-to-peer app smurfing",
    narrative: (r) =>
      `An account received ${pick(r, ["14", "18", "22"])} inbound P2P payments over one weekend, each between $1,900 and $4,800 from ${pick(r, ["11", "14", "17"])} different senders. Within hours of each credit, equivalent amounts left via a single outbound transfer to an exchange wallet.`,
    signals: [
      "Fan-in from many unrelated senders in a compressed window",
      "Immediate near-100% pass-through to one destination",
      "Senders have no social or transactional history with the customer",
      "P2P descriptions are boilerplate ('payment', 'for goods')",
      "Account opened 3 weeks ago with minimal prior activity",
    ],
    contextOk: ["Customer claims to run a weekend market stall"],
    explanation: () =>
      "This is a funnel/mule pattern: many small inbound legs pooled and forwarded. The 'market stall' story can't explain 17 unrelated digital senders or instant consolidation. Escalate — the account is likely a pass-through node, not a merchant.",
  },
  {
    truth: "legitimate",
    title: () => "Genuine cash business deposits",
    narrative: (r) =>
      `A restaurant owner deposits ${pick(r, ["$6,400", "$8,900", "$11,200"])} in cash twice weekly — amounts vary with weekends and holidays. The business is ${pick(r, ["3", "5", "7"])} years old, tax filings match declared revenue, and card-terminal settlements corroborate takings.`,
    signals: [
      "Cash volume matches POS and card settlement data",
      "Deposits cluster on weekends and pre-holiday periods — normal restaurant rhythm",
      "Three years of consistent, explainable history",
      "Declared revenue on file matches banked takings within tolerance",
      "Supplier payments are regular and documented",
    ],
    contextOk: [],
    explanation: () =>
      "Cash-intensive businesses legitimately bank cash. What separates this from structuring: the volume reconciles with POS/card data, timing follows business rhythms, and the customer has years of corroborated history. Clear it — but note the rule: verify the business story with data, don't assume 'cash = suspicious'.",
  },
  {
    truth: "unclear",
    title: () => "First-time large cash deposit",
    narrative: (r) =>
      `A customer deposited ${money(r, 9000, 24000)} in cash — their first cash transaction in ${pick(r, ["2", "4", "6"])} years. They explained it as proceeds from selling a vehicle privately. No sale documentation was provided with the deposit.`,
    signals: [
      "First-ever cash deposit after years of card/ACH-only activity",
      "Amount exceeds typical private-sale proceeds",
      "No supporting documentation at time of deposit",
      "Customer became vague when asked for the buyer's details",
    ],
    contextOk: [
      "Vehicle registration shows a car owned for 8 years — sale is plausible",
      "Customer provided a bill of sale two days later naming a real buyer",
    ],
    explanation: () =>
      "A single large unexplained cash deposit is an RFI trigger, not a SAR trigger. Here the story was plausible AND partially corroborated — the right move is step-up verification and monitoring, then close if documentation checks out. Escalating every odd deposit burns investigation capacity; ignoring a pattern is how cases are missed.",
  },
];

/* ===================== DOMAIN 2 — LAYERING =========================== */

const LAYERING: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "Velocity pass-through",
    narrative: (r) =>
      `In ${pick(r, ["9", "12", "15"])} days, ${pick(r, ["$80,000", "$120,000", "$190,000"])} flowed in via ${pick(r, ["6", "9", "12"])} wires from unrelated corporates, then out in ${pick(r, ["3", "4", "5"])} wires to first-time counterparties in ${pick(r, JURIS)} — ${pick(r, ["94%", "97%", "99%"])} of inflows forwarded within ${pick(r, ["6", "12", "24"])} hours.`,
    signals: [
      "Near-total pass-through with no retained float",
      "Inflow sources are unrelated corporates with no trade relationship",
      "Outflow counterparties incorporated within the last year",
      "Round-amount wires — no commercial rationale for exact multiples",
      "Account dormant for 8–20 months before the burst",
    ],
    contextOk: ["Customer describes itself as a 'consulting firm'"],
    explanation: () =>
      "Classic layering: funds in, reshaped, out — the account is a pipe, not a business. 'Consulting' with 99% same-week pass-through and no retainage fails the commercial-rationale test. Escalate with the flow map; the counterparties are the next layer of the investigation.",
  },
  {
    truth: "suspicious",
    title: () => "Round-trip self-dealing",
    narrative: (r) =>
      `An entity wired ${money(r, 40000, 120000)} to a ${pick(r, JURIS)} company, which wired back ${pick(r, ["85%", "92%", "97%"])} within ${pick(r, ["3", "5", "8"])} days under a different invoice reference. Both entities share a registered agent and ${pick(r, ["one", "two"])} directors appear on both boards.`,
    signals: [
      "Funds leave and return to related parties — no external commercial sink",
      "Shared registered agent and overlapping directors",
      "Invoice references don't match any delivered service",
      "Amounts chosen to stay below enhanced-due-diligence thresholds",
      "Both entities formed within 4–11 months of each other",
    ],
    contextOk: ["Customer claims the round-trip is 'intercompany treasury management'"],
    explanation: () =>
      "Money that leaves and comes back through a related entity has been 'washed' — the loop creates the appearance of legitimate turnover. Intercompany treasury claims need real transfer-pricing documentation; shared agents + overlapping boards + mismatched invoices say otherwise. Escalate as potential TBML/self-laundering.",
  },
  {
    truth: "legitimate",
    title: () => "Documented trade settlement",
    narrative: (r) =>
      `A manufacturer received ${money(r, 50000, 160000)} from a ${pick(r, ["7", "9", "12"])}-year buyer, paid ${pick(r, ["78%", "84%", "91%"])} onward to verified raw-material suppliers, and retained a margin consistent with ${pick(r, ["18%", "22%", "26%"])} gross profit. Bills of lading and inspection certificates are on file.`,
    signals: [
      "Retained margin matches the industry norm",
      "Onward payments go to long-standing, verified suppliers",
      "Trade documents reconcile — quantities, prices, Incoterms",
      "Buyer relationship spans nearly a decade",
      "Seasonal pattern consistent with prior years",
    ],
    contextOk: [],
    explanation: () =>
      "Pass-through is only suspicious when there's no commercial reason for it. Here the margin is normal, documents reconcile, and counterparties are verified — the 'flow' IS the business. This is the calibration case: analysts who flag every high-velocity account drown in false positives and miss the real ones.",
  },
  {
    truth: "unclear",
    title: () => "Unexplained large inbound wire",
    narrative: (r) =>
      `A personal account received a single wire of ${money(r, 25000, 90000)} from ${person(r)} in ${pick(r, CITIES)}, described as 'loan repayment'. The customer has no loan agreement on file and can't recall the lender's full name.`,
    signals: [
      "Single large inbound with vague purpose ('loan repayment')",
      "No loan documentation on file",
      "Sender has no prior relationship with the customer",
      "Amount is not a round number — unusual for a repayment",
    ],
    contextOk: [
      "Customer mentioned repaying an old friend informally last year",
      "Sender's bank is in the customer's country of origin",
    ],
    explanation: () =>
      "One unexplained wire isn't a SAR — it's an RFI. 'Loan repayment' with no paperwork is suspicious-adjacent but entirely explicable; the correct move is request information (get the agreement, verify the sender), monitor for follow-on movement, and only escalate if the story doesn't hold. Precision beats volume.",
  },
];

/* ==================== DOMAIN 3 — TBML / TRADE ========================= */

const TBML: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "Over-invoiced trade payment",
    narrative: (r) =>
      `A ${pick(r, BUS)} paid ${money(r, 180000, 420000)} for 'industrial components' invoiced by a ${pick(r, JURIS)} supplier. Freight forwarder records show the actual cargo value at roughly ${pick(r, ["40%", "55%", "62%"])} of the invoice. The goods transited ${pick(r, HIGH_RISK)}.`,
    signals: [
      "Invoice value 1.6–2.5× the assessed cargo value",
      "Route transits a high-risk jurisdiction",
      "Supplier incorporated 3–9 months before first shipment",
      "HS codes on the invoice don't match the manifest description",
      "Payment settled via a third-party freight forwarder — not the supplier",
    ],
    contextOk: ["Customer has a 5-year trade relationship with the buyer side"],
    explanation: () =>
      "Over-invoicing launders the difference — the inflated margin is the illicit value converted to 'export revenue'. Freight docs vs invoice is the core TBML test. The third-party settlement and transit routing compound it. Escalate: this is trade-based money laundering with sanctions-overlay risk.",
  },
  {
    truth: "suspicious",
    title: () => "Phantom shipment — no goods moved",
    narrative: (r) =>
      `${pick(r, BUS)} wired ${money(r, 60000, 250000)} against an invoice for 'textile machinery'. Customs records show no corresponding export declaration, and the freight forwarder confirms no container was ever booked. The supplier's website went offline ${pick(r, ["2", "4", "6"])} weeks after payment.`,
    signals: [
      "No customs declaration for the declared shipment",
      "Freight forwarder has no booking record",
      "Supplier's web presence vanished after payment",
      "Payment description matches invoice but nothing physical moved",
      "Supplier address is a registered-agent mailbox",
    ],
    contextOk: [],
    explanation: () =>
      "The invoice IS the laundering instrument — when no goods move, the 'trade payment' is just a wire with extra paperwork. Phantom shipments are the cheapest TBML technique and the easiest to disprove with customs/freight data. Escalate immediately; funds may still be recoverable if the payee hasn't layered out.",
  },
  {
    truth: "legitimate",
    title: () => "Clean documented trade deal",
    narrative: (r) =>
      `A verified importer paid ${money(r, 90000, 300000)} for ${pick(r, ["precision parts", "packaging materials", "food ingredients", "textiles"])}. Commercial invoice, packing list, bill of lading and certificate of origin all reconcile; customs entry matches; the supplier has ${pick(r, ["6", "8", "11"])} years of audited history with other buyers.`,
    signals: [
      "Full document chain reconciles end-to-end",
      "Customs entry matches invoice value and HS codes",
      "Supplier has multi-year audited trading history",
      "Payment terms match the contract (LC/DP timing)",
      "No transit through higher-risk jurisdictions than necessary",
    ],
    contextOk: [],
    explanation: () =>
      "The answer to 'is this TBML?' is in the documents, not the amount. When invoice = packing list = bill of lading = customs entry and the counterparty has a real history, this is trade. TBML screening that flags documented deals teaches analysts to ignore the flag — calibration requires seeing the clean case too.",
  },
  {
    truth: "unclear",
    title: () => "Ambiguous dual-use cargo",
    narrative: (r) =>
      `An exporter shipped ${money(r, 140000, 380000)} of 'agricultural machinery parts' to a neutral-country buyer. The invoice is clean, but the freight manifest lists 'electronic components — dual-use category' and seals were photographed broken at the transit port.`,
    signals: [
      "Invoice description vs manifest classification mismatch",
      "Broken container seals at transit",
      "Dual-use category may require transit-state licence",
      "Buyer is new to this exporter",
    ],
    contextOk: [
      "Exporter has 4 years of clean shipments to this buyer's group",
      "HS code ambiguity is common for mixed machinery shipments",
    ],
    explanation: () =>
      "Sanctions and export controls attach to goods AND routes. This isn't a money-laundering question — it's a potential export-control violation needing specialist review. Right move: hold disposition, escalate to trade-compliance/sanctions team, request the export licence. Neither 'clear' nor 'SAR' alone is correct.",
  },
];

/* ================== DOMAIN 4 — SANCTIONS EVASION ===================== */

const SANCTIONS: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "Listed-entity payment via front",
    narrative: (r) =>
      `An outbound wire of ${money(r, 30000, 140000)} went to '${pick(r, BUS)}', registered in ${pick(r, JURIS)}. UBO research shows ${pick(r, ["91%", "100%"])} ownership traces to an entity on the ${pick(r, ["OFAC SDN", "EU consolidated", "UK OFSI"])} list via ${pick(r, ["two", "three"])} nominee layers.`,
    signals: [
      "Ownership chain reaches a designated entity",
      "Nominee layering obscures the controller",
      "Jurisdiction is a known sanctions-evasion hub",
      "Payment description is vague ('consulting services')",
      "No prior trade history with this counterparty",
    ],
    contextOk: [],
    explanation: () =>
      "The 50% rule does the work — ownership above 50% by a designated person/entity makes the counterparty itself designated. Screening caught the name; ownership research caught the evasion. Freeze, escalate to sanctions officer, do not tip off. False negatives here are the billion-dollar enforcement cases.",
  },
  {
    truth: "suspicious",
    title: () => "Third-party payment to designated person",
    narrative: (r) =>
      `Incoming wires from three unrelated corporates total ${money(r, 120000, 380000)}; payment references name '${person(r)}' — matching a PEP/sanctions-adjacent individual on a ${pick(r, ["government watchlist", "adverse-media database", "PEP register"])}. The account holder is a different person who says they 'never met the sender'.`,
    signals: [
      "Payment references name a listed individual the account holder doesn't know",
      "Multiple third parties paying into one account",
      "Account holder can't explain the relationship",
      "Rapid onward movement after credits",
    ],
    contextOk: ["Account holder claims the payments are 'family support'"],
    explanation: () =>
      "When payment references name someone else, the account is a pass-through for a designated or higher-risk party — the holder may be an unknowing mule or complicit. Either way: document, escalate for sanctions review and EDD on the true beneficiary. The 'family support' claim doesn't survive the three-sender pattern.",
  },
  {
    truth: "legitimate",
    title: () => "Name-match false positive",
    narrative: (r) =>
      `Screening flagged '${person(r)}' against an SDN entry for '${pick(r, LAST)}'. DOB differs by 14 years, nationality differs, and the customer's address history is ${pick(r, ["entirely domestic", "consistent over 9 years"])}. ${pick(r, ["No other identifiers match", "Passport number verified via issuing authority"])}.`,
    signals: [
      "Key identifiers don't match: DOB, nationality, address",
      "Name similarity only — common transliteration pattern",
      "Customer's life history is fully documented and domestic",
      "Transaction activity consistent with declared profile",
    ],
    contextOk: [],
    explanation: () =>
      "This is why screening has a false-positive workflow. Names collide — especially transliterated ones — but DOB + nationality + address history is dispositive here. Document the non-match reasoning, clear it, and keep the audit trail. The skill is NOT 'clear every fuzzy match' — it's 'clear it WITH documented identifier analysis'.",
  },
  {
    truth: "unclear",
    title: () => "Weak identifiers on possible match",
    narrative: (r) =>
      `A counterparty '${person(r)}' in ${pick(r, CITIES)} scored 78% on a sanctions fuzzy match. DOB is unavailable (cash customer), nationality is unknown, and the address is a serviced-office mailbox shared by ${pick(r, ["40", "70", "110"])} companies.`,
    signals: [
      "Match score in the ambiguous band (60–85%)",
      "Critical identifiers unavailable — cash/opaque customer",
      "Serviced-office address used by dozens of entities",
      "Jurisdiction has elevated sanctions risk",
    ],
    contextOk: ["Counterparty has been banking 2 years with consistent activity"],
    explanation: () =>
      "78% with no DOB or nationality is genuinely undecidable from open data — this is what 'verify' is for. Request EDD: passport, proof of address, source of funds. If identifiers still can't resolve the match, apply the institution's false-positive policy WITH documentation and consider de-risking. Both 'clear' and 'freeze' without investigation are wrong.",
  },
];

/* ===================== DOMAIN 5 — PEP / EDD =========================== */

const PEP: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "PEP unexplained wealth inflow",
    narrative: (r) =>
      `A customer identified as a ${pick(r, ["former deputy minister", "ex-state enterprise director", "retired general"])}'s ${pick(r, ["spouse", "adult child", "sister"])} received ${money(r, 200000, 900000)} in ${pick(r, ["property-linked", "investment", "cash"])} funds within ${pick(r, ["6", "12"])} months of onboarding. Declared source: 'family savings'.`,
    signals: [
      "PEP-family relationship identified but EDD file is thin",
      "Inflow vastly exceeds any plausible declared income",
      "'Family savings' can't be corroborated — no prior banking history",
      "Funds move to a newly purchased high-value asset quickly",
      "Customer is in a jurisdiction with elevated corruption risk",
    ],
    contextOk: ["Customer was introduced by an existing private-banking client"],
    explanation: () =>
      "PEP status attaches to family members — this customer's risk rating must already be High, and unexplained six-figure inflows from an unverifiable 'family savings' story is textbook unexplained-wealth red flag. Escalate: full EDD, source-of-wealth questionnaire, senior-management approval for the relationship.",
  },
  {
    truth: "suspicious",
    title: () => "PEP-connected business account",
    narrative: (r) =>
      `A corporate account for '${pick(r, BUS)}' shows UBO ${pick(r, ["70%", "85%"])} held by a person matching a ${pick(r, ["foreign PEP", "sanctioned-adjacent official"])} via nominee shareholders. Inflows of ${money(r, 150000, 600000)} arrive monthly from government-adjacent contractors; outflows go to ${pick(r, JURIS)} real-estate vehicles.`,
    signals: [
      "UBO concealed behind nominee shareholders — a PEP evasion pattern",
      "Revenue concentrated in government-contract payments",
      "Outflows to offshore property vehicles inconsistent with declared business",
      "Onboarding EDD doesn't mention the PEP connection at all",
    ],
    contextOk: ["Corporate registry filings appear clean on surface review"],
    explanation: () =>
      "Nominee layers around a PEP UBO + government-contract revenue + offshore property outflows is the corruption-investment profile. The clean registry is the point — the concealment IS the red flag. Escalate to MLRO; this likely needs a SAR and possible exit decision, not just EDD.",
  },
  {
    truth: "legitimate",
    title: () => "Verified PEP with strong EDD",
    narrative: (r) =>
      `A ${pick(r, ["junior opposition MP", "municipal councillor", "state-company middle manager"])} was onboarded as PEP-Medium. Full EDD on file: source of wealth verified via ${pick(r, ["audited parliamentary disclosures", "verified business interests", "documented inheritance"])}, senior approval obtained, ${pick(r, ["quarterly", "annual"])} refresh cycle running, and activity matches declared profile.`,
    signals: [
      "PEP status correctly identified and rated at onboarding",
      "Source of wealth independently verified with documents",
      "Senior-management approval documented",
      "Transaction pattern consistent with disclosed income",
      "Refresh cycle is current — EDD not stale",
    ],
    contextOk: [],
    explanation: () =>
      "PEP status isn't a verdict — it's a risk rating with a control response. This file shows the control working: identified, verified, approved, monitored. Clearing it isn't 'ignoring PEP risk', it's recognising that proportionate EDD already happened. (Note the nuance: 'junior MP' is PEP-Low — rating matters too.)",
  },
  {
    truth: "unclear",
    title: () => "Stale EDD — periodic review due",
    narrative: (r) =>
      `A High-risk PEP customer's periodic review is ${pick(r, ["6", "9", "11"])} months overdue. Since last review, activity roughly doubled — including wires to a ${pick(r, JURIS)} entity not previously seen. Customer hasn't responded to two outreach attempts.`,
    signals: [
      "High-risk customer with overdue periodic review",
      "Activity doubling without explanation",
      "New counterparty in elevated-risk jurisdiction",
      "Customer unresponsive to outreach — classic EDD risk",
    ],
    contextOk: [
      "Customer disclosed a property purchase that could explain some activity",
      "Previous reviews were clean with full documentation",
    ],
    explanation: () =>
      "This is a compliance-process case: you can't disposition what you can't verify. Correct sequence — escalate for expedited review, attempt contact via alternate channels, consider precautionary restrictions per policy, and if unreachable past the deadline, apply the dormant/unresponsive-customer procedure. Document everything; QA will check the timeline.",
  },
];

/* ======================= DOMAIN 6 — MONEY MULES ====================== */

const MULE: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "Student account as pass-through",
    narrative: (r) =>
      `A ${pick(r, ["19", "21", "23"])}-year-old student's account received ${money(r, 8000, 45000)} across ${pick(r, ["5", "8", "11"])} days from ${pick(r, ["7", "12", "16"])} unrelated senders, then forwarded ${pick(r, ["92%", "96%", "99%"])} within hours to crypto off-ramps and money-transfer agents. The student has a part-time job declaring ${pick(r, ["$900", "$1,400"])} monthly income.`,
    signals: [
      "Declared income is a fraction of observed flows",
      "Fan-in from many unrelated senders — classic mule funnel",
      "Immediate pass-through to crypto and remittance rails",
      "Account age under 12 months",
      "Customer can't explain the inbound senders when contacted",
    ],
    contextOk: ["Student claims they were 'helping friends receive payments'"],
    explanation: () =>
      "Recruitment vector doesn't matter — knowingly or unknowingly, the account is a laundering node. 'Helping friends' IS the mule pitch. Freeze pending review, warn the customer about recruitment, SAR assessment, and refer to the fraud team — mule accounts are also fraud victims. Never just close it.",
  },
  {
    truth: "suspicious",
    title: () => "Drop-account recruitment pattern",
    narrative: (r) =>
      `A new account opened by '${person(r)}' shows ${pick(r, ["identical", "near-identical"])} transaction signatures across ${pick(r, ["4", "6", "9"])} other recently opened accounts: same deposit amounts, same crypto off-ramp, same ${pick(r, CITIES)} login cluster.`,
    signals: [
      "Identical transaction signatures across multiple new accounts",
      "Shared device/IP cluster across accounts",
      "All accounts funnel to the same off-ramp",
      "Onboarding documents are templated variations",
      "Cluster accounts opened within 2–9 days of each other",
    ],
    contextOk: [],
    explanation: () =>
      "This is a mule NETWORK, not a single bad account — the unit of analysis is the cluster. Escalate the whole group, freeze pending investigation, and file SARs covering the network. Closing just this account leaves the other nodes running. Network detection is what separates L2 work from checkbox review.",
  },
  {
    truth: "legitimate",
    title: () => "Documented gig-economy flows",
    narrative: (r) =>
      `A courier's account shows ${pick(r, ["18", "26", "34"])} weekly deposits from ${pick(r, ["2", "3", "4"])} gig platforms, amounts varying ${pick(r, ["$60", "$140"])}–${pick(r, ["$240", "$410"])} with ${pick(r, ["weekend", "holiday"])} peaks. Outflows match rent, groceries and a documented remittance to family. Platform payment references are consistent and verifiable.`,
    signals: [
      "Deposit sources are identifiable gig platforms, not random individuals",
      "Amounts and timing match platform payout schedules",
      "Retained income is spent on documented living costs",
      "Remittance is a small fixed percentage — declared and longstanding",
      "Account history spans 2–4 years",
    ],
    contextOk: [],
    explanation: () =>
      "Many small inflows LOOK like smurfing until you check the sources — gig platforms pay exactly this way. The calibration test: identifiable payers + platform references + documented outflows = legitimate. Flagging gig workers as mules is one of the most common false-positive failures in retail banking.",
  },
  {
    truth: "unclear",
    title: () => "Unexplained third-party deposits",
    narrative: (r) =>
      `A customer's account received three deposits totalling ${money(r, 4000, 18000)} from a person they describe as 'a friend helping with rent'. The friend is not an account holder. Customer can't provide the friend's full name or contact.`,
    signals: [
      "Third-party deposits with no verifiable sender relationship",
      "Customer can't fully identify the sender",
      "Purpose ('rent help') is vague and unverifiable",
      "Timing coincides with the customer's own rent due date — plausible but unproven",
    ],
    contextOk: [
      "Customer's rent payment history shows the deposits covered the gap",
      "Friend is a known mutual contact at the customer's workplace",
    ],
    explanation: () =>
      "Small-scale third-party help is socially normal — and occasionally a laundering test or a mule setup in miniature. You can't verify 'a friend' exists. RFI for the friend's identity and a written explanation; if it checks out, clear with documentation. Don't escalate to SAR on $4k of plausible help — but don't wave it through blind either.",
  },
];

/* ================== DOMAIN 7 — CRYPTO OFF-RAMP ======================== */

const CRYPTO: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "Instant fiat-to-crypto conversion",
    narrative: (r) =>
      `Fiat wires of ${money(r, 15000, 80000)} arrived, and ${pick(r, ["91%", "95%", "98%"])} converted to crypto within ${pick(r, ["4", "11", "22"])} hours — always to the same ${pick(r, ["unregistered", "high-risk jurisdiction", "no-travel-rule-data"])} VASP. Source of the fiat: ${pick(r, ["7", "11", "15"])} unrelated individuals.`,
    signals: [
      "Near-instant conversion — no holding period consistent with investment",
      "Single repeated off-ramp counterparty",
      "VASP lacks travel-rule/KYC data",
      "Fiat sourced from many unrelated individuals — funnel pattern",
      "Customer's declared profile is 'salaried professional', not trader",
    ],
    contextOk: ["Customer claims the crypto is for 'a friend’s investment'"],
    explanation: () =>
      "Speed is the signal: legitimate investors don't convert 95% within hours. Combined with funnel inflows and an opaque VASP, this is layering into crypto. Escalate: crypto off-ramps to unregistered venues are a priority typology — SAR assessment plus possible account restriction.",
  },
  {
    truth: "suspicious",
    title: () => "Structuring via crypto denominations",
    narrative: (r) =>
      `An account made ${pick(r, ["12", "16", "21"])} crypto purchases over ${pick(r, ["5", "9"])} days, each between ${pick(r, ["$4,100", "$4,800", "$5,400"])} — all just under the ${pick(r, ["$5,000", "$10,000"])} enhanced-review line. The wallet then consolidated into a single ${pick(r, ["privacy-coin", "mixer", "cross-chain hop"])} transaction.`,
    signals: [
      "Purchase amounts clustered just under review thresholds",
      "Multiple purchases across days — deliberate pacing",
      "Immediate consolidation into a privacy-enhancing hop",
      "No trading rationale — pure accumulation then exit",
      "Funding source mixes fiat wires and P2P transfers",
    ],
    contextOk: [],
    explanation: () =>
      "Structuring works identically in crypto — the threshold isn't a legal safe harbour, it's the bank's review line. Paced sub-threshold buys + privacy-coin consolidation = deliberate layering. Escalate; also check whether the exchange counterparty applies its own monitoring (it should flag the same pattern).",
  },
  {
    truth: "legitimate",
    title: () => "Documented crypto investor",
    narrative: (r) =>
      `A customer declared crypto trading at onboarding (${pick(r, ["$40,000", "$75,000"])} portfolio). Activity shows ${pick(r, ["3", "6", "9"])} purchases over ${pick(r, ["2", "4"])} months at varying amounts, sourced from verified salary and savings accounts, held across ${pick(r, ["2", "3"])} regulated exchanges with travel-rule data present. No rapid in-and-out pattern.`,
    signals: [
      "Crypto declared at onboarding with plausible portfolio size",
      "Funding from verified personal accounts only",
      "Regulated counterparties with travel-rule compliance",
      "Hold periods consistent with investment, not laundering",
      "Amounts vary naturally — no threshold banding",
    ],
    contextOk: [],
    explanation: () =>
      "Crypto activity isn't presumptively suspicious — declared, documented, proportionate crypto use is legitimate. The distinction from the suspicious cases: declared at onboarding, funded from verified sources, held (not instantly converted), and on regulated rails. This is the calibration case for crypto typologies.",
  },
  {
    truth: "unclear",
    title: () => "Unexplained exchange inflow",
    narrative: (r) =>
      `The account received ${money(r, 12000, 60000)} in crypto from an exchange withdrawal, converted to fiat and largely retained. Customer says it was 'selling some old Bitcoin' — but the account had no prior crypto history and can't name the original purchase wallet or exchange.`,
    signals: [
      "First-ever crypto activity on the account",
      "Can't identify the source wallet or original exchange",
      "'Old Bitcoin' claim inconsistent with zero crypto history",
      "Amount is mid-sized — not trivial, not obviously structured",
    ],
    contextOk: [
      "Customer has a documented history as a tech professional with crypto-adjacent work",
      "The exchange counterparty is a regulated, travel-rule-compliant venue",
    ],
    explanation: () =>
      "An unexplained crypto inflow with no provenance is an RFI, not a verdict. Ask for the exchange account statement or wallet address; a regulated venue can confirm the withdrawal. If provenance checks out, clear it — crypto-native customers legitimately hold assets outside the bank. The skill is verifying, not pattern-matching on 'crypto = bad'.",
  },
];

/* ============ DOMAIN 8 — REAL ESTATE GATEWAY ========================= */

const REAL_ESTATE: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "All-cash shell property purchase",
    narrative: (r) =>
      `A ${pick(r, JURIS)} shell company purchased a ${money(r, 900000, 4200000)} property with ${pick(r, ["100%", "97%"])} cash-equivalent funds wired from ${pick(r, ["three", "five", "seven"])} unrelated jurisdictions within ${pick(r, ["10", "20"])} days. The shell was incorporated ${pick(r, ["2", "4", "7"])} weeks before completion; no operating history exists.`,
    signals: [
      "Brand-new shell with no operating history",
      "Purchase funded by pooled wires from multiple jurisdictions",
      "All-cash structure bypasses mortgage AML controls",
      "Property held in nominee structure — beneficial owner concealed",
      "Jurisdictions involved include ${pick(r, HIGH_RISK)}-adjacent hubs",
    ],
    contextOk: [],
    explanation: () =>
      "Real estate is the classic value-storage layer for laundered funds — all-cash + fresh shell + pooled international wires is the textbook profile. Escalate to MLRO; real-estate transactions often trigger SARs precisely because the asset retains value. Request UBO documentation before releasing funds if policy permits a hold.",
  },
  {
    truth: "suspicious",
    title: () => "Overvalued property flip",
    narrative: (r) =>
      `A property bought for ${money(r, 300000, 800000)} ${pick(r, ["8", "14", "20"])} months ago is being sold for ${money(r, 1400000, 3600000)} — a ${pick(r, ["190%", "260%", "340%"])} gain with no renovation permits filed. Buyer is a ${pick(r, JURIS)} entity whose only other asset is this purchase.`,
    signals: [
      "Gain 2–4× with zero documented improvements",
      "No permits — the 'renovation' story doesn't exist on paper",
      "Buyer entity is single-purpose with no other assets",
      "Valuation relies on a single appraisal from a connected valuer",
      "Transaction routed through an intermediary jurisdiction",
    ],
    contextOk: ["Local market appreciated 30–45% in the same period"],
    explanation: () =>
      "Property flips are legitimate — inflated ones are TBML's favourite parking spot. The test: does the gain have a physical explanation (permits, works) or only a paper one (appraisal)? Here, no permits + single connected valuer + shell buyer = the 'gain' is the laundered margin. Escalate with the valuation file.",
  },
  {
    truth: "legitimate",
    title: () => "Documented relocation purchase",
    narrative: (r) =>
      `A verified professional purchased a ${money(r, 400000, 1200000)} home with a ${pick(r, ["75%", "80%", "85%"])} mortgage from a regulated lender. Source of deposit: documented sale of prior home + verified salary. Buyer has ${pick(r, ["7", "12", "15"])} years of banking history with consistent income and tax records.`,
    signals: [
      "Mortgage from regulated lender — built-in AML controls",
      "Deposit traced to prior home sale + salary",
      "Long, consistent banking history",
      "Property matches declared residential profile",
      "No offshore layers or nominee structures",
    ],
    contextOk: [],
    explanation: () =>
      "The mortgage IS the control — regulated lenders run their own due diligence, and the bank sees the paper trail. Documented deposit sources + long history + residential profile = legitimate purchase. Real-estate alerts need this baseline or every relocation becomes a SAR.",
  },
  {
    truth: "unclear",
    title: () => "Gifted deposit — unexplained",
    narrative: (r) =>
      `A first-time buyer's ${money(r, 120000, 350000)} deposit arrived as a wire from '${person(r)}' in ${pick(r, CITIES)} — described as a 'gift from family'. No gift letter was provided at onboarding; the sender is not on the customer's KYC as a related party.`,
    signals: [
      "Large deposit from an undeclared third party",
      "No gift letter or relationship documentation",
      "Sender jurisdiction differs from customer's residence",
      "Amount is consistent with a gift — but unverifiable as one",
    ],
    contextOk: [
      "Customer's family registry shows a relative in that city — plausible",
      "The wire reference mentions a family event",
    ],
    explanation: () =>
      "Family gifts are real and common — and so are laundering 'gifts'. The difference is documentation. RFI for a signed gift letter + sender ID; verify the relationship where possible. Most cases resolve here. If documentation can't be produced, escalate — the gift story then becomes a layering story.",
  },
];

/* ================= DOMAIN 9 — MSB / CASH-INTENSIVE ==================== */

const MSB: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "MSB structuring across agents",
    narrative: (r) =>
      `A money-services business customer sent ${money(r, 60000, 240000)} in ${pick(r, ["7", "12", "18"])} transactions across ${pick(r, ["4", "6", "9"])} agent locations in ${pick(r, ["2", "3"])} days — each between ${pick(r, ["$8,000", "$9,400"])} and ${pick(r, ["$9,600", "$9,900"])}. Ultimate beneficiaries cluster in ${pick(r, HIGH_RISK)}.`,
    signals: [
      "Agent-level structuring — splitting at the point of service",
      "Amounts cluster just under reporting thresholds",
      "Beneficiaries concentrated in high-risk jurisdictions",
      "Transaction velocity 10× the customer's historical baseline",
      "Agent locations span multiple cities — deliberate dispersion",
    ],
    contextOk: ["MSB cites 'seasonal remittance demand'"],
    explanation: () =>
      "Structuring by an MSB is worse than by an individual — it's commercial-scale evasion of reporting obligations, and MSBs are themselves obligated parties. The sub-threshold banding across dispersed agents shows intent. Escalate to MSB-supervision team; consider SAR and regulatory referral. 'Seasonal demand' doesn't explain threshold-perfect amounts.",
  },
  {
    truth: "suspicious",
    title: () => "Unregistered money transmission",
    narrative: (r) =>
      `A business customer's flows match money-transmission patterns — ${pick(r, ["daily", "near-daily"])} inbound customer payments and outbound payouts to ${pick(r, ["30", "60", "90"])}+ recipients — but no money-transmitter licence appears in ${pick(r, ["FinCEN", "state regulator", "FCA"])} records, and onboarding declared the business as '${pick(r, ["retail", "consulting", "logistics"])} services'.`,
    signals: [
      "Flow topology is payment transmission, not declared business",
      "No MSB licence on file with the regulator",
      "Recipient count (30–90+) is inconsistent with declared activity",
      "Customer fees embedded in transaction spreads — MSB economics",
      "No CTR/recordkeeping programme evident",
    ],
    contextOk: ["Customer says the payouts are 'vendor settlements'"],
    explanation: () =>
      "Unregistered money transmission is a standalone violation — the bank's customer is operating an unlicensed MSB. 'Vendor settlements' to 90+ recipients doesn't survive scrutiny. Escalate: cease-and-desist risk, SAR for unlicensed transmission, and referral consideration. This is a conduct issue as much as an AML one.",
  },
  {
    truth: "legitimate",
    title: () => "Licensed MSB with clean programme",
    narrative: (r) =>
      `A licensed money transmitter (${pick(r, ["FinCEN MSB registration verified", "state licences current", "FCA registration confirmed"])}) shows steady remittance flows: ${pick(r, ["200", "400", "700"])} monthly transactions averaging ${money(r, 180, 900)}, consistent KYC on senders, ${pick(r, ["CTR", "recordkeeping"])} compliance evidenced, and declared corridors matching actual flows.`,
    signals: [
      "Licence verified with the regulator",
      "Transaction volumes match declared remittance corridors",
      "Sender KYC programme evidenced",
      "Amounts below thresholds naturally — not clustered",
      "3–7-year banking relationship, periodic reviews current",
    ],
    contextOk: [],
    explanation: () =>
      "Licensed MSBs ARE the regulated channel for remittances — their whole business looks like 'money transmission'. The distinction is the licence, the compliance programme, and corridor consistency. This is the essential calibration case: de-risking a licensed MSB is as much a failure as missing an unlicensed one.",
  },
  {
    truth: "unclear",
    title: () => "Cash deposit spike — needs context",
    narrative: (r) =>
      `A retail customer deposited ${money(r, 14000, 38000)} cash over ${pick(r, ["3", "5"])} days after ${pick(r, ["11", "14"])} months of no cash activity. Customer says proceeds from 'a family event in ${pick(r, CITIES)}' but has no travel record or documentation yet.`,
    signals: [
      "First cash activity in over a year",
      "Concentrated deposits in a short window",
      "No travel record corroborating the family-event story",
      "Amounts individually under thresholds but collectively material",
    ],
    contextOk: [
      "Customer's family registry shows relatives in that city",
      "A matching outbound wire to a family account followed the deposits",
    ],
    explanation: () =>
      "A cash spike with a plausible-but-unverified story is an RFI case. Request the event documentation or bank statements from the family member; the follow-on wire to a family account would corroborate. If the story holds, clear it — if it doesn't, you have your first SAR fact pattern. Patience here is a control, not a delay.",
  },
];

/* ============ DOMAIN 10 — FRAUD / INSIDER BOUNDARY ================== */

const BOUNDARY: Archetype[] = [
  {
    truth: "suspicious",
    title: () => "Insider self-dealing pattern",
    narrative: (r) =>
      `An employee's expense claims show ${pick(r, ["6", "9", "12"])} payments to '${person(r)}' over ${pick(r, ["4", "7"])} months — the payee is the employee's ${pick(r, ["spouse", "sibling", "registered agent"])} per public records. Each claim is just under the ${pick(r, ["$1,000", "$2,500", "$5,000"])} approval threshold and lacks receipts.`,
    signals: [
      "Payee is a related party concealed via personal name",
      "Amounts cluster just under approval thresholds",
      "No receipts — documentation deliberately absent",
      "Payment cadence aligns with payroll, not business need",
      "Employee has access to vendor onboarding — conflict of interest",
    ],
    contextOk: ["Vendor is listed in the company's supplier directory"],
    explanation: () =>
      "Insider fraud is AML-relevant when it becomes laundering — and it's a control failure regardless. Related-party payments + threshold-just-under amounts + missing receipts is the classic ghost-vendor pattern. Escalate to internal audit/fraud AND document for SAR assessment if funds are being diverted.",
  },
  {
    truth: "suspicious",
    title: () => "APP scam — authorised push payment",
    narrative: (r) =>
      `A customer authorised a ${money(r, 8000, 45000)} transfer to a new payee ${pick(r, ["4", "9", "16"])} minutes after a ${pick(r, ["18", "27", "40"])}-minute 'bank helpline' call. The payee account was created ${pick(r, ["6", "12", "19"])} days ago, and ${pick(r, ["3", "5", "8"])} other customers reported identical calls this week.`,
    signals: [
      "Transfer timed minutes after a 'verification' call",
      "Payee is brand-new — classic mule account",
      "Cluster of identical scam reports against the same payee",
      "Customer insists she authorised it — the scam IS the authorisation",
      "Call was to a cloned helpline number",
    ],
    contextOk: ["Customer provided a 'case reference' from the caller"],
    explanation: () =>
      "APP scams weaponise authorisation — the customer genuinely approved it, which is why 'customer authorised' is NOT a clearance. New payee + post-call timing + victim cluster = block and recover if rails allow, warn the customer, SAR/fraud referral. Liability rules mean speed matters — minutes, not days.",
  },
  {
    truth: "legitimate",
    title: () => "Verified family support transfer",
    narrative: (r) =>
      `A customer sent ${money(r, 500, 4000)} to a ${pick(r, ["12", "24", "36"])}-year-established payee in ${pick(r, CITIES)} — documented as monthly family support. The payee is a verified account holder, transfers are consistent in amount and timing, and the customer's profile shows this pattern for ${pick(r, ["2", "4", "6"])} years.`,
    signals: [
      "Payee is a long-standing verified recipient",
      "Pattern consistent for years — remittance profile declared",
      "Amounts modest and regular, not threshold-adjacent",
      "Customer's income supports the transfers",
      "No unusual urgency or first-time contact",
    ],
    contextOk: [],
    explanation: () =>
      "Cross-border family support is one of the oldest legitimate flows — and one of the most abused cover stories. What makes THIS legitimate: years of consistency, verified payee, modest amounts, declared remittance purpose. Baseline matters: a pattern that's run for 4 years isn't suddenly laundering without a trigger event.",
  },
  {
    truth: "unclear",
    title: () => "Unusual but explicable transaction",
    narrative: (r) =>
      `A customer made a ${money(r, 9000, 28000)} payment to '${pick(r, BUS)}' — a company with no prior relationship. The customer says it's a 'deposit on a vehicle purchase' and provides a ${pick(r, ["partial", "verbal"])} explanation, but the invoice isn't available yet.`,
    signals: [
      "First transaction with this counterparty",
      "Material amount relative to customer's typical activity",
      "Purpose plausible but unverifiable at time of review",
      "No invoice provided — 'not available yet'",
    ],
    contextOk: [
      "Customer's browsing history / prior inquiries support a vehicle purchase",
      "The counterparty is a registered dealership in the customer's city",
    ],
    explanation: () =>
      "A first-time payment with a plausible story and delayed documentation is a textbook RFI — not a verdict. Verify the dealership exists and the vehicle/invoice checks out; most cases resolve. Escalate only if the story doesn't hold or funds move on before verification. This is the 'unclear' tier working as designed: buy time with verification, not with inaction.",
  },
];

/* ========================= generator ================================ */

const DOMAINS: { key: string; name: string; archetypes: Archetype[] }[] = [
  { key: "structuring", name: "Structuring & Smurfing", archetypes: STRUCTURING },
  { key: "layering", name: "Layering & Pass-Through", archetypes: LAYERING },
  { key: "tbml", name: "Trade-Based ML", archetypes: TBML },
  { key: "sanctions", name: "Sanctions Evasion", archetypes: SANCTIONS },
  { key: "pep", name: "PEP & EDD", archetypes: PEP },
  { key: "mule", name: "Money Mules", archetypes: MULE },
  { key: "crypto", name: "Crypto Off-Ramp", archetypes: CRYPTO },
  { key: "realestate", name: "Real Estate Gateway", archetypes: REAL_ESTATE },
  { key: "msb", name: "MSB & Cash-Intensive", archetypes: MSB },
  { key: "boundary", name: "Fraud vs AML Boundary", archetypes: BOUNDARY },
];

const DOMAIN_NAMES = DOMAINS.map((d) => d.name);

export const DRILL_DOMAINS = DOMAIN_NAMES;

function buildDrill(globalIdx: number): DrillCase {
  const r = mulberry(0x51ed270b + globalIdx * 2654435761);
  const levelIdx = Math.floor(globalIdx / 40); // 0-4 → level
  const level = LEVELS[levelIdx];
  const cfg = LEVEL_CFG[level];
  const within = globalIdx % 40;
  // within-level ordering: cycle domains so each level contains all 10 domains
  const domainIdx = within % DOMAINS.length;
  const domain = DOMAINS[domainIdx];
  const slot = Math.floor(within / DOMAINS.length); // 0-3 → archetype slot
  // Rotate archetypes per domain so suspicious / legitimate / unclear cases
  // interleave inside every block instead of clustering by position.
  const arch = domain.archetypes[(slot + domainIdx) % domain.archetypes.length];

  const sigCount = cfg.sigMin + Math.floor(r() * (cfg.sigMax - cfg.sigMin + 1));
  const signals = pickN(r, arch.signals, Math.min(sigCount, arch.signals.length));
  const decoys = pickN(r, DECOYS, Math.min(cfg.decoys, DECOYS.length));
  // At higher levels, context leans on benign-sounding lines; at Novice the
  // context pool is mostly neutral. Mix in archetype contextOk for legit cases.
  const context = [
    ...pickN(r, arch.contextOk, Math.min(arch.contextOk.length, 1 + Math.floor(r() * 2))),
    ...decoys.slice(0, Math.max(0, cfg.decoys - (arch.truth === "legitimate" ? 1 : 0))),
  ].slice(0, 4);

  const idx = globalIdx + 1;
  return {
    id: `db-${String(idx).padStart(3, "0")}`,
    ref: `DRILL-${String(idx).padStart(4, "0")}`,
    domain: domain.name,
    level,
    title: arch.title(r),
    narrative: arch.narrative(r),
    signals,
    context,
    answer: arch.truth,
    explanation: arch.explanation(r),
  };
}

export const DRILL_CASES: DrillCase[] = Array.from({ length: 200 }, (_, i) => buildDrill(i));
