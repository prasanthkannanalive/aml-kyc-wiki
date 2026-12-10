// Lookback review cases — the Big 4 / regulatory consulting skill:
// re-review alerts a previous analyst already dispositioned and opine
// whether the disposition was supportable. Models real lookback scope:
// sample closed alerts, test the decision against the evidence on file.

export type LookbackVerdict =
  | "supportable"   // prior disposition was defensible on the evidence
  | "missed_sar"    // activity met the filing standard — SAR should exist
  | "overfiled"     // SAR/escalation not supported by the facts
  | "poor_docs";    // can't opine — documentation insufficient

export interface LookbackOption {
  verdict: LookbackVerdict;
  label: string;
}

export interface LookbackCase {
  id: string;
  ref: string;
  customer: string;
  typology: string;
  priorDisposition: string;
  priorBy: string;
  daysToClose: number;
  facts: string[];
  /** the exam-correct verdict */
  answer: LookbackVerdict;
  explanation: string;
}

export const LOOKBACK_OPTIONS: LookbackOption[] = [
  { verdict: "supportable", label: "Disposition supportable — close stands" },
  { verdict: "missed_sar", label: "Missed SAR — activity met the filing standard" },
  { verdict: "overfiled", label: "Over-filed — SAR/escalation not supported" },
  { verdict: "poor_docs", label: "Insufficient documentation — cannot opine" },
];

