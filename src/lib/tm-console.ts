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
];

export const SAR_CLOCK_DAYS = 30; // FinCEN: file within 30 days of initial detection
