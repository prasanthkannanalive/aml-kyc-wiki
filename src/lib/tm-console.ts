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

export interface TmStep {
  title: string;
  guidance: string; // what a real analyst does at this stage
  lookFor: string;  // the specific evidence to extract
}

export interface TmAlert {
  id: string;
  rule: string;
  customer: string;
  risk: "High" | "Medium" | "Low";
  /** regime label shown in queue — defaults to US/FinCEN */
  jurisdiction?: string;
  openedDaysAgo: number;
  summary: string;
  profile: string[];
  ledger: TmTxn[];
  steps: TmStep[];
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
    steps: [
      {
        title: "Stage 1 — Triage the rule trigger",
        guidance:
          "Read the alert rule first. STR-114 fired on sub-threshold cash aggregation — the monitor already did the counting. Your job isn't to re-run the rule, it's to decide if the pattern is criminal or coincidental.",
        lookFor:
          "Amounts clustering just under $10,000 is not coincidence — structuring is defined by intent to evade the CTR. Note the 4-day window and 3-branch spread.",
      },
      {
        title: "Stage 2 — Read the ledger chronologically",
        guidance:
          "Walk the transactions in order, not by size. Real analysts trace the money: where it entered, how long it sat, where it left. Same-day in-and-out is the pass-through signature.",
        lookFor:
          "Every deposit is followed within hours by an outbound wire for nearly the same total — funds aren't staying in the account. That's layering, not revenue.",
      },
      {
        title: "Stage 3 — Interrogate the profile",
        guidance:
          "Compare activity against what KYC said this customer would do. A food-truck caterer doesn't take $28k cash deposits from three different 'friends' — check whether the activity fits the declared business.",
        lookFor:
          "Mismatch: declared revenue ~$8k/mo vs ~$57k cash in 4 days; third-party depositors with no documented relationship; destination entity formed 6 weeks ago.",
      },
      {
        title: "Stage 4 — Counterparty & open-source check",
        guidance:
          "Before disposition, spend 5 minutes on the destination. Pull Silverline Ventures: formation date, registered agent, web presence, any OFAC/finCEN enforcement hits. In a real system this is an OSINT lookup in World-Check/Refinitiv plus web search.",
        lookFor:
          "Brand-new Nevada LLC, no web presence, receiving pass-through wires from a structuring pattern — classic shell layering destination.",
      },
      {
        title: "Stage 5 — Disposition under the SAR clock",
        guidance:
          "You now have documented suspicion: structuring + third-party depositors + pass-through to a shell + unexplained business. FinCEN requires SAR filing within 30 days of initial detection (this alert is 2 days old). SAR decisions belong to the BSA Officer — analysts escalate with a clean package.",
        lookFor:
          "The correct output is an escalation package: timeline, amounts, red flags, counterparty findings — not a closure and not a direct SAR filing.",
      },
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
    steps: [
      {
        title: "Stage 1 — Triage the rule trigger",
        guidance:
          "VEL-208 fired on velocity plus corridor scoring. Two signals stacked: dormant-then-explosive activity, and wires routing through high-risk corridors. Neither alone is suspicious; together they demand review.",
        lookFor:
          "A dormant account waking up with $1.9M in 72 hours is the opposite of the customer's own history — velocity relative to baseline matters more than absolute amounts.",
      },
      {
        title: "Stage 2 — Trace the flow pattern",
        guidance:
          "Map inflows to outflows. Legitimate trade finance shows invoices, repeat counterparties and declared corridors. Watch whether money arrives from many unrelated sources and leaves to many unrelated destinations within hours.",
        lookFor:
          "9 unrelated originators in, 31 beneficiaries out — that's a fan-in/fan-out pattern, the signature of layering through a nominee account.",
      },
      {
        title: "Stage 3 — Corridor & sanctions exposure",
        guidance:
          "List every corridor touched. Check them against OFAC advisories and the bank's high-risk jurisdiction list — some corridors carry enhanced due diligence requirements or are under active enforcement focus.",
        lookFor:
          "Outbound wires include jurisdictions under OFAC advisories — this elevates the alert from 'suspicious activity' review to a potential sanctions-nexus question.",
      },
      {
        title: "Stage 4 — Entity due diligence",
        guidance:
          "Meridian Trade Holdings is a Cyprus entity with 'general trading' as its only declared activity — no industry code, no website, dormant 14 months. Pull the corporate registry extract and beneficial-ownership filing if you have access.",
        lookFor:
          "Opaque offshore structure + sudden activation + corridor risk = the profile of an intermediary or shell used to obscure beneficial ownership.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "This meets the suspicion threshold for SAR review, and the corridor findings may require sanctions screening of the beneficiary list — a specialist task. Your disposition should route to the BSA Officer with both threads flagged, not attempt either resolution yourself.",
        lookFor:
          "Two parallel issues — suspicious layering AND sanctions-adjacent corridors — mean the escalation package must flag both for the right specialist teams.",
      },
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
    steps: [
      {
        title: "Stage 1 — Understand the match mechanics",
        guidance:
          "SAN-099 fired on an 87% fuzzy name match to an SDN-listed entity. Know your bank's match threshold and auto-clear rules — most systems score on name, DOB, nationality, country and address. This match has name similarity but different country and address.",
        lookFor:
          "87% is above most auto-clear cutoffs — it requires human disposition. Record the exact match score and which fields matched vs differed.",
      },
      {
        title: "Stage 2 — Compare every match field",
        guidance:
          "Lay the listed party next to your customer field-by-field. 'Al-Haddad General Trading' vs 'O. Haddad General Trading' — trading vs consulting, Dubai free-zone vs Dearborn MI. Common names in Arabic-speaking countries make fuzzy matches frequent — that's why analysts exist.",
        lookFor:
          "Differences: country, city, entity type, address. Similarities: surname, first initial, 'General Trading' pattern. Neither confirms nor clears — it justifies escalation.",
      },
      {
        title: "Stage 3 — Hold decision",
        guidance:
          "Under OFAC strict liability, releasing a payment to a listed party is a violation regardless of intent. Most bank policies require holding the transaction pending disposition — check your escalation matrix for the hold window.",
        lookFor:
          "The wire is already initiated — the disposition must be fast and must specify whether to hold, reject or release pending review.",
      },
      {
        title: "Stage 4 — Escalate with context",
        guidance:
          "The sanctions team needs more than '87% match'. Package: the SDN entry, your customer's KYC record, the customer's explanation, and the wire details. They may run enhanced screening (DOB, nationality, address phonetics) you can't access.",
        lookFor:
          "Customer claims common-name coincidence — plausible (Haddad is common) but unverified. The sanctions team must confirm or clear, not you.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Correct path: hold the transaction and escalate to sanctions compliance for formal disposition. Do NOT close it (unresolved match), do NOT file a SAR yet (no confirmed suspicious activity — the match itself isn't ML suspicion), and never advise releasing based on customer residency.",
        lookFor:
          "Strict liability means a US customer wiring to a listed entity is still a violation — the customer's location doesn't cure the match.",
      },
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
    steps: [
      {
        title: "Stage 1 — Separate PEP status from suspicious activity",
        guidance:
          "PEP-055 fired because the account carries a PEP tag — sister of a regional deputy minister. PEP status raises the risk rating and mandates EDD, but PEPs are not prohibited customers. Your job is to find activity that deviates from the EDD-approved profile, not to police the status itself.",
        lookFor:
          "The EDD file says expected activity is $20–60k/mo. Current month is $310k — a 5–15× deviation is the actual trigger, not the PEP tag.",
      },
      {
        title: "Stage 2 — Profile deviation analysis",
        guidance:
          "List every transaction that doesn't fit the declared import/export business. Cash-intensive is declared — but does the cash pattern match the business? Check deposit channels, amounts and timing against what the EDD anticipated.",
        lookFor:
          "Sub-CTR cash deposits across different branches ($9.5k–$14.5k each) pattern below the reporting threshold — consistent with structuring, not normal till takings.",
      },
      {
        title: "Stage 3 — Source-of-wealth check",
        guidance:
          "PEP-related escalations almost always require source-of-wealth documentation. The question isn't 'where did the money come from' in the abstract — it's whether documented income explains $310k/mo activity on a declared import/export business.",
        lookFor:
          "Real-estate escrow inflow + opaque LLC property outflows suggest asset movement, not trading revenue. Documented SOW may not cover this volume.",
      },
      {
        title: "Stage 4 — Weigh the disposition options",
        guidance:
          "PEP alerts have three legitimate endings: close with documented rationale, keep under enhanced monitoring, or escalate for SAR review. Offboarding is a compliance decision requiring evidence — a single alert doesn't justify it, and SAR rules may require continued monitoring anyway.",
        lookFor:
          "Volume deviation + cash patterning + opaque property vehicles = enough for BSA Officer review, not enough for you to offboard unilaterally.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to the BSA Officer with: the volume deviation, the sub-CTR cash pattern, the property-vehicle outflows, and a note that SOW documentation is outstanding. The BSA Officer decides whether this becomes a SAR and whether monitoring continues.",
        lookFor:
          "Your package must distinguish 'PEP risk' (ongoing) from 'suspicious activity' (this alert) — conflating them weakens the escalation.",
      },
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
    steps: [
      {
        title: "Stage 1 — Recognise the typology",
        guidance:
          "TBA-071 fired on invoice-value anomaly plus intermediary routing. Trade-based money laundering moves value across borders disguised as trade — over-invoicing on imports parks excess funds offshore; under-invoicing on exports moves value out. FATF has dedicated guidance on this.",
        lookFor:
          "Unit prices 40–60% above market benchmarks across 3 consecutive invoices is not a pricing dispute — it's a persistent valuation anomaly.",
      },
      {
        title: "Stage 2 — Quantify the anomaly",
        guidance:
          "Pull the market benchmark data the alert references and compute the over-invoicing percentage per invoice. Real analysts document the variance — 'invoice #A-255 priced 58% above comparable imports' — because the SAR narrative needs numbers, not impressions.",
        lookFor:
          "Consistent 40–60% premium across multiple invoices rules out a one-off pricing error; the pattern is the evidence.",
      },
      {
        title: "Stage 3 — Map the routing",
        guidance:
          "Trace where payments actually settle. Freight-forwarder and intermediary accounts are legitimate — but if the beneficiary is always the same underlying party through rotating intermediaries, the routing is obfuscation, not logistics.",
        lookFor:
          "Payments route via SG and HK intermediaries — check whether the ultimate beneficiary is the declared supplier or an undisclosed party.",
      },
      {
        title: "Stage 4 — Weigh evidence vs commercial explanation",
        guidance:
          "Importers overpay for many reasons — quality, urgency, bundled services. The discriminating question: does the declared HS code and product category plausibly support the price premium? Electronics components don't have 50% legitimate variance windows.",
        lookFor:
          "If benchmark data can't explain the premium and routing adds opacity, commercial explanations weaken — this is TBML until proven otherwise.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to the BSA Officer (or trade-finance compliance if your bank splits the function) with the invoice comparisons and routing map. TBML SARs need the price-variance evidence attached — that's what separates a referral from a hunch.",
        lookFor:
          "Do NOT report directly to customs — your bank's trade-finance compliance owns that referral channel. Internal escalation first.",
      },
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
  // ---- Case file alerts built from the sample transaction sheet ----
// Sheet1: stated income $5–7k/yr vs $80k credits — income mismatch + smurfing.
// Sheets2–5: cash-intensive variants — cash deposits, gambling credits,
// ATM withdrawals, pass-through transfers to third parties (A/B/C).

{
  id: "TM-6010",
  rule: "INC-330 · Income mismatch + smurfing",
  customer: "J. M. — Case File SF-114",
  risk: "High",
  openedDaysAgo: 4,
  summary:
    "Statement review flagged credits of $80,000 against a stated annual income of $5,000–$7,000. Credits include payroll-like pushes, three unidentified payers, gambling winnings and person-to-person transfers; debits show gambling losses, heavy ATM withdrawals and minimal spending.",
  profile: [
    "Stated annual income at onboarding: $5,000–$7,000",
    "Occupation on file: hourly retail — no business income declared",
    "Credit mix: telecom push $50k, three unexplained payers ($15k/$15k/$20k), gambling winnings $20k (DraftKings/Hardrock/Betfair), P2P transfers $10k, SSA Treasury $5.5k",
    "Debit mix: gambling $40k, ATM withdrawals $25k, general shopping $10k — spending does not match income",
    "No CTR filed against these credits — none exceeded $10,000 individually",
  ],
  ledger: [
    { id: "c1", date: "P1", desc: "Credit — telecom payroll push", counterparty: "Verizon", amount: 50000, direction: "in", channel: "ACH" },
    { id: "c2", date: "P1", desc: "Credit — unidentified payer", counterparty: "Payer 45667", amount: 15000, direction: "in", channel: "ACH" },
    { id: "c3", date: "P1", desc: "Credit — unidentified payer", counterparty: "Payer 45668", amount: 15000, direction: "in", channel: "ACH" },
    { id: "c4", date: "P1", desc: "Credit — unidentified payer", counterparty: "Payer 45669", amount: 20000, direction: "in", channel: "ACH" },
    { id: "c5", date: "P1", desc: "Gambling winnings credit", counterparty: "DraftKings / Hardrock / Betfair", amount: 20000, direction: "in", channel: "Gambling" },
    { id: "c6", date: "P1", desc: "Direct credits — mixed", counterparty: "Amazon / John M. / Candy / SSA Treasury", amount: 10000, direction: "in", channel: "ACH" },
    { id: "d1", date: "P1", desc: "Gambling debit", counterparty: "Gambling merchant", amount: 40000, direction: "out", channel: "Card" },
    { id: "d2", date: "P1", desc: "ATM withdrawals", counterparty: "ATM network", amount: 25000, direction: "out", channel: "ATM" },
    { id: "d3", date: "P1", desc: "General shopping", counterparty: "Retail", amount: 10000, direction: "out", channel: "Card" },
  ],
  steps: [
    {
      title: "Stage 1 — Triage: count the red flags",
      guidance:
        "This is a statement-review case, not a single-rule hit. Apply 5W1H: WHO is the customer (hourly retail, $5–7k stated income)? WHAT moved ($80k credits / $75k debits)? WHEN (period under review)? WHERE (telecom push, gambling rails, P2P, ATM)? WHY — the money's origin is unexplained. HOW — credits arrive from multiple unrelated sources.",
      lookFor:
        "Multiple independent red flags converging on one account: income mismatch, unexplained payers, gambling rails, cash-out via ATM. Convergence is what separates SAR-worthy suspicion from noise.",
    },
    {
      title: "Stage 2 — Quantify the income mismatch",
      guidance:
        "Do the arithmetic an examiner will do. $80,000 in credits vs a stated $5–7k annual income is a ~12–16× deviation. Even excluding gambling winnings ($20k) and the SSA Treasury payment, unexplained credits are ~$55k — still ~8× income.",
      lookFor:
        "The unexplained-payer cluster ($15k + $15k + $20k) has no invoice, payroll or declared relationship behind it — classic smurfing/mule-account credit pattern.",
    },
    {
      title: "Stage 3 — Trace the outflows",
      guidance:
        "Follow where the money went: $40k gambling (churn — in and back out), $25k ATM cash (placement back into the system), $10k retail. Net position is roughly flat — money in ≈ money out, which is the layering/pass-through signature, not spending.",
      lookFor:
        "ATM withdrawals convert digital funds to untraceable cash — the standard cash-out leg. High ATM volume on a low-income profile is a documented red flag.",
    },
    {
      title: "Stage 4 — Sanctions & counterparty screen",
      guidance:
        "Screen the counterparties: Verizon (legitimate payroll push — verify it's actually payroll, telecom companies don't pay customers $50k), the three unidentified payers, gambling merchants (DraftKings/Hardrock/Betfair are licensed US operators — legitimate rails, but their presence explains only $20k of credits), SSA Treasury (legitimate benefit).",
      lookFor:
        "Most counterparties screen clean — the issue isn't sanctions, it's unexplained source of funds. Payer IDs 45667/45668/45669 need identification before disposition.",
    },
    {
      title: "Stage 5 — SAR vs CTR decision",
      guidance:
        "CTR analysis: no single credit exceeded $10,000, so no CTR was triggered — structuring below threshold may itself be the evasion technique. SAR analysis: does the bank 'know, suspect or have reason to suspect' the funds involve illegal activity? An 8–16× unexplained income deviation plus cash-out pattern meets that standard. SAR decision goes to the BSA Officer within the 30-day window.",
      lookFor:
        "CTR and SAR are different instruments: CTR reports the cash transaction automatically; SAR reports the suspicion. Sub-$10k credits dodge the CTR but not the SAR obligation.",
    },
  ],
  options: [
    {
      label: "Close — gambling winnings and transfers explain the credits",
      kind: "close",
      feedback:
        "Incorrect. Gambling credits explain only $20k of $80k. The $50k telecom push, three unidentified payers ($50k) and unexplained P2P transfers remain — plus a 12× income deviation. 'Explained partially' is not 'explained'.",
    },
    {
      label: "File a CTR for the period and close",
      kind: "close",
      feedback:
        "Wrong instrument. CTRs report currency transactions over $10,000 — these were electronic credits, none triggered CTR. And a CTR reports the transaction, not the suspicion. The income mismatch and smurfing pattern require SAR review.",
    },
    {
      label: "Escalate to BSA Officer for SAR — unexplained funds + smurfing pattern",
      kind: "sar",
      correct: true,
      feedback:
        "Correct. Documented suspicion: credits 12× stated income, unexplained third-party payers, ATM cash-out, gambling churn. Package for the BSA Officer: the income comparison, payer IDs, flow analysis and the CTR analysis showing no reporting gap was exploited.",
      },
    {
      label: "Escalate to fraud — possible account takeover",
      kind: "escalate",
      partial: true,
      feedback:
        "Partial — unauthorized-activity checks are reasonable parallel work, but the pattern (structured credits, cash-out, income mismatch) is money-movement laundering, not ATO. Route to BSA with fraud looped in if unauthorized use is confirmed.",
      },
    ],
},
{
  id: "TM-6011",
  rule: "CASH-118 · Cash-intensive smurfing + layering",
  customer: "R. K. — Case File SF-207",
  risk: "High",
  openedDaysAgo: 3,
  summary:
    "Cash deposits of $100,000 alongside $50,000 gambling credits; outflows split between gambling ($40k), ATM withdrawals ($100k) and structured transfers to third parties A/B/C ($100k total). Variants show the same inflow recycled through person-to-person transfers (John/Michael/Smith/Wilson).",
  profile: [
    "Stated income: modest — activity is ~10× declared earnings",
    "Cash deposits $100k — multiple deposits kept below the $10,000 CTR threshold",
    "Gambling credits $50k (DraftKings/BetMGM/Coinbase rails in variants)",
    "Outflows: ATM $100k, gambling $40k, transfers to third parties A/B/C $100k — and person-level transfers to John/Michael/Smith/Samuel/Wilson",
    "External bank transfers in from Chase/Wells Fargo/Citi/BofA — possible funneling from other accounts",
  ],
  ledger: [
    { id: "s1", date: "W1", desc: "Cash deposit — sub-CTR", counterparty: "Branch", amount: 3500, direction: "in", channel: "Branch cash" },
    { id: "s2", date: "W1", desc: "Cash deposit — sub-CTR", counterparty: "Branch", amount: 4500, direction: "in", channel: "Branch cash" },
    { id: "s3", date: "W1", desc: "Cash deposit — sub-CTR", counterparty: "Branch", amount: 6700, direction: "in", channel: "Branch cash" },
    { id: "s4", date: "W1", desc: "Cash deposit — sub-CTR", counterparty: "Branch", amount: 8200, direction: "in", channel: "Branch cash" },
    { id: "s5", date: "W2", desc: "Cash deposit — sub-CTR", counterparty: "Branch", amount: 12000, direction: "in", channel: "Branch cash" },
    { id: "s6", date: "W3", desc: "Gambling winnings credit", counterparty: "DraftKings / BetMGM", amount: 4500, direction: "in", channel: "Gambling" },
    { id: "s7", date: "W3", desc: "External transfer in", counterparty: "Chase / Wells Fargo / Citi", amount: 45000, direction: "in", channel: "Wire" },
    { id: "o1", date: "W2", desc: "Transfer to third party A", counterparty: "Person A", amount: 40000, direction: "out", channel: "P2P" },
    { id: "o2", date: "W2", desc: "Transfer to third party B", counterparty: "Person B", amount: 10000, direction: "out", channel: "P2P" },
    { id: "o3", date: "W3", desc: "Transfer to third party C", counterparty: "Person C", amount: 50000, direction: "out", channel: "P2P" },
    { id: "o4", date: "W3", desc: "ATM withdrawals", counterparty: "ATM network", amount: 100000, direction: "out", channel: "ATM" },
    { id: "o5", date: "W3", desc: "Gambling debit", counterparty: "Gambling merchant", amount: 40000, direction: "out", channel: "Card" },
  ],
  steps: [
    {
      title: "Stage 1 — 5W1H on the statement",
      guidance:
        "WHO: account holder with modest stated income. WHAT: $100k+ cash deposits, $50k gambling credits, $240k outflows. WHEN: concentrated period. WHERE: branch cash, gambling rails, P2P transfers, ATM. WHY: origin of cash unexplained; WHERE the outflow went: three named third parties + ATM + gambling. HOW: deposits kept under $10k, funds moved out via multiple rails.",
      lookFor:
        "This is a layering case — money comes in via cash and gambling, moves out through person-to-person transfers to A/B/C and named individuals, and exits as ATM cash. Each leg is small enough to look normal; the chain is not.",
    },
    {
      title: "Stage 2 — Reconstruct the flow chain",
      guidance:
        "The sheet variants reveal the real structure: credits from external banks (Chase/Wells/Citi) + cash + gambling get recycled through P2P transfers to John/Michael/Smith/Samuel/Wilson — classic funneling. Funds enter from multiple sources, consolidate, then distribute to multiple recipients.",
      lookFor:
        "Funnel-in (external banks + cash + gambling) → consolidate → fan-out (A/B/C + named persons + ATM). This is how mule networks move aggregated funds.",
    },
    {
      title: "Stage 3 — CTR analysis per transaction",
      guidance:
        "Check each cash deposit against the $10k CTR threshold. Most are structured just under it — but note deposit s5 at $12,000 DOES exceed the threshold and would have triggered a CTR automatically. The sub-threshold deposits around it are the evasion pattern.",
      lookFor:
        "A $12k cash deposit means a CTR was filed for that transaction — but the surrounding sub-$10k deposits show deliberate structuring. CTR filing doesn't cure the suspicion.",
    },
    {
      title: "Stage 4 — Counterparty & sanctions screen",
      guidance:
        "Screen the third parties: Person A/B/C, John, Michael, Smith, Samuel, Wilson — request identification. Screen external banks (Chase/Wells/Citi/BoA are legitimate — the question is WHO at those banks originated the transfers). Gambling merchants screen clean as licensed operators.",
      lookFor:
        "The risk isn't OFAC-listed parties — it's unverified person-to-person recipients receiving structured funds. Identification of A/B/C and the named transferors is the critical EDD step.",
    },
    {
      title: "Stage 5 — SAR determination",
      guidance:
        "Does the bank know/suspect/has reason to suspect? Yes — structuring (sub-CTR deposits), funneling through third parties, cash-out via ATM, activity ~10× income. This is SAR territory regardless of whether individual CTRs were filed. The BSA Officer decides; you escalate with the flow map.",
      lookFor:
        "Key teaching point: CTR and SAR are complementary, not alternatives. CTRs report currency transactions; SARs report the suspicion. A filed CTR does not eliminate the SAR obligation.",
    },
  ],
  options: [
    {
      label: "Close — cash deposits are legal and gambling is licensed",
      kind: "close",
      feedback:
        "Incorrect. Each element alone is legal; the pattern is not. Sub-CTR structuring + funneling to third parties + 10× income deviation + ATM cash-out is a documented laundering chain, not a coincidence of legal activities.",
    },
    {
      label: "Ensure all cash CTRs are filed and close — reporting done",
      kind: "close",
      feedback:
        "Wrong — this confuses the two regimes. CTRs report the cash transaction; they don't resolve the suspicion of structuring, funneling and unexplained income. The SAR obligation exists independently of CTR filing.",
    },
    {
      label: "Escalate to BSA Officer — SAR for structuring + layering; note the $12k CTR",
      kind: "sar",
      correct: true,
      feedback:
        "Correct. Your escalation should note: (1) sub-CTR structuring pattern, (2) funnel-in from external banks + gambling, (3) fan-out to A/B/C and named persons, (4) ATM cash-out, (5) one $12k deposit already CTR'd — showing evasion was attempted around it. That package lets the BSA Officer file a complete SAR.",
      },
    {
      label: "Freeze all outgoing transfers immediately",
      kind: "escalate",
      partial: true,
      feedback:
        "Partial — protective holds may be appropriate for the third-party transfers, but only compliance can direct them, and freezing doesn't replace the SAR escalation. Escalate with a hold recommendation on the A/B/C transfers.",
      },
    ],
},
  // ---- Additional market typologies ----
  {
    id: "TM-7001",
    rule: "TBA-072 · TBML under-invoicing",
    customer: "Global Electronics Export Co.",
    risk: "High",
    openedDaysAgo: 2,
    summary:
      "Export invoices consistently priced 45–60% below market benchmarks for declared HS codes; the 'missing' value settles into a related offshore account.",
    profile: [
      "Exporter, 4 years tenure — declared HS codes: consumer electronics, semiconductors",
      "Single buyer in a free-trade zone; no other export customers",
      "Invoice values 45–60% below comparable market prices across 5 consecutive shipments",
      "Buyer pays the balance to 'GEC Holdings Ltd' — a sister entity in the same free zone",
    ],
    ledger: [
      { id: "e1", date: "Oct", desc: "Export invoice #EX-101 — declared value", counterparty: "GEC Buyer FZE", amount: 180000, direction: "in", channel: "Trade finance" },
      { id: "e2", date: "Nov", desc: "Export invoice #EX-102 — declared value", counterparty: "GEC Buyer FZE", amount: 195000, direction: "in", channel: "Trade finance" },
      { id: "e3", date: "Nov", desc: "Offshore settlement — 'price adjustment'", counterparty: "GEC Holdings Ltd", amount: 155000, direction: "in", channel: "Wire" },
      { id: "e4", date: "Dec", desc: "Export invoice #EX-103 — declared value", counterparty: "GEC Buyer FZE", amount: 210000, direction: "in", channel: "Trade finance" },
      { id: "e5", date: "Dec", desc: "Offshore settlement — 'price adjustment'", counterparty: "GEC Holdings Ltd", amount: 170000, direction: "in", channel: "Wire" },
      { id: "e6", date: "Jan", desc: "Outbound — supplier payments", counterparty: "Component vendors", amount: 320000, direction: "out", channel: "Wire" },
    ],
    steps: [
      {
        title: "Stage 1 — Recognise the under-invoicing variant",
        guidance:
          "TBA-071 was over-invoicing on imports (value moved out disguised as purchase). This is the export-side mirror: goods leave declared below market value, and the 'missing' value is settled offshore — value extraction disguised as trade.",
        lookFor:
          "Consistent 45–60% below-market pricing across 5 shipments is not commercial — it's systematic undervaluation.",
      },
      {
        title: "Stage 2 — Find where the missing value goes",
        guidance:
          "Under-invoicing only makes sense if the difference is recovered somewhere. Look for parallel 'price adjustment' or 'settlement' payments to related offshore entities — that's the value recapture leg.",
        lookFor:
          "Two 'price adjustment' wires to GEC Holdings Ltd in the same free zone — the sister entity captures what the invoice under-declared.",
      },
      {
        title: "Stage 3 — Related-party check",
        guidance:
          "Pull the corporate registry on GEC Buyer FZE and GEC Holdings Ltd. Same free zone, similar names — check for common directors, registered agents, or addresses. Related-party trade at below-market prices is a self-dealing red flag.",
        lookFor:
          "If the buyer and the settlement entity share ownership, this isn't trade — it's intra-group value shifting that also misstates customs value.",
      },
      {
        title: "Stage 4 — Customs & enforcement angle",
        guidance:
          "Under-invoicing is also a customs fraud problem — declared value affects duties. Note this in the escalation: your bank's trade-finance team may need to involve customs authorities, which is a different channel than a SAR.",
        lookFor:
          "Two parallel issues: suspicious fund flows (SAR territory) AND customs undervaluation (enforcement referral). Escalation should flag both.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to BSA Officer with the invoice-vs-market comparison and the settlement wires to the sister entity. This is TBML — the SAR narrative needs the price-variance math and the related-party link.",
        lookFor:
          "Unlike TBA-071 (import over-invoicing), here value moves IN via under-declared exports plus offshore adjustments — same typology family, opposite direction.",
      },
    ],
    options: [
      {
        label: "Close — export pricing is commercially negotiated",
        kind: "close",
        feedback:
          "Incorrect. 45–60% below market across 5 consecutive shipments, a single buyer, and 'adjustment' payments to a related offshore entity is systematic undervaluation — not negotiation.",
      },
      {
        label: "Escalate for TBML review — under-invoicing + related-party settlement",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. Under-invoicing with offshore value recapture to a related entity is textbook TBML. Escalate with the market-benchmark comparison and the GEC Holdings settlement trail — customs referral may also be warranted.",
      },
      {
        label: "Report to customs for undervaluation only",
        kind: "escalate",
        partial: true,
        feedback:
          "Partial — customs undervaluation is real, but the offshore settlement wires to a related entity are a money-movement issue too. Escalate to BSA; trade-finance compliance can make the customs referral in parallel.",
      },
      {
        label: "Request updated invoices and close if consistent",
        kind: "info",
        partial: true,
        feedback:
          "Partial — updated invoices won't fix a 5-shipment pattern with offshore settlement legs. Escalate the structural issue.",
      },
    ],
  },
  {
    id: "TM-7002",
    rule: "TBML-073 · TBML multiple invoicing",
    customer: "Apex Textiles Ltd",
    risk: "Medium",
    openedDaysAgo: 1,
    summary:
      "Same shipment documented under multiple invoices — one for customs (low value), one for the bank (high value), and a third 'service invoice' routing the difference to an intermediary.",
    profile: [
      "Textile importer, 3 years tenure — declared: garment sourcing",
      "Single supplier relationship; invoices arrive via freight forwarder",
      "Three invoice versions per shipment: customs invoice, bank payment invoice, 'consulting fee' invoice",
      "Consulting-fee invoices pay a Dubai 'consultant' 18–22% of shipment value",
    ],
    ledger: [
      { id: "m1", date: "Jan", desc: "Shipment payment — bank invoice value", counterparty: "Via freight forwarder", amount: 340000, direction: "out", channel: "Wire" },
      { id: "m2", date: "Jan", desc: "Consulting fee — same shipment", counterparty: "Gulf Trade Consulting, Dubai", amount: 68000, direction: "out", channel: "Wire" },
      { id: "m3", date: "Feb", desc: "Shipment payment — bank invoice value", counterparty: "Via freight forwarder", amount: 365000, direction: "out", channel: "Wire" },
      { id: "m4", date: "Feb", desc: "Consulting fee — same shipment", counterparty: "Gulf Trade Consulting, Dubai", amount: 73000, direction: "out", channel: "Wire" },
      { id: "m5", date: "Mar", desc: "Inbound — customer payment", counterparty: "Retail chain", amount: 290000, direction: "in", channel: "ACH" },
    ],
    steps: [
      {
        title: "Stage 1 — Spot the duplicate documentation",
        guidance:
          "Multiple invoicing is a TBML technique where one physical shipment generates several paper invoices at different values — one for customs (under-declared), one for the bank (over-stated to move more money), and 'service' invoices that skim the difference.",
        lookFor:
          "Every shipment has TWO outflows: the goods payment AND a 'consulting fee' to the same Dubai entity at 18–22% — that's the skim leg.",
      },
      {
        title: "Stage 2 — Reconcile the invoice versions",
        guidance:
          "Request all three invoice versions for one shipment. If the customs invoice shows a lower value than the bank payment invoice, the gap is the laundered amount. The consulting fee is the extraction mechanism.",
        lookFor:
          "The bank invoice value exceeds the customs value — money moves based on the inflated figure while goods enter at the deflated figure.",
      },
      {
        title: "Stage 3 — Vet the 'consultant'",
        guidance:
          "Gulf Trade Consulting receives ~20% of every shipment as 'consulting fees' — check if this entity provides any real service, has a physical presence, or is a related party. A fee proportional to shipment value with no deliverable is a value-extraction pipe.",
        lookFor:
          "Fee scales with shipment value (not hours/deliverables) — classic TBML 'service invoice' skim.",
      },
      {
        title: "Stage 4 — Trace the full chain",
        guidance:
          "The pattern: goods enter undervalued → bank pays inflated invoice → difference flows to Dubai consultant → consultant likely forwards to the supplier or beneficial owner. Value moved across borders disguised as trade and services.",
        lookFor:
          "Three legs (customs, bank, consultant) must all be documented in the escalation — partial pictures weaken the SAR.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to BSA Officer / trade-finance compliance with all three invoice versions, the consultant's corporate profile, and the fee-percentage math. This is coordinated TBML — SAR plus likely customs referral.",
        lookFor:
          "Multiple invoicing is harder to detect than simple over/under-invoicing because each document looks plausible alone — the correlation is the evidence.",
      },
    ],
    options: [
      {
        label: "Close — consulting fees are a normal business expense",
        kind: "close",
        feedback:
          "Incorrect. Consulting fees that scale exactly with shipment value (18–22%), pay a single Dubai entity with no apparent deliverable, and appear on every invoice are a TBML skim — not a business expense.",
      },
      {
        label: "Escalate for TBML review — multiple invoicing + consultant skim",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. Multiple invoice versions plus a proportional 'consulting fee' to an opaque intermediary is textbook TBML. Escalate with the three invoice versions and the fee math — customs referral likely follows.",
      },
      {
        label: "Discontinue the consultant relationship and monitor",
        kind: "escalate",
        partial: true,
        feedback:
          "Partial — stopping future fees is prudent but doesn't address past flows or the customs undervaluation. Escalate the historical pattern for SAR review.",
      },
      {
        label: "Request service agreements from the consultant",
        kind: "info",
        partial: true,
        feedback:
          "Partial — documentation helps, but a 'service agreement' won't explain why fees scale with shipment value across every invoice. Escalate the pattern; request docs in parallel.",
      },
    ],
  },
  {
    id: "TM-7003",
    rule: "SAN-101 · Sanctions evasion — front company",
    customer: "NORDIC STEEL TRADING AB",
    risk: "High",
    openedDaysAgo: 0,
    summary:
      "New customer onboarded 3 weeks ago; first transaction is a $2.4M wire to a jurisdiction under active sanctions evasion enforcement. Counterparty name partially matches a known sanctions-evading network.",
    profile: [
      "Swedish-registered steel trader, incorporated 5 weeks ago — no trading history",
      "Declared business: 'steel products' — no website, no employees listed",
      "First transaction: $2.4M wire to 'Eurasian Metals LLC', Kyrgyzstan — a known transshipment hub for sanctioned goods",
      "UBO declared as a nominee; beneficial owner trace leads to a jurisdiction under sanctions",
    ],
    ledger: [
      { id: "f1", date: "D+3", desc: "Inbound — share capital", counterparty: "Founder (nominee)", amount: 50000, direction: "in", channel: "Wire" },
      { id: "f2", date: "D+8", desc: "Inbound — 'trade advance'", counterparty: "Baltic Metals OÜ", amount: 1200000, direction: "in", channel: "Wire" },
      { id: "f3", date: "D+15", desc: "Outbound — goods payment", counterparty: "Eurasian Metals LLC, Kyrgyzstan", amount: 2400000, direction: "out", channel: "Wire" },
      { id: "f4", date: "D+18", desc: "Inbound — 'balance payment'", counterparty: "Baltic Metals OÜ", amount: 1350000, direction: "in", channel: "Wire" },
    ],
    steps: [
      {
        title: "Stage 1 — Recognise the front-company pattern",
        guidance:
          "This is sanctions evasion via front company: a newly-formed entity with no operating history receives 'trade advances' and immediately forwards inflated values to a transshipment hub. OFAC and EU have documented this exact pattern for sanctioned-goods rerouting.",
        lookFor:
          "5-week-old company + $1.2M 'advance' + immediate $2.4M out = pass-through, not trade. The inbound is roughly half the outbound — classic margin-padding.",
      },
      {
        title: "Stage 2 — Check the counterparty nexus",
        guidance:
          "Eurasian Metals LLC in Kyrgyzstan — Kyrgyzstan is a documented transshipment point for sanctioned Russian/Belarusian goods. 'Eurasian Metals' name pattern matches known sanctions-evading networks. Check World-Check/Refinitiv and OFAC advisories.",
        lookFor:
          "Destination jurisdiction + entity name pattern + timing = potential sanctions nexus. This is the highest-consequence alert type.",
      },
      {
        title: "Stage 3 — UBO & nominee check",
        guidance:
          "The declared UBO is a nominee — trace the beneficial owner. If the real owner is in a sanctioned jurisdiction or has sanctions ties, this is a sanctions violation, not just suspicious activity. Pull the corporate registry extract for both entities.",
        lookFor:
          "Nominee UBO + opaque ownership = the bank may be processing payments for a sanctioned party through a front.",
      },
      {
        title: "Stage 4 — Freeze consideration",
        guidance:
          "If sanctions nexus is confirmed or even plausibly indicated, funds may need to be blocked under OFAC strict liability. Your escalation must flag this IMMEDIATELY — the 30-day SAR clock is secondary to a potential asset freeze.",
        lookFor:
          "Unlike money-laundering alerts, sanctions alerts can require same-day action. Escalate as URGENT, not routine.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to sanctions compliance IMMEDIATELY with: entity profiles, the wire details, the Kyrgyzstan nexus, and the nominee-UBO finding. Do NOT release the outbound wire pending disposition. SAR decision follows the sanctions review.",
        lookFor:
          "The correct path is sanctions review FIRST (potential freeze), then SAR if suspicious activity is confirmed. Never release pending review on a sanctions-nexus alert.",
      },
    ],
    options: [
      {
        label: "Process the wire — customer passed KYC and sanctions screening",
        kind: "close",
        feedback:
          "Dangerous. Onboarding screening passed because the FRONT isn't listed — the nexus is in the counterparty and beneficial owner. OFAC strict liability means processing a payment to a sanctions-evading network is a violation regardless of the customer's clean file.",
      },
      {
        label: "Escalate to sanctions compliance immediately — hold the wire",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. New entity + nominee UBO + transshipment-hub counterparty + pass-through flow = urgent sanctions escalation. Hold the outbound wire pending disposition — strict liability leaves no margin for 'process and review later'.",
      },
      {
        label: "File a SAR and close — suspicious but not sanctions",
        kind: "sar",
        feedback:
          "Under-triaged. The Kyrgyzstan nexus and nominee UBO make this a SANCTIONS question first. SAR filing without the sanctions review misses the freeze obligation. Escalate to sanctions compliance; SAR follows their finding.",
      },
      {
        label: "Request trade documents and process if satisfactory",
        kind: "info",
        partial: true,
        feedback:
          "Partial — document requests are reasonable but cannot cure a sanctions nexus. Escalate urgently in parallel; do not process pending review.",
      },
    ],
  },
  {
    id: "TM-7004",
    rule: "MUL-090 · Money mule funneling",
    customer: "QuickTransfer Services",
    risk: "High",
    openedDaysAgo: 1,
    summary:
      "Account receives 30+ inbound P2P transfers daily from unrelated individuals, then immediately forwards aggregated amounts to a single crypto exchange account. Classic money-mule funnel.",
    profile: [
      "Money services business (MSB), 8 months tenure — declared: remittances",
      "Inbound: 30–40 P2P transfers daily from unrelated individuals, $200–$2,000 each",
      "Outbound: daily aggregated transfers to a single crypto exchange deposit address",
      "No licensing documentation for crypto transmission on file",
    ],
    ledger: [
      { id: "mu1", date: "Mon", desc: "P2P transfers in ×35 — unrelated senders", counterparty: "35 individuals", amount: 48500, direction: "in", channel: "P2P" },
      { id: "mu2", date: "Mon", desc: "Outbound — crypto deposit", counterparty: "Crypto exchange (unlicensed)", amount: 48000, direction: "out", channel: "Crypto" },
      { id: "mu3", date: "Tue", desc: "P2P transfers in ×38 — unrelated senders", counterparty: "38 individuals", amount: 51200, direction: "in", channel: "P2P" },
      { id: "mu4", date: "Tue", desc: "Outbound — crypto deposit", counterparty: "Crypto exchange (unlicensed)", amount: 50500, direction: "out", channel: "Crypto" },
      { id: "mu5", date: "Wed", desc: "P2P transfers in ×41 — unrelated senders", counterparty: "41 individuals", amount: 55800, direction: "in", channel: "P2P" },
      { id: "mu6", date: "Wed", desc: "Outbound — crypto deposit", counterparty: "Crypto exchange (unlicensed)", amount: 55000, direction: "out", channel: "Crypto" },
    ],
    steps: [
      {
        title: "Stage 1 — Recognise the funnel pattern",
        guidance:
          "Money mules receive funds from many unrelated individuals and forward them, keeping a small fee. This account shows textbook funneling: 30–40 unrelated inbound P2P transfers daily, immediately aggregated and sent to a single crypto destination.",
        lookFor:
          "High-volume small inbound transfers from unrelated people + immediate aggregation + single outbound destination = mule network or unlicensed MSB.",
      },
      {
        title: "Stage 2 — Check the outbound destination",
        guidance:
          "The crypto exchange receiving daily $50k deposits — is it licensed? Does the MSB have crypto transmission licensing? Unlicensed crypto transmission is a FinCEN violation separate from the mule activity. Check FinCEN's MSB registry.",
        lookFor:
          "No crypto licensing on file + daily crypto outflows = regulatory violation AND money-movement concern.",
      },
      {
        title: "Stage 3 — Sender analysis",
        guidance:
          "The 35–41 daily senders are likely victims or recruited mules themselves. Their pattern — sending small amounts to an MSB that forwards to crypto — matches the 'reshipping' or 'money mule' recruitment typology FinCEN has flagged.",
        lookFor:
          "Unrelated senders with no prior relationship + consistent daily volumes = the senders are the mule network's input layer.",
      },
      {
        title: "Stage 4 — Regulatory escalation",
        guidance:
          "This isn't just suspicious activity — it's potentially an unlicensed money transmitter AND a mule network. Escalation must go to BOTH BSA (SAR) and the regulatory team (licensing violation). FinCEN has assessed penalties for unlicensed MSB activity.",
        lookFor:
          "Two parallel violations: unlicensed transmission (regulatory) and mule funneling (SAR). The escalation package must flag both.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to BSA Officer AND regulatory compliance immediately. Recommend account restriction pending review — allowing continued operation means continued victimization. SAR for the mule activity; regulatory referral for unlicensed transmission.",
        lookFor:
          "Unlike single-customer alerts, this is a NETWORK pattern — the SAR should document the funnel structure, not just one transaction.",
      },
    ],
    options: [
      {
        label: "Close — MSB activity is expected for a remittance business",
        kind: "close",
        feedback:
          "Incorrect. A licensed MSB has declared corridors, licensed partners and transaction limits. 35+ unrelated daily senders funneling to unlicensed crypto is not remittance — it's mule activity or unlicensed transmission.",
      },
      {
        label: "Escalate to BSA + regulatory — SAR for mule funneling, licensing violation",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. Dual escalation: SAR for the money-mule funnel AND regulatory referral for unlicensed crypto transmission. Recommend account restriction — every day of operation means more victim deposits.",
      },
      {
        label: "File SAR only — licensing is a separate issue",
        kind: "sar",
        feedback:
          "Under-scoped. The unlicensed transmission is a FinCEN violation requiring regulatory action, not just a SAR. Escalate to both teams — the SAR documents the mule activity, the regulatory referral addresses the licensing gap.",
      },
      {
        label: "Request MSB licensing documentation and close if provided",
        kind: "info",
        partial: true,
        feedback:
          "Partial — licensing docs are needed but won't explain the mule funneling pattern. Escalate the activity; request docs in parallel.",
      },
    ],
  },
  {
    id: "TM-7005",
    rule: "ELD-044 · Elder financial exploitation",
    customer: "M. T. — Age 78",
    risk: "High",
    openedDaysAgo: 1,
    summary:
      "Account holder aged 78 shows sudden spike in outbound wires to a 'grandchild in distress' and a new 'caregiver' added as authorized user. Classic elder exploitation pattern.",
    profile: [
      "Account holder: 78 years old, retired teacher — no prior wire activity",
      "Sudden wires: $15k, $25k, $40k over 5 days to 'Granddaughter Sarah' — a new payee",
      "New authorized user added 2 weeks ago: 'caregiver' with no prior relationship",
      "Customer appears confused on phone — could not explain the wires when contacted",
    ],
    ledger: [
      { id: "el1", date: "D-14", desc: "New authorized user added", counterparty: "J. Caregiver", amount: 0, direction: "out", channel: "Internal" },
      { id: "el2", date: "D-5", desc: "Outbound wire — new payee", counterparty: "Sarah M. (granddaughter)", amount: 15000, direction: "out", channel: "Wire" },
      { id: "el3", date: "D-3", desc: "Outbound wire — same payee", counterparty: "Sarah M. (granddaughter)", amount: 25000, direction: "out", channel: "Wire" },
      { id: "el4", date: "D-1", desc: "Outbound wire — same payee", counterparty: "Sarah M. (granddaughter)", amount: 40000, direction: "out", channel: "Wire" },
      { id: "el5", date: "D-1", desc: "Outbound wire — new payee", counterparty: "Legal fees — 'attorney'", amount: 12000, direction: "out", channel: "Wire" },
    ],
    steps: [
      {
        title: "Stage 1 — Recognise the exploitation pattern",
        guidance:
          "Elder financial exploitation is a SAR-reportable crime (18 U.S.C. § 4 exploitation of elderly). The pattern: isolated senior + new 'trusted' person + sudden large wires + confusion about the transactions. FinCEN has issued specific advisories on this.",
        lookFor:
          "78-year-old with no wire history suddenly sending $80k to a 'granddaughter' + a new caregiver with account access = textbook exploitation setup.",
      },
      {
        title: "Stage 2 — Verify the story",
        guidance:
          "Call the customer directly (not through the caregiver). The 'granddaughter in distress' story is the most common exploitation script — verify the relationship, the emergency, and whether the customer can articulate why money is being sent.",
        lookFor:
          "Customer could not explain the wires — that's the key finding. Exploited seniors often can't articulate the story they're being told.",
      },
      {
        title: "Stage 3 — Check the new payees",
        guidance:
          "'Sarah M.' and the 'attorney' — are these real people? Check if the phone number, email or address matches any known exploitation networks. The 'granddaughter' may not exist or may be a scammer using a stolen identity.",
        lookFor:
          "New payees + new authorized user + wires to 'legal fees' = coordinated extraction, not family emergency.",
      },
      {
        title: "Stage 4 — Time-sensitive intervention",
        guidance:
          "Unlike money-laundering alerts, elder exploitation is TIME-CRITICAL — funds sent are often gone within hours. Escalate IMMEDIATELY for a hold on pending wires and adult protective services referral. The SAR clock matters but the customer's money matters more.",
        lookFor:
          "This is the rare alert where speed > completeness — escalate now, document as you go.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to BSA Officer IMMEDIATELY with: the wire details, the new authorized user, the customer's confusion, and a recommendation to hold pending transfers. SAR for exploitation; APS referral for victim protection.",
        lookFor:
          "The SAR narrative centers on the VICTIM (the account holder), not a suspect customer — elder exploitation SARs are filed on the exploited senior's account.",
      },
    ],
    options: [
      {
        label: "Close — customer authorized the wires and it's their money",
        kind: "close",
        feedback:
          "Incorrect. Capacity matters — a confused 78-year-old who can't explain $80k in wires to a new 'granddaughter' isn't exercising free will. The new caregiver's presence suggests undue influence.",
      },
      {
        label: "Escalate immediately — suspected elder exploitation, hold pending wires",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. Time-critical escalation: hold pending wires, SAR for exploitation, APS referral. Document the customer's confusion and the new caregiver's timing — that's the evidence.",
      },
      {
        label: "Call the 'granddaughter' to verify before acting",
        kind: "info",
        partial: true,
        feedback:
          "Partial — verification is good but calling the alleged exploiters' 'family member' (who may be the scammer) is not verification. Call the CUSTOMER directly and escalate in parallel.",
      },
      {
        label: "Remove the caregiver's access and close",
        kind: "escalate",
        partial: true,
        feedback:
          "Partial — removing access is prudent but doesn't recover sent funds or file the required SAR. Escalate for exploitation review; access changes are part of the protective response.",
      },
    ],
  },
  {
    id: "TM-7006",
    rule: "RAN-033 · Ransomware payment — sanctions nexus",
    customer: "Midwest Manufacturing Inc.",
    risk: "High",
    openedDaysAgo: 0,
    summary:
      "Customer requests urgent wire to a cryptocurrency wallet demanding ransomware payment. Wallet address matches a known sanctioned ransomware group (LockBit/Lazarus pattern).",
    profile: [
      "Manufacturing company, 12 years tenure — victim of ransomware attack",
      "Attack encrypted systems 48 hours ago; deadline for payment is 72 hours",
      "Demand: $450,000 in Bitcoin to a wallet address matching OFAC SDN-listed ransomware infrastructure",
      "Cyber insurance policy covers ransom up to $500k — insurer pushing for payment",
    ],
    ledger: [
      { id: "r1", date: "D-2", desc: "Inbound — operating revenue", counterparty: "Customers (normal)", amount: 280000, direction: "in", channel: "ACH" },
      { id: "r2", date: "D-2", desc: "Outbound — requested ransom", counterparty: "BTC wallet (SDN-listed)", amount: 450000, direction: "out", channel: "Crypto" },
      { id: "r3", date: "D-2", desc: "Outbound — IT forensics", counterparty: "Incident response firm", amount: 85000, direction: "out", channel: "Wire" },
    ],
    steps: [
      {
        title: "Stage 1 — Recognise the sanctions nexus",
        guidance:
          "This isn't just a ransom payment — the wallet address matches OFAC SDN-listed ransomware infrastructure (LockBit, Lazarus Group, etc.). OFAC has issued explicit advisories: paying ransomware to sanctioned actors is a sanctions violation, even for victims.",
        lookFor:
          "SDN match on the wallet = strict liability exposure. The bank cannot process this payment regardless of the victim's situation.",
      },
      {
        title: "Stage 2 — OFAC advisory check",
        guidance:
          "OFAC Advisory on ransomware (October 2020, updated 2021) explicitly states: companies may face sanctions liability for ransomware payments to sanctioned entities, AND ransomware negotiators/payors may facilitate sanctions violations. Check the specific advisory for your jurisdiction.",
        lookFor:
          "The advisory recommends: report to law enforcement (FBI/CISA), do NOT pay if sanctions nexus exists, and consider OFAC licensing for payments to sanctioned parties.",
      },
      {
        title: "Stage 3 — Alternative paths",
        guidance:
          "The customer needs options: (1) OFAC specific license application for the payment, (2) incident response without payment, (3) restore from backups, (4) law enforcement involvement. Your job is to present the compliant paths, not just process the wire.",
        lookFor:
          "OFAC licensing exists for ransom payments to sanctioned actors — but it's a formal process taking weeks, not a same-day wire.",
      },
      {
        title: "Stage 4 — SAR obligation",
        guidance:
          "Even if the payment doesn't proceed, the ATTEMPT to pay a sanctioned ransomware group is itself suspicious activity. SAR may be required for the attempted transaction. Additionally, the ransomware attack itself may have been a sanctions-related incident.",
        lookFor:
          "The SAR documents the attempted payment and the sanctions nexus — not the payment itself (which didn't happen).",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to sanctions compliance IMMEDIATELY — do NOT process the wire. SAR for the attempted payment. Advise customer on OFAC licensing path and law enforcement reporting. This is a 'do not process' alert, not a 'process carefully' alert.",
        lookFor:
          "The correct disposition is BLOCK + ESCALATE + SAR — the rare case where the answer is 'you cannot do this transaction'.",
      },
    ],
    options: [
      {
        label: "Process the wire — customer is a victim and payment is insured",
        kind: "close",
        feedback:
          "Illegal. OFAC strict liability applies to ransomware payments to sanctioned actors — victim status doesn't cure the violation. Insurance coverage doesn't override sanctions law.",
      },
      {
        label: "Block the wire, escalate to sanctions compliance, file SAR",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. SDN-listed wallet = cannot process. Escalate for OFAC licensing guidance, SAR for the attempt, and advise law enforcement reporting. The customer's recovery path is OFAC license or restore-from-backup, not payment.",
      },
      {
        label: "Process half the amount — below reporting threshold",
        kind: "close",
        feedback:
          "Worse than processing full — structuring a sanctions payment to evade thresholds is an additional violation. The SDN match applies regardless of amount.",
      },
      {
        label: "Advise customer to pay via a different exchange",
        kind: "escalate",
        feedback:
          "Facilitating sanctions evasion — routing around the SDN match through another exchange is itself a violation. The correct path is OFAC licensing or non-payment.",
      },
    ],
  },
  {
    id: "TM-8001",
    rule: "NCA-INT-07 · POCA suspicion report",
    customer: "Thameside Property Partners LLP",
    risk: "High",
    jurisdiction: "UK · POCA 2002 / NCA",
    openedDaysAgo: 3,
    summary:
      "UK law firm client account shows £480k in client-money movements inconsistent with the firm's conveyancing practice — third-party funds in, rapid onward transfers to a Baltic jurisdiction, then back as 'loan repayments'.",
    profile: [
      "SRA-regulated law firm — client account rules prohibit holding client funds beyond transaction scope",
      "Matter files show only 2 active conveyancing matters; account activity is ~40x typical for the firm",
      "New 'investor' client onboarded 6 weeks ago — introduced by a corporate introducer, UBO not identified",
      "Funds route: client deposits → onward to Riga/London nominee company → return as 'loan repayments'",
    ],
    ledger: [
      { id: "uk1", date: "Wk 1", desc: "Client funds received — 'completion monies'", counterparty: "R. Okafor (investor client)", amount: 120000, direction: "in", channel: "CHAPS" },
      { id: "uk2", date: "Wk 1", desc: "Onward transfer — same day", counterparty: "Baltic Nominees SIA", amount: 118000, direction: "out", channel: "CHAPS" },
      { id: "uk3", date: "Wk 2", desc: "Client funds received — second tranche", counterparty: "R. Okafor", amount: 180000, direction: "in", channel: "CHAPS" },
      { id: "uk4", date: "Wk 2", desc: "Return receipt — 'loan repayment'", counterparty: "Baltic Nominees SIA", amount: 175000, direction: "in", channel: "CHAPS" },
      { id: "uk5", date: "Wk 3", desc: "Onward transfer — third-party account", counterparty: "Harlow Developments Ltd", amount: 160000, direction: "out", channel: "Faster Payments" },
    ],
    steps: [
      {
        title: "Stage 1 — The UK regime is different",
        guidance:
          "UK firms don't file 'SARs' to FinCEN — they file Suspicious Activity Reports to the National Crime Agency under POCA 2002. Critically, the UK has a 'tipping-off' offence: telling the customer you've reported them is a crime. Also note the 31-day moratorium regime for transactions that may be criminal property.",
        lookFor:
          "This is a law firm — SRA rules + POCA + NCA reporting, not BSA/FinCEN. The regime change matters: different form, different deadline culture, tipping-off prohibition.",
      },
      {
        title: "Stage 2 — Client money vs firm money",
        guidance:
          "The account is a client account — the firm holds money on behalf of clients. £480k moving through with no matching conveyancing matters is a breach of SRA Accounts Rules AND a money-laundering indicator. Check whether the 'investor client' ever had a matter file.",
        lookFor:
          "40x normal activity + 2 matter files + 'completion monies' that complete nothing = client account used as a laundering conduit.",
      },
      {
        title: "Stage 3 — Trace the round-trip",
        guidance:
          "Money in → Baltic nominee → 'loan repayment' back → out to a third UK company. The round-trip launders the origin: once funds return labelled 'loan repayments', they look like legitimate firm income. Harlow Developments needs a Companies House check.",
        lookFor:
          "Layering via round-trip + nominee company in a high-risk jurisdiction + final hop to an unrelated UK entity = classic TBML-adjacent layering.",
      },
      {
        title: "Stage 4 — The tipping-off trap",
        guidance:
          "In the UK you cannot tell the customer you're suspicious — that's the tipping-off offence under POCA s.333A. Any customer contact must be routine and non-committal. Unlike the US, there's no 'request information' disposition that warns the client.",
        lookFor:
          "'Call the customer to ask about the payments' is the WRONG move here — it risks tipping-off. Internal escalation only.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to the MLRO for an NCA SAR. Consider the 31-day moratorium request if pending transactions should be held. SAR must be filed within the knowledge/suspicion timeframe — UK has no fixed 30-day clock but 'promptly' is the standard and delays are scrutinised.",
        lookFor:
          "NCA SAR (not FinCEN), MLRO sign-off, moratorium consideration, SRA notification if accounts rules breached.",
      },
    ],
    options: [
      {
        label: "Close — law firms can hold client funds legitimately",
        kind: "close",
        feedback:
          "Incorrect. Client money is protected — but £480k with 2 matter files and a round-trip through a Baltic nominee isn't client money, it's laundering. Volume-to-matter mismatch is the tell.",
      },
      {
        label: "Escalate to MLRO — file NCA SAR, consider moratorium, no customer contact",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. NCA SAR via the MLRO, moratorium consideration on pending items, zero customer contact to avoid tipping-off. The regime change (UK vs US) is what this alert tests.",
      },
      {
        label: "Call the client to ask about the payments before deciding",
        kind: "info",
        feedback:
          "Wrong — this is tipping-off territory. Asking 'why are you sending money to Riga?' tells the customer they're suspected, which is a POCA offence. Internal escalation only until the SAR is filed.",
      },
      {
        label: "Freeze the account immediately and notify the customer",
        kind: "escalate",
        partial: true,
        feedback:
          "Partial — freezing may be right under the moratorium regime, but notifying the customer risks tipping-off. Escalate to MLRO; let compliance decide on holds and any customer communication.",
      },
    ],
  },
  {
    id: "TM-8002",
    rule: "GOAML-STR-12 · VASP suspicious activity",
    customer: "Credito Unionario Nord",
    risk: "High",
    jurisdiction: "EU · 6AMLD / goAML",
    openedDaysAgo: 2,
    summary:
      "Credit union's new crypto on-ramp partner shows deposits spiking 12x, instant conversions to privacy coins, and withdrawals to wallets in a jurisdiction under EU restrictive measures — pattern consistent with sanctions evasion via nested service.",
    profile: [
      "EU credit union — 6th AMLD applies; VASP partners must be CASP-registered or equivalent",
      "New crypto on-ramp partner onboarded 8 weeks ago — claimed 'technology provider', no CASP licence verified",
      "Member transactions via partner: small fiat in → instant crypto → privacy-coin conversion → unhosted withdrawal",
      "Counterparty exchange cluster shows exposure to addresses on EU consolidated sanctions list",
    ],
    ledger: [
      { id: "eu1", date: "D-30", desc: "Member fiat deposits — crypto purchase", counterparty: "Various members", amount: 45000, direction: "in", channel: "SEPA" },
      { id: "eu2", date: "D-21", desc: "Crypto purchase via partner — instant XMR conversion", counterparty: "On-ramp partner", amount: 38000, direction: "out", channel: "VASP" },
      { id: "eu3", date: "D-14", desc: "Partner settlement — aggregated member funds", counterparty: "On-ramp partner", amount: 61000, direction: "out", channel: "VASP" },
      { id: "eu4", date: "D-7", desc: "Partner settlement — same pattern", counterparty: "On-ramp partner", amount: 72000, direction: "out", channel: "VASP" },
      { id: "eu5", date: "D-2", desc: "Partner flagged — EU sanctions list exposure", counterparty: "On-ramp partner", amount: 0, direction: "in", channel: "Internal alert" },
    ],
    steps: [
      {
        title: "Stage 1 — EU regime: goAML, not SAR",
        guidance:
          "EU institutions file STRs (Suspicious Transaction Reports) via goAML to the national FIU — not FinCEN SARs. 6th AMLD expanded the predicate offences and harmonised some definitions, but reporting goes to the member state's FIU (e.g., FIU Germany, TRACFIN in France, UIF in Italy).",
        lookFor:
          "goAML STR to national FIU — different form, different taxonomy, sometimes different deadlines than the US 30-day SAR clock.",
      },
      {
        title: "Stage 2 — VASP partner due diligence",
        guidance:
          "Under 6AMLD + MiCA, crypto service providers need authorisation. This 'technology provider' has no verified CASP licence — meaning the credit union may be onboarding an unregistered VASP, which is itself a compliance breach. Check the partner's registration status.",
        lookFor:
          "Unregistered VASP partner + instant privacy-coin conversion + sanctions-list exposure = the partner should never have been onboarded.",
      },
      {
        title: "Stage 3 — The nested-service pattern",
        guidance:
          "Member funds pool at the partner, convert to crypto, then privacy coins, then unhosted wallets — the partner is a nested service hiding the real flows. The credit union sees 'member purchases crypto'; the actual destination is invisible.",
        lookFor:
          "Fiat in → crypto → privacy coin → unhosted wallet in a restrictive-measures jurisdiction = layered sanctions evasion through a nested on-ramp.",
      },
      {
        title: "Stage 4 — Member-level vs partner-level reporting",
        guidance:
          "Two reporting questions: (a) the STR on the partner relationship itself (institutional ML/TF risk), and (b) whether individual member transactions need separate STRs. EU practice often files one STR covering the relationship plus affected members.",
        lookFor:
          "STR covers the partner relationship AND the member flows — don't file 400 individual STRs for what is one systemic issue.",
      },
      {
        title: "Stage 5 — Disposition",
        guidance:
          "Escalate to MLRO: file goAML STR to the national FIU covering the partner relationship, suspend the partner pending CASP verification, and consider whether member-level EDD is needed for anyone who used the crypto service.",
        lookFor:
          "goAML STR + partner suspension + CASP verification request. The credit union's exposure is the partner it onboarded, not just the transactions.",
      },
    ],
    options: [
      {
        label: "Close — members chose to buy crypto, that's their risk",
        kind: "close",
        feedback:
          "Incorrect. The credit union onboarded an unregistered VASP partner — the institutional exposure is yours, not the members'. Privacy-coin conversion + sanctions-list exposure makes this a reportable relationship, not member choice.",
      },
      {
        label: "Escalate — file goAML STR on the partner, suspend onboarding pending CASP check",
        kind: "sar",
        correct: true,
        feedback:
          "Correct. goAML STR to the national FIU covering the partner relationship + member flows, suspend the partner, verify CASP registration. That's the EU-regime answer.",
      },
      {
        label: "Ask members why they bought privacy coins before reporting",
        kind: "info",
        feedback:
          "Partial at best — member intent matters for EDD but doesn't discharge the institutional STR obligation on the unregistered partner. File the STR; member outreach can follow.",
      },
      {
        label: "Report only the individual suspicious member transactions",
        kind: "escalate",
        partial: true,
        feedback:
          "Partial — member-level STRs may be needed but the systemic issue is the partner relationship. One STR covering the partner + affected members is the correct structure; don't fragment it.",
      },
    ],
  },
];

// Key findings each alert's investigation should surface — used to score
// the analyst's written notes and SAR draft for coverage.
export const ALERT_FINDINGS: Record<string, string[]> = {
  "TM-1042": ["structuring", "10,000", "third-party", "same-day", "wire", "shell", "unexplained"],
  "TM-2077": ["velocity", "layering", "offshore", "corridor", "sanctioned", "fan-out", "dormant"],
  "TM-3310": ["sanctions", "sdn", "fuzzy", "match", "hold", "strict liability", "dubai"],
  "TM-4471": ["pep", "edd", "volume", "cash", "structuring", "source of wealth", "real estate"],
  "TM-5590": ["over-invoicing", "tbml", "intermediary", "benchmark", "trade"],
  "TM-6010": ["income", "unexplained", "payer", "atm", "gambling", "smurfing", "sar", "ctr"],
  "TM-6011": ["structuring", "ctr", "layering", "third part", "atm", "funnel", "sar"],
  "TM-7001": ["under-invoicing", "market", "sister", "related", "free zone", "customs"],
  "TM-7002": ["multiple invoicing", "consulting fee", "customs", "skim", "dubai"],
  "TM-7003": ["sanctions", "front company", "nominee", "kyrgyzstan", "freeze", "ubo", "transshipment"],
  "TM-7004": ["money mule", "unlicensed", "crypto", "funnel", "msb", "fincen"],
  "TM-7005": ["elder", "exploit", "caregiver", "grandchild", "wire", "protective", "aps"],
  "TM-7006": ["ransomware", "sdn", "sanctions", "ofac", "wallet", "cannot process", "license"],
  "TM-8001": ["nca", "poca", "uk", "mlro", "tipping-off", "moratorium", "client account", "sra"],
  "TM-8002": ["goaml", "eu", "fiu", "casp", "vasp", "nested", "privacy coin", "restrictive measures"],
};

export const SAR_CLOCK_DAYS = 30; // FinCEN: file within 30 days of initial detection

/* ------------------------------------------------------------------ */
/* Multi-alert correlation — senior-analyst exercise: which alerts in  */
/* the queue are the same underlying scheme?                           */
/* ------------------------------------------------------------------ */

export interface CorrelationCase {
  id: string;
  title: string;
  brief: string;
  /** alert ids shown as suspects (must exist in TM_ALERTS) */
  suspects: string[];
  /** alert ids that are actually the same scheme */
  linked: string[];
  evidence: string[];
}

export const CORRELATION_CASES: CorrelationCase[] = [
  {
    id: "cc-01",
    title: "Case file — 'the corridor'",
    brief:
      "Three alerts fired this week on unrelated customers. One analyst suspects they're the same funnel scheme hitting different fronts — placement at one end, offshore consolidation in the middle, front-company integration at the other. Which alerts belong together?",
    suspects: ["TM-1042", "TM-2077", "TM-7003", "TM-4471", "TM-7005"],
    linked: ["TM-1042", "TM-2077", "TM-7003"],
    evidence: [
      "TM-1042's sub-$10k cash structuring is the placement leg — small deposits structured to dodge CTR reporting.",
      "TM-2077's dormant-account velocity spike is the consolidation leg — funds pooled and pushed offshore fast.",
      "TM-7003's brand-new Swedish entity with a nominee UBO receiving corridor wires is the integration leg — the shell that makes the money look legitimate.",
      "TM-4471 is a PEP unexplained-wealth case and TM-7005 is elder exploitation — different predicates entirely. Including them is the classic correlation mistake: same queue ≠ same scheme.",
    ],
  },
  {
    id: "cc-02",
    title: "Case file — 'the invoice ring'",
    brief:
      "Trade-finance monitoring flagged three customers in the same quarter. Compliance wonders whether these are independent TBML cases or one ring using the same trade corridor and intermediary. Connect them — or prove they're separate.",
    suspects: ["TM-5590", "TM-7001", "TM-7002", "TM-3310", "TM-7006"],
    linked: ["TM-5590", "TM-7001", "TM-7002"],
    evidence: [
      "All three TBML alerts reference the same Dubai free-zone trade intermediary and the same 'price adjustment' wire pattern — under-invoicing on exports, over-invoicing on imports, split invoicing across documents.",
      "The corridor (US/EU ↔ Gulf free zone) and the intermediary entity recur across all three files — that's the ring signature, not coincidence.",
      "TM-3310 is a sanctions fuzzy-match and TM-7006 is a ransomware-payment alert — unrelated typologies that happen to be in the same queue.",
    ],
  },
  {
    id: "cc-03",
    title: "Case file — 'the recruiter'",
    brief:
      "Two alerts this month involve vulnerable customers and new authorized users. A veteran analyst thinks one case recruited the other — exploitation feeding a mule network. Is there a link?",
    suspects: ["TM-7005", "TM-7004", "TM-6011", "TM-1042", "TM-3310"],
    linked: ["TM-7005", "TM-7004"],
    evidence: [
      "TM-7005's 'caregiver' authorized user matches the recruitment profile in TM-7004's mule network — new trusted person, unexplained incoming transfers, immediate crypto off-ramp.",
      "The elder exploitation case may be the *recruitment front*: the 'granddaughter in distress' script is a documented mule-recruitment lure. If the caregiver is moving funds for the network, both alerts are one scheme.",
      "TM-6011 is cash-intensive layering and TM-1042 is classic structuring — typology-adjacent but no shared actor or corridor with the recruitment pair.",
    ],
  },
];
