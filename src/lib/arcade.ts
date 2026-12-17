// Daily-seeded puzzle data for the AML Arcade.
// Everything is deterministic from the day-of-year so every visitor gets the same run.

export function dayOfYear(d = new Date()): number {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86400000);
}

export function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickDaily<T>(arr: T[], day: number, count: number, seedSalt = 0): T[] {
  const rnd = mulberry32(day * 7919 + seedSalt * 104729);
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// ---------- Game 1: Sort the Signal (connections-style) ----------

export interface SortGroup {
  name: string;
  hint: string;
  cards: string[];
}

export const SORT_SETS: SortGroup[][] = [
  [
    { name: "Placement signals", hint: "Getting dirty money into the system", cards: ["Structuring cash deposits", "Casino chip purchases", "Money-order smurfing", "Funnel account deposits"] },
    { name: "Layering signals", hint: "Moving money to hide its origin", cards: ["Rapid pass-through wires", "Round-tripping funds", "Mispriced trade invoices", "Shell-to-shell transfers"] },
    { name: "PEP & CDD risks", hint: "Customer risk that demands EDD", cards: ["Foreign PEP onboarding", "Unresolvable UBO chain", "Bearer-share company", "Nominee director structure"] },
    { name: "Reporting duties", hint: "What the firm must file or avoid", cards: ["SAR filing triggers", "CTR cash threshold", "Tipping-off prohibition", "90-day continuing SAR"] },
  ],
  [
    { name: "Fraud typologies", hint: "Deception for financial gain", cards: ["APP scam reimbursement", "Account takeover", "Business email compromise", "Mule account recruitment"] },
    { name: "Sanctions evasion", hint: "Getting around restricted lists", cards: ["Fuzzy-match name changes", "Front-company payments", "Nested correspondent accounts", "Vessel flag-switching"] },
    { name: "Crypto red flags", hint: "Virtual asset laundering indicators", cards: ["Mixer/tumbler use", "Chain-hopping across chains", "Unlicensed VASP on-ramp", "DeFi protocol layering"] },
    { name: "TBML indicators", hint: "Trade documents that don't add up", cards: ["Over-invoiced shipments", "Phantom shipping docs", "Unusual transhipment routes", "Third-party trade payments"] },
  ],
  [
    { name: "APP fraud signals", hint: "Authorised push payment scam patterns", cards: ["Romance-scam wire requests", "Fake invoice rush payments", "Refund-and-resend requests", "Caller-ID spoofed 'bank' calls"] },
    { name: "Mule account signs", hint: "Accounts used to move other people's money", cards: ["Fresh account, instant pass-through", "Many small unrelated inbound transfers", "Customer can't explain funds", "Device/IP mismatch on login"] },
    { name: "Crypto laundering", hint: "Virtual asset layering techniques", cards: ["Chain-hopping across networks", "Peel-chain withdrawals", "Mixer then CEX cash-out", "Micro-deposits to thousands of wallets"] },
    { name: "EDD & PEP controls", hint: "Enhanced due diligence obligations", cards: ["Source-of-wealth documentation", "Senior management sign-off", "Enhanced transaction monitoring", "Periodic review cycles"] },
  ],
];

// ---------- Game 2: AMLdle (wordle-style) ----------

export const AML_WORDS = [
  "FRAUD", "SHELL", "BRIBE", "GRAFT", "MONEY", "WATCH", "BLOCK", "ALERT",
  "CRIME", "THEFT", "SMURF", "MULES", "LAYER", "PLACE", "VAULT", "CRYPT",
  "TOKEN", "PONZI", "HEIST", "FIXER", "FLOWS", "BUSTED", "AUDIT", "SCAMS",
  "DIRTY", "FENCE", "STEAL", "ROGUE", "BLACK", "CLEAN", "PAPER", "FRONT",
  "GHOST", "PROXY",
];

// ---------- Game 3: Typology Rush ----------

export interface RushItem {
  clue: string;
  answer: string;
  options: string[];
}

export const RUSH_BANK: RushItem[] = [
  { clue: "Deposits split into amounts just under the reporting threshold", answer: "Structuring", options: ["Structuring", "Layering", "Integration", "Placement"] },
  { clue: "Funds arriving and leaving an account within hours", answer: "Pass-through", options: ["Pass-through", "Smurfing", "Hawala", "TBML"] },
  { clue: "A politically exposed person's spouse opens an account", answer: "RCA risk", options: ["RCA risk", "Sanctions hit", "CTR trigger", "EDD waiver"] },
  { clue: "Invoices priced far above market value to move money", answer: "Over-invoicing", options: ["Over-invoicing", "Under-invoicing", "Phantom shipping", "Round-tripping"] },
  { clue: "A dormant account suddenly moves large sums", answer: "Velocity spike", options: ["Velocity spike", "Seasonal pattern", "Payroll cycle", "Dividend income"] },
  { clue: "Multiple family members each deposit small cash amounts", answer: "Smurfing", options: ["Smurfing", "Laundromat", "Front company", "Nested account"] },
  { clue: "Trade documents exist but the goods were never shipped", answer: "Phantom shipment", options: ["Phantom shipment", "Over-invoicing", "Mispricing", "Transhipment fraud"] },
  { clue: "Customer cannot explain the source of a large wire", answer: "Unexplained wealth", options: ["Unexplained wealth", "Tax evasion", "Credit risk", "Interest income"] },
  { clue: "Funds sent through several shell companies in sequence", answer: "Layering", options: ["Layering", "Placement", "Integration", "Smurfing"] },
  { clue: "A PEP-owned company applies for corporate banking", answer: "PEP-linked entity", options: ["PEP-linked entity", "Sanctions match", "High-risk corridor", "Dormant account"] },
  { clue: "Cash-intensive business deposits daily takings matching declared revenue", answer: "Expected activity", options: ["Expected activity", "Structuring", "Placement", "Layering"] },
  { clue: "Account receives funds from many unrelated sources then redistributes", answer: "Funnel account", options: ["Funnel account", "Mule account", "Shell company", "Nested correspondent"] },
  { clue: "Caller claims to be 'fraud department' and asks customer to move funds to a safe account", answer: "Bank impersonation", options: ["Bank impersonation", "Phishing", "Smishing", "Vishing"] },
  { clue: "Customer pays the same invoice twice within a week after a 'reminder' email", answer: "Invoice fraud", options: ["Invoice fraud", "Structuring", "TBML", "Layering"] },
  { clue: "Crypto sent through a mixer before hitting an exchange", answer: "Tumbler layering", options: ["Tumbler layering", "HODL", "Staking", "Air-drop farming"] },
  { clue: "Dormant account wakes up and buys gift cards in bulk", answer: "Gift-card cash-out", options: ["Gift-card cash-out", "Payroll", "Refund", "Cashback"] },
  { clue: "Customer splits a wire into 4 payments to relatives on the same day", answer: "Smurfing wires", options: ["Smurfing wires", "Payroll run", "Remittance", "Dividend"] },
  { clue: "New account requests immediate high daily limits with minimal activity", answer: "Limit abuse", options: ["Limit abuse", "Seasonal spending", "Bonus payment", "Interest credit"] },
  { clue: "Merchant processes payments for goods never delivered, then disappears", answer: "Bust-out fraud", options: ["Bust-out fraud", "Chargeback", "Subscription fraud", "Loyalty fraud"] },
  { clue: "Customer asks to remove phone number and email right after onboarding", answer: "Contact stripping", options: ["Contact stripping", "Profile update", "Data cleanup", "Marketing opt-out"] },
  { clue: "Several accounts share one device fingerprint but claim different identities", answer: "Synthetic identity ring", options: ["Synthetic identity ring", "Family account", "Business pooling", "Joint account"] },
  { clue: "Funds arrive from a sanctioned-adjacent exchange and leave to a different VASP within hours", answer: "VASP layering", options: ["VASP layering", "Staking reward", "Mining payout", "NFT sale"] },
  { clue: "Trade invoice shows consulting fees but payment goes to a commodity trader", answer: "TBML mismatch", options: ["TBML mismatch", "Legitimate outsourcing", "Salary payment", "Freight forwarding"] },
];

// ---------- Game 4: Time Warp (regulatory dates) ----------

export interface TimeItem {
  event: string;
  year: number;
  options: number[];
}

export const TIME_BANK: TimeItem[] = [
  { event: "US Bank Secrecy Act enacted", year: 1970, options: [1970, 1986, 2001, 2010] },
  { event: "FATF founded by G7", year: 1989, options: [1989, 1995, 2001, 2012] },
  { event: "EU First Money Laundering Directive", year: 1991, options: [1991, 2001, 2005, 2015] },
  { event: "US PATRIOT Act expands AML duties", year: 2001, options: [1995, 2001, 2008, 2016] },
  { event: "EU Third AML Directive", year: 2005, options: [2001, 2005, 2013, 2018] },
  { event: "US Dodd-Frank Act (FinCEN enhancements)", year: 2010, options: [2008, 2010, 2013, 2018] },
  { event: "FATF issues revised 40 Recommendations", year: 2012, options: [2008, 2012, 2017, 2021] },
  { event: "EU Fifth AML Directive (crypto brought in)", year: 2018, options: [2015, 2018, 2020, 2023] },
  { event: "UK Money Laundering Regulations 2017", year: 2017, options: [2013, 2017, 2019, 2022] },
  { event: "EU Sixth AML Directive criminalises ML", year: 2018, options: [2015, 2018, 2020, 2021] },
  { event: "FATF Travel Rule for VASPs issued", year: 2019, options: [2017, 2019, 2021, 2023] },
  { event: "US FinCEN Customer Due Diligence rule", year: 2018, options: [2016, 2018, 2020, 2022] },
  { event: "US Anti-Money Laundering Act", year: 2020, options: [2018, 2020, 2022, 2024] },
  { event: "EU AMLR single rulebook adopted", year: 2024, options: [2020, 2022, 2024, 2026] },
  { event: "UK Economic Crime Act (Companies House reform)", year: 2023, options: [2021, 2023, 2024, 2025] },
  { event: "FATF grey/black list mutual evaluations ongoing", year: 2024, options: [2019, 2021, 2024, 2026] },
  { event: "EU Transfer of Funds Regulation (crypto travel rule)", year: 2023, options: [2021, 2023, 2024, 2025] },
];

// ---------- Game 5: Disposition (alert triage calls) ----------

export interface DispoItem {
  scenario: string;
  answer: string;
  options: string[];
  why: string;
}

export const DISPO_BANK: DispoItem[] = [
  { scenario: "Salaried customer deposits exactly their monthly salary, nothing else all quarter", answer: "False positive", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Activity matches the recorded expected profile exactly — the alert rule is misfiring on normal payroll." },
  { scenario: "Customer makes 14 cash deposits of $9,600 across 3 days at different branches", answer: "File SAR", options: ["False positive", "Escalate to L2", "File SAR", "Request ID refresh"], why: "Classic structuring — sub-threshold deposits clustered in time and geography. The pattern itself is the evidence." },
  { scenario: "A foreign PEP's adult child applies for a premium account", answer: "Trigger EDD", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "RCAs inherit PEP status — source of funds/wealth, senior approval and enhanced monitoring before onboarding." },
  { scenario: "Alert shows wires to a company the customer says is their employer, but registry shows it was dissolved last year", answer: "Escalate to L2", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Customer's explanation contradicts public records — needs deeper investigation before disposition." },
  { scenario: "Cash deposits from a registered restaurant match declared daily takings within 10%", answer: "False positive", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Cash-intensive business behaving exactly as declared — document the comparison and close." },
  { scenario: "Dormant account receives $200k wire and forwards $198k within 2 hours to a high-risk jurisdiction", answer: "File SAR", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Pass-through layering with unexplained source — rapid movement plus high-risk corridor supports suspicion." },
  { scenario: "New corporate customer has an ownership chain ending in a trust in a secrecy jurisdiction that won't disclose beneficiaries", answer: "Trigger EDD", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Unresolved beneficial ownership requires documented good-faith effort plus enhanced controls or decline." },
  { scenario: "Customer asks 'is this about money laundering?' after their wire was delayed for review", answer: "Escalate to L2", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "The question suggests they may already suspect scrutiny — check whether anyone tipped them off; handle via MLRO." },
  { scenario: "Crypto withdrawal to a mixer-tainted wallet cluster, customer claims 'it's just privacy'", answer: "Trigger EDD", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Privacy claims don't neutralize cluster evidence — document SoF and consider refusal or SAR." },
  { scenario: "PEP customer requests removal of enhanced monitoring 'now that they're out of office'", answer: "Escalate to L2", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "PEP status persists post-office — step-down needs MLRO review, not a customer request." },
  { scenario: "Account receives 30 inbound transfers from a single unverified crowdfunding page, then pays out to a personal account", answer: "File SAR", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Crowdfunding-funnel + rapid personal payout is a layering pattern — suspicion meets the standard." },
  { scenario: "Long-standing customer suddenly wires to a jurisdiction they have never used, matching a news-sanctioned corridor", answer: "Escalate to L2", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Behavioural break + corridor risk needs investigation before disposition — escalate, don't auto-file." },
  { scenario: "Business customer deposits cash matching declared takings, but a second undeclared account shows doubled volume", answer: "Escalate to L2", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Undeclared parallel activity contradicts the expected profile — investigate the discrepancy first." },
  { scenario: "Travel Rule data missing on a VASP-to-VASP transfer but both are licensed and KYC'd", answer: "Escalate to L2", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "A data gap between covered VASPs is a compliance defect to raise — not automatic suspicion, but not ignorable." },
  { scenario: "Customer provides a utility bill 6 months old for address verification on a high-risk onboarding", answer: "Trigger EDD", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Stale documentation on high-risk onboarding requires refreshed IDV before approval." },
  { scenario: "Adverse media hits an unrelated namesake — same name, different industry, different country", answer: "False positive", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Document the differentiators (industry, geography, role) — namesake noise closes cleanly." },
  { scenario: "Customer asks to update signatories twice in one week before a large incoming wire", answer: "Escalate to L2", options: ["False positive", "Escalate to L2", "File SAR", "Trigger EDD"], why: "Last-minute control changes ahead of funds = possible takeover — verify out-of-band before release." },
];

// ---------- Game 6: Red Flag Hunter ----------
// A case file drops; the player marks which signals are genuine red flags.
// Score = signals called correctly (flagged the real ones, ignored the noise).
// The reveal ends with the analyst-format disposition + rationale.

export interface FlagSignal {
  text: string;
  /** true = genuine red flag the analyst should mark */
  flag: boolean;
}

export interface FlagCase {
  id: string;
  title: string;
  scenario: string;
  signals: FlagSignal[];
  /** analyst-format disposition shown on reveal */
  verdict: string;
  rationale: string;
}

export const FLAG_BANK: FlagCase[] = [
  {
    id: "dual-ledger-pizzeria",
    title: "Case file: Rosati's Pizzeria",
    scenario:
      "A registered cash restaurant. Deposits on the main account match declared takings within 8% — but a second business account under a nominee partner shows 2.4× the volume, with nightly sweeps to a personal account abroad.",
    signals: [
      { text: "Parallel account volume is 2.4× the declared business — undeclared activity", flag: true },
      { text: "Partner on the second account is a nominee with no operational role", flag: true },
      { text: "Nightly cash deposits exceed plausible dinner takings by ~40%", flag: true },
      { text: "A new signatory was added 3 days before the volume spike", flag: true },
      { text: "Card-terminal settlements match POS averages", flag: false },
      { text: "Business license and health permits verified current", flag: false },
      { text: "Owner's payroll history is consistent for 6 years", flag: false },
      { text: "Ingredient supplier invoices reconcile with inventory counts", flag: false },
    ],
    verdict: "ESCALATE TO L2",
    rationale:
      "ANALYST NOTE: The declared account looks clean — the nominee account is where money actually moves. Dual-ledger cash businesses are a classic TBML layering front. Pull both accounts' full histories and map the sweep destinations before disposition.",
  },
  {
    id: "pep-family-onboarding",
    title: "Case file: Premium brokerage onboarding",
    scenario:
      "The daughter of a former foreign PEP applies for a premium brokerage account. Source of funds declared as 'family support'; expected activity $2M/year. She asks to skip the source-of-wealth questionnaire 'for privacy'.",
    signals: [
      { text: "RCA status — PEP exposure persists through family members", flag: true },
      { text: "'Family support' is unverifiable and atypical for a premium account", flag: true },
      { text: "Declared expected activity ($2M/yr) has no documented income behind it", flag: true },
      { text: "Applicant requests skipping the source-of-wealth questionnaire", flag: true },
      { text: "Government ID and proof of address verified cleanly", flag: false },
      { text: "No adverse media hits on the applicant", flag: false },
      { text: "Credit bureau score is strong", flag: false },
      { text: "Email domain is a mainstream provider, not disposable", flag: false },
    ],
    verdict: "TRIGGER EDD",
    rationale:
      "ANALYST NOTE: PEP status persists post-office and extends to RCAs. 'Family support' needs documentation — trust distributions, sale proceeds, employment. Onboard only with documented SoF/SoW and senior sign-off; decline if unverifiable. Never onboard silent.",
  },
  {
    id: "dormant-wire-passthrough",
    title: "Case file: Dormant account activation",
    scenario:
      "A dormant personal account receives a $240k wire from an unknown entity citing a 'consulting invoice', forwards $235k within 4 hours to a FATF high-risk jurisdiction, and retains $5k.",
    signals: [
      { text: "Dormant account activated by a single large inbound wire", flag: true },
      { text: "Near-total pass-through within hours — layering signature", flag: true },
      { text: "Destination jurisdiction is FATF high-risk", flag: true },
      { text: "Originator entity has no registry presence matching the name", flag: true },
      { text: "Customer cannot name the sender when called", flag: true },
      { text: "KYC record is complete and current", flag: false },
      { text: "Account had no prior alerts or returns", flag: false },
      { text: "Wire arrived during normal business hours", flag: false },
    ],
    verdict: "FILE SAR",
    rationale:
      "ANALYST NOTE: Rapid in-out movement plus high-risk corridor plus an unverifiable originator meets the suspicion standard; the $5k retention reads as a facilitation fee. File the SAR and do NOT contact the customer about the review — tipping-off is prohibited.",
  },
  {
    id: "crypto-structuring",
    title: "Case file: VASP wallet churn",
    scenario:
      "A VASP customer buys crypto in sub-$10k chunks weekly, then withdraws to freshly created wallets that consolidate into a mixer-adjacent cluster. Stated purpose: 'payments'.",
    signals: [
      { text: "Purchases deliberately chunked just under reporting thresholds", flag: true },
      { text: "Withdrawal wallets are freshly created and immediately consolidate", flag: true },
      { text: "Destination cluster shows mixer exposure on chain analytics", flag: true },
      { text: "Stated purpose ('payments') contradicts wallet-hopping behaviour", flag: true },
      { text: "Customer completed full VASP KYC including source of funds", flag: false },
      { text: "Transaction sizes match declared business revenue", flag: false },
      { text: "No sanctions or PEP hits on the customer", flag: false },
      { text: "On-ramp purchases arrive from the customer's verified bank account", flag: false },
    ],
    verdict: "FILE SAR",
    rationale:
      "ANALYST NOTE: Threshold-chunking plus fresh-wallet consolidation plus mixer adjacency is on-chain layering. Cite the cluster tags (TRM/Chainalysis exposure) in the narrative — on-chain evidence makes this SAR strong.",
  },
  {
    id: "app-scam-mule",
    title: "Case file: New current account, 11 inbound payments",
    scenario:
      "A new current account receives 11 inbound Faster Payments from different personal senders, each just under £25k, then a single outbound to a crypto on-ramp. Customer describes the inbound as 'loan repayments'.",
    signals: [
      { text: "Many-to-one aggregation from unrelated personal accounts", flag: true },
      { text: "Amounts cluster just under the £25k EDD threshold", flag: true },
      { text: "Single outbound to a crypto on-ramp — APP-scam/mule signature", flag: true },
      { text: "Senders don't match the customer's contacts or payroll records", flag: true },
      { text: "Account opened with verified ID and address", flag: false },
      { text: "Account shows no prior activity — genuinely new", flag: false },
      { text: "Device fingerprint consistent with declared customer", flag: false },
      { text: "Sort code and account pass standard modulus checks", flag: false },
    ],
    verdict: "ESCALATE TO L2",
    rationale:
      "ANALYST NOTE: Mule accounts launder scam proceeds fast. Aggregation + crypto off-ramp + thin cover story justify escalation; L2 decides freeze, SAR and whether the victim-reimbursement channel applies. Do not tip off.",
  },
  {
    id: "tbml-overinvoicing",
    title: "Case file: Electronics importer",
    scenario:
      "An importer pays Turkish suppliers via unrelated freight forwarders. Invoices run ~18% above market benchmarks; goods declared 'in transit' for 90+ days; funds return via a Cyprus trading company to the owner's personal account.",
    signals: [
      { text: "Persistent ~18% over-invoicing versus market benchmarks", flag: true },
      { text: "Payments routed through unrelated third-party forwarders", flag: true },
      { text: "Round-tripping: funds return via Cyprus entity to owner's personal account", flag: true },
      { text: "Declared HS codes don't match goods on customs filings", flag: true },
      { text: "Shipping documents and bills of lading are consistent", flag: false },
      { text: "Customer's trade history spans 4 years with clean audits", flag: false },
      { text: "Letters of credit are properly documented", flag: false },
      { text: "Supplier trade license is authentic and current", flag: false },
    ],
    verdict: "ESCALATE TO L2",
    rationale:
      "ANALYST NOTE: Over-invoicing plus third-party payment routing plus repatriation through a related offshore entity is textbook TBML. This needs trade-finance investigation — pull the invoice chain and customs records, not a standard alert close.",
  },
  {
    id: "npo-cash-consultants",
    title: "Case file: Registered charity",
    scenario:
      "A registered charity receives large cash donations, pays 'consultants' in cash with no invoices, and a trustee's brother runs a money-service business. Consultant payments cluster before monthly cash spikes.",
    signals: [
      { text: "Cash donations arrive with no donor documentation at unusual volumes", flag: true },
      { text: "Consultant payments lack invoices or deliverables", flag: true },
      { text: "Trustee's close relative operates an MSB — undisclosed conflict", flag: true },
      { text: "One 'donor' gives identical amounts monthly with no stated purpose", flag: true },
      { text: "Charity registration and annual filings are current", flag: false },
      { text: "Website and public programmes appear legitimate", flag: false },
      { text: "Board members are publicly listed professionals", flag: false },
      { text: "Audited accounts were filed on time last year", flag: false },
    ],
    verdict: "ESCALATE TO L2",
    rationale:
      "ANALYST NOTE: NPOs are high-risk for TF abuse. Undocumented cash in, undocumented consultants out, undisclosed MSB conflict — document everything. L2 decides SAR vs regulator referral; the conflict alone may require board recusal.",
  },
  {
    id: "sanctions-front-company",
    title: "Case file: Dual-use electronics payment",
    scenario:
      "A customer pays a UAE trading company sharing a director with a sanctioned Russian entity. Goods are dual-use electronics; end-user declared as 'a government ministry'; invoices split to stay under review thresholds.",
    signals: [
      { text: "Shared director with a sanctioned entity (watchlist cross-ref)", flag: true },
      { text: "Dual-use goods moving to a high-risk corridor", flag: true },
      { text: "Invoices split to stay under bank review thresholds", flag: true },
      { text: "No evidence of delivery — 'in transit' for 90+ days", flag: true },
      { text: "UAE company holds a valid trade license", flag: false },
      { text: "Contract and pro-forma invoice are professionally drafted", flag: false },
      { text: "Prior transactions with this supplier were small and unremarkable", flag: false },
      { text: "Payment rail is a licensed correspondent bank", flag: false },
    ],
    verdict: "FILE SAR",
    rationale:
      "ANALYST NOTE: Director overlap with a sanctioned entity plus threshold-splitting plus an unverifiable end-user meets the suspicion standard. Freeze the payment review and file — do not tip off the customer.",
  },
  {
    id: "teacher-bonus-clear",
    title: "Case file: Salary account, one big deposit",
    scenario:
      "A schoolteacher's account alerts on a single $12,400 deposit. It matches her employer's documented annual bonus letter exactly; she withdrew part for a house deposit.",
    signals: [
      { text: "Amount and payer match the bonus letter exactly", flag: false },
      { text: "Three-year salary history is stable and consistent", flag: false },
      { text: "Large relative to salary — but fully documented", flag: false },
      { text: "Withdrawal matches a documented house deposit", flag: false },
      { text: "No adverse media, PEP or sanctions indicators", flag: false },
      { text: "Account activity otherwise matches her profile", flag: false },
      { text: "Alert rule misfired on an annual, predictable event", flag: false },
      { text: "Customer responded promptly to routine KYC refresh", flag: false },
    ],
    verdict: "CLEAR — DOCUMENT AND CLOSE",
    rationale:
      "ANALYST NOTE: Not every alert is a case. The deposit is explained end-to-end by a primary document. Record the comparison (bonus letter vs deposit) and close as false positive — and note the rule threshold may need tuning for annual bonuses.",
  },
  {
    id: "gambling-mule-student",
    title: "Case file: Student account, daily inflows",
    scenario:
      "A verified student's account receives ~20 small inbound transfers daily from unique senders, then weekly payouts to two gaming-platform merchant accounts. Customer can't explain the senders.",
    signals: [
      { text: "High-velocity many-to-one aggregation from unique senders", flag: true },
      { text: "Outflows concentrate to gaming merchant accounts", flag: true },
      { text: "Senders are first-time payers with no prior relationship", flag: true },
      { text: "Customer cannot explain the inbound senders", flag: true },
      { text: "Student status verified via enrollment letter", flag: false },
      { text: "Account holder has declared part-time job income", flag: false },
      { text: "No prior alerts on the account", flag: false },
      { text: "Device and IP consistent with the student's declared location", flag: false },
    ],
    verdict: "ESCALATE TO L2",
    rationale:
      "ANALYST NOTE: Classic money-mule profile — aggregating many small unexplained inflows and pushing to gambling merchants. Escalate for possible freeze and SAR assessment; the verified student profile makes it more, not less, suspicious.",
  },
  {
    id: "bec-invoice-fraud",
    title: "Case file: AP payment to 'new supplier'",
    scenario:
      "A company's accounts-payable account pays a $68k invoice from a 'new supplier'. The supplier email domain was registered 9 days ago and mimics a real vendor; the 'supplier' was added to the AP master 48h before payment.",
    signals: [
      { text: "Supplier domain registered 9 days ago — lookalike typosquat", flag: true },
      { text: "Bank details differ from the vendor's record on file", flag: true },
      { text: "No purchase order or goods receipt exists for the invoice", flag: true },
      { text: "'New supplier' entered AP master data 48h before payment", flag: true },
      { text: "Invoice format matches the company's standard template", flag: false },
      { text: "Email display name matches the known contact", flag: false },
      { text: "Amount sits within the company's normal payment range", flag: false },
      { text: "Request came through the usual AP email channel", flag: false },
    ],
    verdict: "ESCALATE TO L2",
    rationale:
      "ANALYST NOTE: Textbook BEC — fresh lookalike domain, last-minute master-data change, missing PO. Attempt recall immediately and open an incident report; this is fraud, not a typology SAR, but document the financial-crime angle for the MLRO.",
  },
  {
    id: "conflict-zone-ngo",
    title: "Case file: NGO USD account request",
    scenario:
      "An NGO registered in a conflict-zone-adjacent country requests a USD account for 'field operations'. A director appears on a sanctions-adjacent watchlist; no audited financials despite requesting $500k annual limits.",
    signals: [
      { text: "Director appears on a sanctions-adjacent watchlist", flag: true },
      { text: "Operating in a FATF high-risk jurisdiction", flag: true },
      { text: "Cash-heavy expected activity with no donor visibility", flag: true },
      { text: "No audited financials despite $500k requested limits", flag: true },
      { text: "Watchlisted director is also a requested signatory", flag: true },
      { text: "NGO registration documents are authentic and current", flag: false },
      { text: "Website describes legitimate humanitarian programmes", flag: false },
      { text: "Board members are publicly listed professionals", flag: false },
    ],
    verdict: "TRIGGER EDD — OR DECLINE",
    rationale:
      "ANALYST NOTE: NPOs in high-risk jurisdictions with watchlist exposure and no financial transparency are a decline candidate. If onboarded at all: documented SoF/SoW, senior approval, enhanced monitoring, and payment controls. Silence is not an option.",
  },
];