export const LOOKBACK_CASES: LookbackCase[] = [
  {
    id: "lb-01",
    ref: "AL-2024-Q3-114",
    customer: "Sunrise Bakery LLC",
    typology: "Structuring (cash)",
    priorDisposition: "Closed — 'consistent with seasonal bakery cash revenue'",
    priorBy: "Analyst J. Park",
    daysToClose: 3,
    facts: [
      "6 cash deposits of $9,400–$9,800 across 4 days and 3 branches",
      "Same-day outbound wires to 'Delta Distributors Inc' — a shell formed 5 weeks ago",
      "Deposits made by 4 different third parties, none bakery staff",
      "No explanation obtained from customer; file notes: 'seasonal pattern, closed'",
    ],
    answer: "missed_sar",
    explanation:
      "Sub-threshold clustering + third-party depositors + immediate pass-through wires is a textbook structuring-and-layering case. 'Seasonal revenue' was asserted, never verified — the SAR standard is suspicion, not proof. This is the canonical lookback finding.",
  },
  {
    id: "lb-02",
    ref: "AL-2024-Q2-087",
    customer: "Harold Vance (ret.)",
    typology: "Large cash transaction",
    priorDisposition: "Closed — CTR filed, source of funds documented",
    priorBy: "Analyst M. Osei",
    daysToClose: 6,
    facts: [
      "Single $62,000 cash deposit",
      "Customer provided signed property-sale settlement statement",
      "CTR filed within 15 days; EDD note documents SOF",
      "No prior alerts; account history consistent with retirement profile",
    ],
    answer: "supportable",
    explanation:
      "Large cash alone isn't suspicious — documented SOF, timely CTR, clean history. This is the true-negative control: a good lookback reviewer must NOT manufacture findings. Over-flagging clean closes is its own deficiency.",
  },
  {
    id: "lb-03",
    ref: "AL-2024-Q3-201",
    customer: "Meridian Textiles GmbH",
    typology: "High-value wire",
    priorDisposition: "SAR filed — 'unusual international wire activity'",
    priorBy: "Analyst R. Chen",
    daysToClose: 9,
    facts: [
      "Single outbound wire of $148,000 to the customer's long-standing Vietnamese supplier",
      "Invoice and purchase order on file; trade relationship 3 years old",
      "Customer's declared business matches payment purpose",
      "SAR narrative contains no facts beyond 'international wire, large amount'",
    ],
    answer: "overfiled",
    explanation:
      "A large wire to a documented trade counterparty is ordinary business. The SAR narrative shows no suspicious facts were identified — this is defensive over-filing, which examiners cite as a SAR-quality problem (dilutes the reporting channel).",
  },
  {
    id: "lb-04",
    ref: "AL-2024-Q1-033",
    customer: "BluePeak Retail",
    typology: "Velocity spike",
    priorDisposition: "Closed — status: 'resolved'",
    priorBy: "Analyst T. Webb",
    daysToClose: 1,
    facts: [
      "Alert fired on 340% transaction-volume increase",
      "Case notes contain only the disposition word — no analysis, no customer contact, no evidence reviewed",
      "No record of which transactions were examined",
      "Customer is a retailer; spike coincides with documented holiday season",
    ],
    answer: "poor_docs",
    explanation:
      "You cannot opine on the disposition because there's no work product to review — no evidence examined, no rationale. In a real lookback this becomes a 'documentation deficiency' finding against the *process*, separate from whether the close was right.",
  },
  {
    id: "lb-05",
    ref: "AL-2024-Q3-178",
    customer: "Apex Commerce Ltd",
    typology: "Funnel account / layering",
    priorDisposition: "Closed — 'new business onboarding ramp, expected growth'",
    priorBy: "Analyst J. Park",
    daysToClose: 4,
    facts: [
      "Account opened 6 weeks ago; received 14 inbound wires from 11 unrelated individuals",
      "Within 24–48h of each inbound, near-equal outbound wires to 'Harbor Trading FZE' (UAE)",
      "Customer declared business: 'import/export consulting' — no employees, no website",
      "Inbound senders are mostly elderly account holders in a different state",
    ],
    answer: "missed_sar",
    explanation:
      "Funds-in-from-many → immediate pass-through to a free-zone entity is the funnel-account pattern — and the 'senders are elderly' detail suggests exploitation funding. 'Onboarding ramp' doesn't explain unrelated third-party inflows with instant outflows.",
  },
  {
    id: "lb-06",
    ref: "AL-2024-Q2-142",
    customer: "Consul General D. Rahmani (PEP)",
    typology: "PEP / unexplained wealth",
    priorDisposition: "Escalated to MLRO; SAR filed on unexplained wealth",
    priorBy: "Senior Analyst K. Adeyemi",
    daysToClose: 12,
    facts: [
      "PEP status confirmed; EDD file complete with senior-management approval",
      "Three property purchases totaling $1.9M inconsistent with declared income",
      "Funds traced to a consulting company owned by the PEP's spouse",
      "SAR narrative documents the income mismatch and the entity linkage",
    ],
    answer: "supportable",
    explanation:
      "Textbook PEP unexplained-wealth SAR: complete EDD, documented income mismatch, traced beneficial ownership, timely filing. This is what a *good* disposition looks like — the lookback reviewer confirms it, doesn't second-guess it.",
  },
  {
    id: "lb-07",
    ref: "AL-2024-Q3-156",
    customer: "Nadia Ferreira",
    typology: "Mule / exploitation",
    priorDisposition: "Closed — 'family remittances, customer confirmed by phone'",
    priorBy: "Analyst T. Webb",
    daysToClose: 2,
    facts: [
      "12 inbound transfers from unrelated individuals over 3 weeks, each $800–$2,400",
      "Each inbound followed within hours by crypto exchange deposit",
      "Customer is 78; 'family' senders share no surname with her",
      "Phone confirmation note: 'customer says son sent money' — no details obtained",
    ],
    answer: "missed_sar",
    explanation:
      "Elderly customer + unrelated senders + instant crypto off-ramp is the recruitment/mule signature. A bare phone confirmation with no sender verification is not exculpatory evidence — exploitation victims often don't know they're mules.",
  },
  {
    id: "lb-08",
    ref: "AL-2024-Q1-098",
    customer: "Orion Garments Export",
    typology: "TBML — over-invoicing",
    priorDisposition: "Closed — 'trade documentation complete and in order'",
    priorBy: "Analyst M. Osei",
    daysToClose: 5,
    facts: [
      "Invoice value $620k for 'garments' — market benchmark ~$240k for declared specs",
      "Freight forwarder incorporated 3 weeks before shipment; no track record",
      "Payment routed via a third-country bank unrelated to either party",
      "Close note cites 'docs in order' — no price benchmarking performed",
    ],
    answer: "missed_sar",
    explanation:
      "'Documents in order' answers the wrong question — TBML lives in the *values*, not the paperwork. 2.5× market price + brand-new forwarder + payment rerouting is a layered TBML indicator set that was never examined.",
  },
  {
    id: "lb-09",
    ref: "AL-2024-Q2-076",
    customer: "TechServe Solutions Inc",
    typology: "Ransomware payment",
    priorDisposition: "SAR filed within 8 days of detection; customer retained",
    priorBy: "Analyst K. Adeyemi",
    daysToClose: 8,
    facts: [
      "Customer paid $94,000 ransom via a crypto exchange to a sanctioned-jurisdiction cluster",
      "SAR documented the extortion timeline, payment hash and cluster exposure",
      "Customer cooperation documented; law-enforcement referral noted",
      "Payment was reported promptly — well inside the 30-day window",
    ],
    answer: "supportable",
    explanation:
      "Victim-precaution payments still require SAR filing — and this one was timely, documented, and included the crypto trail. Confirms the reviewer distinguishes 'customer is a victim' from 'reporting obligation exists'.",
  },
  {
    id: "lb-10",
    ref: "AL-2024-Q3-189",
    customer: "Corner Deli & Grocery",
    typology: "Repeat structuring",
    priorDisposition: "Closed — 'second occurrence, customer says deposits are cash-sales consolidation'",
    priorBy: "Analyst J. Park",
    daysToClose: 3,
    facts: [
      "Second structuring alert in 90 days — prior alert was closed without SAR",
      "Same pattern: 5–7 deposits just under $10k across branches",
      "Customer's explanation is identical both times; no corroboration sought",
      "No CTRs filed because no single transaction exceeded $10k",
    ],
    answer: "missed_sar",
    explanation:
      "Recurrence destroys the innocent explanation — two identical 'coincidences' 90 days apart is a pattern, not an accident. Repeat alerts with unverified explanations are escalation triggers, not close triggers.",
  },
  {
    id: "lb-11",
    ref: "AL-2024-Q2-165",
    customer: "H. Lindqvist (dormant acct)",
    typology: "Dormant reactivation",
    priorDisposition: "Closed — 'dormant account reactivated by customer, activity verified'",
    priorBy: "Analyst R. Chen",
    daysToClose: 4,
    facts: [
      "Account dormant 22 months; reactivated and immediately received 9 wires from unrelated parties",
      "Within 72h, 92% of received funds wired to a cryptocurrency exchange",
      "Customer claims 'selling a boat' — no listing, no buyer documentation",
      "Account was previously flagged in 2022 for similar activity and closed",
    ],
    answer: "missed_sar",
    explanation:
      "Dormancy + instant unrelated inflows + crypto out + unverifiable story + prior similar flag = layered indicators. The 2022 history makes 'verified activity' claim especially weak — this account has form.",
  },
  {
    id: "lb-12",
    ref: "AL-2024-Q3-210",
    customer: "Payroll Solutions Co",
    typology: "High-value payroll batch",
    priorDisposition: "Escalated to MLRO — 'large international payroll batch, needs review'",
    priorBy: "Analyst T. Webb",
    daysToClose: 7,
    facts: [
      "Customer is a registered payroll processor; batch payments to 340 employee accounts",
      "Amounts match declared payroll roster; recipient names consistent month-over-month",
      "Total batch $1.2M — large but proportional to roster size",
      "No unusual timing, no new high-risk jurisdictions in the batch",
    ],
    answer: "overfiled",
    explanation:
      "Routine payroll at proportional scale isn't suspicious — escalation consumed MLRO time on a non-issue. Volume-based escalation without typology indicators is the over-filing pattern examiners flag alongside missed SARs.",
  },
];
