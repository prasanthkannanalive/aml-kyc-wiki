// Animated practice sessions — the AML/KYC analogue of protocolexplorer's
// protocol lessons. Each session is a scripted transaction lifecycle:
// nodes are the actors/systems the "packet" (the transaction/event) travels
// between, steps are the events, and each step carries inspector fields
// plus a short tutorial caption — the same shape as their packet inspector.

export interface SessionNode {
  id: string;
  label: string;
  sub?: string;
}

export interface SessionStep {
  /** index into nodes — where the event happens */
  node: number;
  /** short event-list label, e.g. "03 · Screening" */
  event: string;
  title: string;
  caption: string;
  /** inspector fields shown when this step is selected */
  fields: { k: string; v: string }[];
  /** raw payload line — the "hex dump" analogue */
  payload: string;
}

export interface SessionQuizQ {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface LifecycleSession {
  slug: string;
  title: string;
  stage: string;
  tagline: string;
  minutes: number;
  nodes: SessionNode[];
  steps: SessionStep[];
  quiz: SessionQuizQ[];
  /** step indices used in the exam's "rebuild the sequence" exercise */
  order: number[];
}

export const LIFECYCLE_SESSIONS: LifecycleSession[] = [
  {
    slug: "wire-lifecycle",
    title: "A $48,000 Wire, End to End",
    stage: "monitoring",
    tagline: "Follow one payment from the customer's phone to the FIU — every control it passes through.",
    minutes: 8,
    nodes: [
      { id: "customer", label: "Customer", sub: "online banking" },
      { id: "bankapp", label: "Bank app", sub: "auth + session" },
      { id: "cdd", label: "CDD engine", sub: "risk profile" },
      { id: "screen", label: "Screening", sub: "sanctions + PEP" },
      { id: "hub", label: "Payment hub", sub: "validation" },
      { id: "swift", label: "SWIFT / corr.", sub: "MT103 out" },
      { id: "tm", label: "TM engine", sub: "rules + scoring" },
      { id: "queue", label: "Alert queue", sub: "analyst worklist" },
      { id: "analyst", label: "Analyst", sub: "investigation" },
      { id: "fiu", label: "FIU / SAR", sub: "regulatory filing" },
    ],
    steps: [
      {
        node: 0,
        event: "01 · Initiation",
        title: "Customer initiates the wire",
        caption:
          "A business customer submits a $48,000 international wire to 'Al-Rashid Trading LLC' through online banking. Nothing here is suspicious yet — wires are ordinary banking. The lifecycle begins the moment the instruction is signed.",
        fields: [
          { k: "time", v: "T+00:00" },
          { k: "actor", v: "Customer (business acct)" },
          { k: "system", v: "Online banking" },
          { k: "event", v: "payment.initiated" },
          { k: "amount", v: "USD 48,000.00" },
          { k: "beneficiary", v: "Al-Rashid Trading LLC" },
          { k: "status", v: "authenticated" },
        ],
        payload: '{"msg":"pain.001","amt":"48000.00","ccy":"USD","debtor":"CUST-88213","creditor":"ALRASHID-TRD"}',
      },
      {
        node: 1,
        event: "02 · Authentication",
        title: "Bank app verifies the session",
        caption:
          "Before any compliance logic runs, the bank authenticates the instruction: MFA step-up was required for a new beneficiary, device fingerprint matched, and the session carries step-up authentication. This is the perimeter — nothing downstream happens if this fails.",
        fields: [
          { k: "time", v: "T+00:01" },
          { k: "actor", v: "Bank auth service" },
          { k: "system", v: "Session / MFA" },
          { k: "event", v: "auth.stepup.completed" },
          { k: "mfa", v: "push + biometric" },
          { k: "device", v: "trusted fingerprint" },
          { k: "status", v: "pass" },
        ],
        payload: '{"evt":"auth.stepup","result":"PASS","method":"FIDO2","ip":"203.0.113.44"}',
      },
      {
        node: 2,
        event: "03 · CDD lookup",
        title: "CDD engine returns the risk profile",
        caption:
          "The customer profile is pulled: business account 3 years old, declared revenue consistent with activity, risk rating Medium. One field matters later — the beneficiary is a first-time counterparty in a jurisdiction under enhanced monitoring.",
        fields: [
          { k: "time", v: "T+00:02" },
          { k: "actor", v: "CDD engine" },
          { k: "system", v: "Customer risk store" },
          { k: "event", v: "cdd.profile.loaded" },
          { k: "risk_rating", v: "Medium (score 62)" },
          { k: "account_age", v: "3.1 years" },
          { k: "counterparty", v: "first-time" },
          { k: "status", v: "ok" },
        ],
        payload: '{"cust":"CUST-88213","risk":"MEDIUM","score":62,"pep":false,"first_txn_cp":true}',
      },
      {
        node: 3,
        event: "04 · Screening",
        title: "Sanctions & PEP screening runs",
        caption:
          "The beneficiary name and country are screened against sanctions lists, PEP data and adverse media. 'Al-Rashid Trading LLC' produces a fuzzy match on a listed entity 'Al-Rasheed Trading' — different spelling, different jurisdiction. The analyst-facing question is whether it's a true match.",
        fields: [
          { k: "time", v: "T+00:03" },
          { k: "actor", v: "Screening engine" },
          { k: "system", v: "List screening" },
          { k: "event", v: "screen.hit.fuzzy" },
          { k: "match", v: "Al-Rasheed Trading (SDN)" },
          { k: "score", v: "0.71 — below auto-block" },
          { k: "lists", v: "SDN · UN · EU · PEP" },
          { k: "status", v: "review" },
        ],
        payload: '{"screen":"beneficiary","hit":"AL-RASHEED-TRD-SDN","score":0.71,"auto_block":false}',
      },
      {
        node: 4,
        event: "05 · Validation",
        title: "Payment hub runs payment checks",
        caption:
          "The payment hub validates the instruction: CTR threshold check — $48,000 is above $10,000, so a Currency Transaction Report obligation is created. Sanctions disposition is pending analyst review, so the wire is held for screening clearance.",
        fields: [
          { k: "time", v: "T+00:04" },
          { k: "actor", v: "Payment hub" },
          { k: "system", v: "Payment validation" },
          { k: "event", v: "payment.validated" },
          { k: "ctr_required", v: "true (> $10k)" },
          { k: "screening_hold", v: "pending analyst" },
          { k: "fx", v: "USD → local ccy quoted" },
          { k: "status", v: "held" },
        ],
        payload: '{"ctr":true,"hold":"SCREENING_REVIEW","rail":"SWIFT_MT103","urgency":"NORMAL"}',
      },
      {
        node: 5,
        event: "06 · Release to rail",
        title: "Analyst clears screening — wire released",
        caption:
          "The analyst resolves the fuzzy match: different spelling, different jurisdiction, no corroborating identifiers — a false positive, documented. The wire is released and the CTR is filed. Note what did NOT happen: no SAR yet — a false-positive screening hit alone isn't suspicious activity.",
        fields: [
          { k: "time", v: "T+00:41" },
          { k: "actor", v: "Analyst (screening queue)" },
          { k: "system", v: "Case management" },
          { k: "event", v: "screen.cleared.false_positive" },
          { k: "disposition", v: "false positive — documented" },
          { k: "analyst", v: "J. Okafor" },
          { k: "status", v: "released" },
        ],
        payload: '{"disp":"FALSE_POSITIVE","basis":"name+jurisdiction differ","released":true,"ctr_filed":true}',
      },
      {
        node: 6,
        event: "07 · MT103 on the wire",
        title: "SWIFT MT103 carries the payment",
        caption:
          "The payment message is constructed and sent over SWIFT to the correspondent bank. Field 50K shows the ordering customer, 59 shows Al-Rashid Trading as beneficiary. From here the money moves at the speed of the rail — which is why monitoring must be near-real-time.",
        fields: [
          { k: "time", v: "T+00:42" },
          { k: "actor", v: "SWIFT network" },
          { k: "system", v: "MT103 message" },
          { k: "event", v: "payment.dispatched" },
          { k: "msg_type", v: "MT103" },
          { k: "amount", v: "USD 48,000.00" },
          { k: "charges", v: "SHA" },
          { k: "status", v: "sent" },
        ],
        payload: ":50K:/CUST-88213\n:59:/ALRASHID-TRD-LTD\n:32A:251213USD48000,00",
      },
      {
        node: 7,
        event: "08 · TM scoring",
        title: "Monitoring rules score the payment",
        caption:
          "The transaction-monitoring engine evaluates the wire against the rule set: amount above the wire-review threshold, first-time beneficiary, enhanced-monitoring jurisdiction, customer risk Medium. Individually each factor is weak — combined, the score crosses the alert threshold.",
        fields: [
          { k: "time", v: "T+00:43" },
          { k: "actor", v: "TM engine" },
          { k: "system", v: "Rule scoring" },
          { k: "event", v: "tm.alert.generated" },
          { k: "rules_fired", v: "WIRE-HIGH-001 · NEWCP-002 · JURIS-EM-005" },
          { k: "score", v: "78 / 100 — above threshold 60" },
          { k: "alert_id", v: "AL-1042" },
          { k: "status", v: "alert" },
        ],
        payload: '{"alert":"AL-1042","score":78,"rules":["WIRE-HIGH-001","NEWCP-002","JURIS-EM-005"],"queue":"AML-TRIAGE"}',
      },
      {
        node: 8,
        event: "09 · Alert in queue",
        title: "Alert lands on the analyst worklist",
        caption:
          "AL-1042 appears in the triage queue with the full payment context attached: customer profile, screening disposition, rule hits and the wire details. The analyst's job now is to decide whether this is a false positive or worth escalating — not to prove laundering.",
        fields: [
          { k: "time", v: "T+02:10" },
          { k: "actor", v: "Analyst queue" },
          { k: "system", v: "Alert management" },
          { k: "event", v: "alert.assigned" },
          { k: "alert_id", v: "AL-1042" },
          { k: "priority", v: "medium-high" },
          { k: "sla", v: "24h" },
          { k: "status", v: "open" },
        ],
        payload: '{"alert":"AL-1042","assigned":"analyst-queue-2","sla_h":24,"context":"attached"}',
      },
      {
        node: 9,
        event: "10 · Investigation",
        title: "Analyst pulls the file apart",
        caption:
          "The analyst reviews 90 days of activity: three similar wires to first-time beneficiaries in the same corridor, all just under the customer's usual size, all to entities sharing a registered-agent address. The pattern is the finding — individual payments looked ordinary; the sequence doesn't.",
        fields: [
          { k: "time", v: "T+1d 06:00" },
          { k: "actor", v: "Analyst" },
          { k: "system", v: "Investigation workspace" },
          { k: "event", v: "investigation.findings" },
          { k: "pattern", v: "3 wires · same corridor · shared reg-agent" },
          { k: "osint", v: "beneficiary cluster linked to TBML advisory" },
          { k: "recommendation", v: "escalate → SAR" },
          { k: "status", v: "escalated" },
        ],
        payload: '{"finding":"cluster-pattern","links":3,"osint":"TBML-advisory","rec":"SAR"}',
      },
      {
        node: 9,
        event: "11 · SAR filed",
        title: "SAR filed within the deadline",
        caption:
          "The SAR narrative documents who, what, when, where and why: the wire amounts and dates, the beneficiary cluster, the shared registered-agent address, the OSINT link, and what couldn't be established. Filed within 30 days of detection — the clock started when the alert fired, not when the investigation ended.",
        fields: [
          { k: "time", v: "T+6d" },
          { k: "actor", v: "MLRO / filing system" },
          { k: "system", v: "SAR portal (FinCEN)" },
          { k: "event", v: "sar.filed" },
          { k: "sar_id", v: "SAR-2025-XXXX" },
          { k: "deadline", v: "day 30 of 30 — met" },
          { k: "narrative", v: "complete · factual · relevant" },
          { k: "status", v: "filed" },
        ],
        payload: '{"sar":"filed","days_to_file":6,"deadline_ok":true,"confidential":true}',
      },
    ],
    quiz: [
      {
        q: "At which step does the transaction first become 'suspicious activity' in the regulatory sense?",
        options: [
          "Step 04 — the fuzzy sanctions hit",
          "Step 08 — the TM alert fires",
          "Step 10 — the analyst finds the cluster pattern",
          "Step 11 — the SAR is filed",
        ],
        answer: 2,
        explain:
          "Suspicion is an analyst judgement, not a system output. The alert (step 08) is a work item; the cluster pattern found in step 10 is what meets the 'knowing or suspecting' threshold that makes filing required.",
      },
      {
        q: "Why was the wire held at step 05 instead of released immediately?",
        options: [
          "Because $48,000 exceeds the CTR threshold",
          "Because the sanctions screening result was still pending analyst review",
          "Because the beneficiary is in a FATF grey-list jurisdiction",
          "Because the customer is PEP-rated",
        ],
        answer: 1,
        explain:
          "The CTR obligation is a reporting duty, not a hold reason. The hold exists because a fuzzy sanctions match must be dispositioned by a human before release — auto-release on an unresolved hit is a control failure.",
      },
      {
        q: "When does the SAR filing clock start?",
        options: [
          "When the SAR is submitted",
          "When the customer is offboarded",
          "When the alert is generated / suspicion arises",
          "When the investigation closes",
        ],
        answer: 2,
        explain:
          "US SARs are due within 30 days of initial detection — the alert firing. Investigations can take weeks; the deadline doesn't wait for a final answer, which is why 'file now, enrich later' exists.",
      },
    ],
    order: [0, 3, 5, 6, 7],
  },
  {
    slug: "structuring-sar",
    title: "Nine Deposits Below the Line",
    stage: "investigation",
    tagline: "A structuring alert from first fire to filed SAR — watch the evidence accumulate.",
    minutes: 7,
    nodes: [
      { id: "customer", label: "Customer", sub: "retail branch" },
      { id: "atm", label: "ATMs / tellers", sub: "cash in" },
      { id: "core", label: "Core banking", sub: "accounts + CTR" },
      { id: "tm", label: "TM engine", sub: "structuring rules" },
      { id: "queue", label: "Alert queue", sub: "triage" },
      { id: "analyst", label: "Analyst", sub: "investigation" },
      { id: "osint", label: "OSINT / refs", sub: "adverse media" },
      { id: "mlro", label: "MLRO", sub: "escalation" },
      { id: "fiu", label: "FIU / SAR", sub: "filing" },
    ],
    steps: [
      {
        node: 0,
        event: "01 · Pattern begins",
        title: "Nine cash deposits, all under $10k",
        caption:
          "Over 12 days a retail customer makes nine cash deposits of $8,900–$9,900 — every one below the $10,000 CTR threshold. Individually each is lawful. The pattern is only visible in aggregate, which is exactly what transaction monitoring exists to see.",
        fields: [
          { k: "time", v: "day 1–12" },
          { k: "actor", v: "Customer" },
          { k: "system", v: "Branch / ATM network" },
          { k: "event", v: "cash.deposits" },
          { k: "count", v: "9 deposits" },
          { k: "range", v: "$8,900 – $9,900 each" },
          { k: "aggregate", v: "$87,300" },
          { k: "status", v: "below CTR line" },
        ],
        payload: '{"deposits":9,"each":"8900-9900","total":87300,"ctr_each":false}',
      },
      {
        node: 2,
        event: "02 · Core records",
        title: "Core banking logs every deposit",
        caption:
          "Each deposit posts to the core system with its CTR flag. No CTR is required for any single transaction — and that is the point of structuring: compliance with the threshold per-transaction while evading it in aggregate.",
        fields: [
          { k: "time", v: "continuous" },
          { k: "actor", v: "Core banking" },
          { k: "system", v: "Ledger" },
          { k: "event", v: "txn.posted ×9" },
          { k: "ctr_flags", v: "none required" },
          { k: "history", v: "3 yrs — no prior cash activity" },
          { k: "status", v: "recorded" },
        ],
        payload: '{"posted":9,"ctr_required":0,"prior_cash_3y":false}',
      },
      {
        node: 3,
        event: "03 · Rule fires",
        title: "Structuring rule generates the alert",
        caption:
          "The monitoring engine correlates the deposits across days and channels: count × sub-threshold amount × new cash behaviour for this customer. The structuring rule fires and creates alert AL-2077 — the system did what rules do; judgement comes next.",
        fields: [
          { k: "time", v: "day 12, 18:04" },
          { k: "actor", v: "TM engine" },
          { k: "system", v: "Rule STR-STRUCT-01" },
          { k: "event", v: "tm.alert.generated" },
          { k: "alert_id", v: "AL-2077" },
          { k: "score", v: "81 / 100" },
          { k: "factors", v: "sub-threshold ×9 · new behaviour · multi-branch" },
          { k: "status", v: "alert" },
        ],
        payload: '{"alert":"AL-2077","rule":"STR-STRUCT-01","score":81,"n":9,"agg":87300}',
      },
      {
        node: 4,
        event: "04 · Triage",
        title: "Alert enters the triage queue",
        caption:
          "The alert lands with full context: the deposit list, branch locations, customer tenure and declared income. Triage decides depth of work — this one gets a full investigation because the aggregate is material relative to the customer's profile.",
        fields: [
          { k: "time", v: "day 12, 18:30" },
          { k: "actor", v: "Triage analyst" },
          { k: "system", v: "Alert queue" },
          { k: "event", v: "alert.triaged" },
          { k: "priority", v: "high" },
          { k: "materiality", v: "$87.3k vs ~$4k/mo declared" },
          { k: "sla", v: "48h" },
          { k: "status", v: "investigate" },
        ],
        payload: '{"alert":"AL-2077","prio":"HIGH","sla_h":48,"depth":"full"}',
      },
      {
        node: 5,
        event: "05 · Money trail",
        title: "Analyst follows the money out",
        caption:
          "Within 48 hours of the last deposit the full $87,300 wires to a single beneficiary — 'Logistics Plus LLC', a first-time counterparty in a FATF grey-list jurisdiction. No fees, no splits, exact amount. Placement then immediate layering.",
        fields: [
          { k: "time", v: "day 13–14" },
          { k: "actor", v: "Analyst" },
          { k: "system", v: "Investigation workspace" },
          { k: "event", v: "trail.outbound_wire" },
          { k: "amount", v: "$87,300 — exact match" },
          { k: "beneficiary", v: "Logistics Plus LLC (first-time)" },
          { k: "jurisdiction", v: "FATF grey list" },
          { k: "status", v: "layering" },
        ],
        payload: '{"out":"87300.00","to":"LOGISTICS-PLUS","cp":"first-time","juris":"grey-list"}',
      },
      {
        node: 5,
        event: "06 · Customer interview",
        title: "The explanation doesn't hold",
        caption:
          "Asked about the deposits, the customer first says 'gifts', then changes to 'a family member abroad'. Two different explanations for the same money is itself evidence — and neither accounts for the cash-intensive pattern or the instant outward wire.",
        fields: [
          { k: "time", v: "day 14" },
          { k: "actor", v: "Analyst + RM" },
          { k: "system", v: "Case notes" },
          { k: "event", v: "interview.recorded" },
          { k: "explanation_1", v: "'gifts'" },
          { k: "explanation_2", v: "'family member abroad'" },
          { k: "consistency", v: "contradictory" },
          { k: "status", v: "documented" },
        ],
        payload: '{"expl_1":"gifts","expl_2":"family_abroad","consistent":false}',
      },
      {
        node: 6,
        event: "07 · OSINT check",
        title: "Open sources add context",
        caption:
          "Adverse-media and registry checks on the beneficiary: 'Logistics Plus LLC' shares a registered agent and address with two entities named in a published TBML typology report. Not proof — but exactly the kind of connective fact an investigator records.",
        fields: [
          { k: "time", v: "day 15" },
          { k: "actor", v: "Analyst" },
          { k: "system", v: "OSINT tooling" },
          { k: "event", v: "osint.hits" },
          { k: "registry", v: "shared reg-agent ×2 typology entities" },
          { k: "adverse_media", v: "TBML report mention" },
          { k: "confidence", v: "corroborating, not conclusive" },
          { k: "status", v: "recorded" },
        ],
        payload: '{"osint":"reg-agent-match","reports":"TBML-typology","conf":"corroborating"}',
      },
      {
        node: 7,
        event: "08 · Escalation",
        title: "Escalated to the MLRO",
        caption:
          "The package goes up: structuring arithmetic, the exact-match outward wire, contradictory explanations, beneficiary OSINT. The analyst recommends SAR filing. The MLRO owns the filing decision — the analyst's job was complete, factual documentation.",
        fields: [
          { k: "time", v: "day 15" },
          { k: "actor", v: "Analyst → MLRO" },
          { k: "system", v: "Escalation workflow" },
          { k: "event", v: "alert.escalated" },
          { k: "recommendation", v: "file SAR" },
          { k: "evidence", v: "complete + dated" },
          { k: "decision_owner", v: "MLRO" },
          { k: "status", v: "approved" },
        ],
        payload: '{"esc":"MLRO","rec":"SAR","approved":true,"owner":"mlro"}',
      },
      {
        node: 8,
        event: "09 · SAR filed",
        title: "SAR filed — deadline tracked",
        caption:
          "The SAR narrative lays out the nine deposits with dates and amounts, the structuring arithmetic, the 48-hour consolidation wire, the changed explanations and the OSINT context — plus what could NOT be established. Filed on day 18 of the 30-day window.",
        fields: [
          { k: "time", v: "day 18" },
          { k: "actor", v: "MLRO / filing" },
          { k: "system", v: "SAR portal" },
          { k: "event", v: "sar.filed" },
          { k: "sar_id", v: "SAR-2025-YYYY" },
          { k: "day_of_deadline", v: "18 / 30" },
          { k: "includes", v: "facts + unknowns" },
          { k: "status", v: "filed" },
        ],
        payload: '{"sar":"filed","day":18,"of":30,"unknowns_disclosed":true}',
      },
    ],
    quiz: [
      {
        q: "No single deposit required a CTR. Why file a SAR at all?",
        options: [
          "Because the aggregate exceeded $10,000",
          "Because the pattern — nine engineered sub-threshold deposits plus immediate outward wire — meets the suspicion standard",
          "Because the beneficiary is on a grey list",
          "Because the customer gave contradictory explanations",
        ],
        answer: 1,
        explain:
          "The SAR standard is suspicion, not threshold arithmetic. Structuring is itself the reportable conduct — and it's aggravated by the consolidation wire and the corridor. The other facts corroborate; the pattern is the basis.",
      },
      {
        q: "The customer gave two different explanations. What's the correct analytical use of that?",
        options: [
          "It proves guilt — file immediately",
          "It proves lying — treat as confirmation",
          "It's documented as evidence — changed explanations are a recognised red flag, weighed with the rest",
          "It's irrelevant once a SAR is filed",
        ],
        answer: 2,
        explain:
          "Contradictory explanations are a recognised indicator, not proof. They belong in the narrative as dated facts — investigators and QA weigh them alongside the transaction pattern.",
      },
      {
        q: "What makes this SAR 'QA-proof'?",
        options: [
          "It names the customer as a launderer",
          "It includes every document the bank holds",
          "It states facts with dates/amounts AND records what could not be established",
          "It recommends prosecution",
        ],
        answer: 2,
        explain:
          "A filing-quality SAR answers who/what/when/where/why and discloses the limits of the investigation. Conclusions ('guilty'), padding, and prosecutorial language are QA findings, not strengths.",
      },
    ],
    order: [0, 2, 4, 6, 7],
  },
  {
    slug: "onboarding-corporate",
    title: "Onboarding a Corporate Customer",
    stage: "onboarding",
    tagline: "From document upload to committee decision — where onboarding risk is actually decided.",
    minutes: 7,
    nodes: [
      { id: "applicant", label: "Applicant", sub: "Meridian Trading Ltd" },
      { id: "portal", label: "Onboarding portal", sub: "document intake" },
      { id: "cdd", label: "CDD engine", sub: "entity resolution" },
      { id: "registry", label: "Registry", sub: "companies house" },
      { id: "ubo", label: "UBO graph", sub: "ownership unwrap" },
      { id: "screen", label: "Screening", sub: "sanctions + PEP" },
      { id: "committee", label: "Risk committee", sub: "EDD + approval" },
      { id: "outcome", label: "Decision", sub: "account opened / declined" },
    ],
    steps: [
      {
        node: 0,
        event: "01 · Application",
        title: "Corporate application submitted",
        caption:
          "Meridian Trading Ltd applies for a trade-finance facility. Declared business: import/export of electronic components. Documents uploaded: certificate of incorporation, two director IDs, a UBO declaration, and bank references.",
        fields: [
          { k: "time", v: "T+00:00" },
          { k: "actor", v: "Applicant" },
          { k: "system", v: "Onboarding portal" },
          { k: "event", v: "application.submitted" },
          { k: "entity", v: "Meridian Trading Ltd (UK)" },
          { k: "product", v: "trade finance £2M" },
          { k: "docs", v: "COI · IDs · UBO decl · refs" },
          { k: "status", v: "intake" },
        ],
        payload: '{"app":"MERIDIAN-TRD","juris":"GB","product":"TF-2M","docs":4}',
      },
      {
        node: 1,
        event: "02 · Document check",
        title: "Portal validates the pack",
        caption:
          "The portal checks completeness and document integrity: all required fields present, IDs unexpired, UBO declaration signed. Completeness passes — but completeness is not verification. The substantive checks start now.",
        fields: [
          { k: "time", v: "T+00:05" },
          { k: "actor", v: "Onboarding engine" },
          { k: "system", v: "Doc validation" },
          { k: "event", v: "docs.complete" },
          { k: "completeness", v: "pass" },
          { k: "id_expiry", v: "valid" },
          { k: "ubo_decl", v: "signed" },
          { k: "status", v: "routed to CDD" },
        ],
        payload: '{"complete":true,"ids":"valid","ubo_signed":true}',
      },
      {
        node: 2,
        event: "03 · Entity resolution",
        title: "CDD engine resolves the entity",
        caption:
          "The CDD engine resolves 'Meridian Trading Ltd' against registry data: incorporated 3 weeks ago, registered at a mailbox-suite address, no employees listed, no web presence. A UK company — but the entity profile looks like a shell.",
        fields: [
          { k: "time", v: "T+00:20" },
          { k: "actor", v: "CDD engine" },
          { k: "system", v: "Entity resolution" },
          { k: "event", v: "entity.resolved" },
          { k: "age", v: "incorporated 3 weeks ago" },
          { k: "address", v: "mailbox suite" },
          { k: "employees", v: "0 listed" },
          { k: "status", v: "shell indicators" },
        ],
        payload: '{"age_days":21,"addr":"mailbox","employees":0,"web":false}',
      },
      {
        node: 3,
        event: "04 · Registry pull",
        title: "Companies House returns the filing history",
        caption:
          "The registry shows the company was incorporated by a formation agent, has filed only the initial documents, and its only shareholder is 'Baltic Holdings OU' — an Estonian entity. First red flag confirmed by primary source, not by the applicant's say-so.",
        fields: [
          { k: "time", v: "T+00:25" },
          { k: "actor", v: "Registry service" },
          { k: "system", v: "Companies House API" },
          { k: "event", v: "registry.fetched" },
          { k: "incorporator", v: "formation agent" },
          { k: "filings", v: "initial only" },
          { k: "shareholder", v: "Baltic Holdings OU (EE)" },
          { k: "status", v: "verified" },
        ],
        payload: '{"reg":"095xxxxx","agent":true,"sh":"Baltic-Holdings-OU"}',
      },
      {
        node: 4,
        event: "05 · UBO unwrap",
        title: "Ownership graph can't reach a person",
        caption:
          "Unwrapping the chain: Meridian ← Baltic Holdings OU ← 'Caspian Trust', a discretionary trust with no listed beneficiaries. The trust deed names a protector resident in Dubai. No natural person satisfies the ownership-or-control test — the UBO is unidentifiable.",
        fields: [
          { k: "time", v: "T+00:40" },
          { k: "actor", v: "UBO engine" },
          { k: "system", v: "Ownership graph" },
          { k: "event", v: "ubo.unresolved" },
          { k: "chain", v: "Ltd → OU → discretionary trust" },
          { k: "beneficiaries", v: "none listed" },
          { k: "protector", v: "Dubai resident" },
          { k: "status", v: "EDD trigger" },
        ],
        payload: '{"depth":3,"terminal":"trust","ubo_found":false,"protector_juris":"AE"}',
      },
      {
        node: 5,
        event: "06 · Screening",
        title: "Directors screened — PEP hit",
        caption:
          "Director screening returns a hit: one Lithuanian director matches a PEP database — a former deputy minister who left office 18 months ago. Under UK MLR rules domestic PEPs carry lower risk than foreign, but PEP status doesn't end the day they leave office.",
        fields: [
          { k: "time", v: "T+00:45" },
          { k: "actor", v: "Screening engine" },
          { k: "system", v: "PEP + sanctions lists" },
          { k: "event", v: "screen.pep_hit" },
          { k: "match", v: "former deputy minister (LT)" },
          { k: "left_office", v: "18 months ago" },
          { k: "classification", v: "domestic PEP — lower risk, not zero" },
          { k: "status", v: "review" },
        ],
        payload: '{"pep":"true","domestic":true,"months_out":18,"score":0.88}',
      },
      {
        node: 6,
        event: "07 · EDD + committee",
        title: "EDD package goes to committee",
        caption:
          "The analyst assembles EDD: source of wealth for the controllers, source of funds for the facility, business rationale for the trade flows. The customer provides a bank statement showing '€4M investment returns' and a generic trade contract — unverifiable. The committee sees: unidentifiable UBO, shell indicators, PEP director, opaque SoW.",
        fields: [
          { k: "time", v: "T+1d" },
          { k: "actor", v: "Analyst → committee" },
          { k: "system", v: "EDD workflow" },
          { k: "event", v: "edd.submitted" },
          { k: "sow_evidence", v: "'investment returns' — unverifiable" },
          { k: "trade_docs", v: "generic contract only" },
          { k: "inherent_risk", v: "High" },
          { k: "status", v: "committee" },
        ],
        payload: '{"edd":"submitted","sow":"unverified","risk":"HIGH","quorum":true}',
      },
      {
        node: 7,
        event: "08 · Decision",
        title: "Declined — risk can't be mitigated",
        caption:
          "The committee declines: the UBO cannot be identified, the source of wealth is unverifiable, and the product (trade finance) is inherently higher risk. Declining high-risk business is a valid — and examiners' preferred — outcome when the risk can't be priced. The decision and rationale are documented.",
        fields: [
          { k: "time", v: "T+3d" },
          { k: "actor", v: "Risk committee" },
          { k: "system", v: "Decision record" },
          { k: "event", v: "application.declined" },
          { k: "decision", v: "decline" },
          { k: "basis", v: "unmitigable inherent risk" },
          { k: "appeal", v: "documented; may reapply with evidence" },
          { k: "status", v: "closed" },
        ],
        payload: '{"decision":"DECLINE","basis":"unmitigable_risk","recorded":true}',
      },
    ],
    quiz: [
      {
        q: "At which point did this application first require Enhanced Due Diligence?",
        options: [
          "Step 03 — when the entity resolved as shell-like",
          "Step 05 — when the ownership chain ended in an unidentifiable trust",
          "Step 06 — when the PEP hit appeared",
          "Step 01 — because it's a corporate applicant",
        ],
        answer: 1,
        explain:
          "EDD triggers on what the evidence shows, not the applicant type. An unidentifiable UBO behind a discretionary trust is the classic EDD trigger — the PEP hit adds to it but isn't the trigger.",
      },
      {
        q: "The director is a former PEP, 18 months out of office. Correct treatment?",
        options: [
          "Ignore — former PEPs are cleared",
          "Apply PEP measures — UK rules treat domestic PEPs as lower risk than foreign, but still require documented assessment and senior approval",
          "Treat as foreign PEP — maximum EDD regardless",
          "Auto-decline the application",
        ],
        answer: 1,
        explain:
          "UK MLR reg 35 differentiates domestic vs foreign PEP risk since 2024 — 'lower' isn't 'none'. Document the assessment, apply proportionate measures, get senior sign-off.",
      },
      {
        q: "Why is 'decline' the defensible decision here?",
        options: [
          "Because the company is foreign-owned",
          "Because the customer provided some documents",
          "Because the risk cannot be mitigated to an acceptable level — unidentifiable UBO plus unverifiable source of wealth in a high-risk product",
          "Because committees always decline shells",
        ],
        answer: 2,
        explain:
          "CDD/EDD exists to decide whether risk is acceptable — not to find a way to say yes. When ownership can't be established and SoW can't be verified, no control set prices that risk. Declining is a compliant outcome.",
      },
    ],
    order: [0, 2, 4, 5, 7],
  },
  {
    slug: "sanctions-hit",
    title: "The Sanctions Fuzzy Match",
    stage: "screening",
    tagline: "A payment hits a sanctions list — watch the true-match analysis decide release or block.",
    minutes: 6,
    nodes: [
      { id: "payment", label: "Payment", sub: "incoming wire" },
      { id: "screen", label: "Screening", sub: "list engine" },
      { id: "queue", label: "Sanctions queue", sub: "analyst" },
      { id: "osint", label: "Registry + OSINT", sub: "corroboration" },
      { id: "legal", label: "Legal / MLRO", sub: "true-match call" },
      { id: "hub", label: "Payment hub", sub: "release or block" },
      { id: "fiu", label: "FIU / regulator", sub: "reports" },
    ],
    steps: [
      {
        node: 0,
        event: "01 · Wire received",
        title: "A $220k wire arrives",
        caption:
          "An incoming wire for $220,000 credits a business customer's account. The beneficiary bank's instructions route through a payment hub that screens every counterparty before release — this payment is about to meet the lists.",
        fields: [
          { k: "time", v: "T+00:00" },
          { k: "actor", v: "Correspondent bank" },
          { k: "system", v: "Payment hub" },
          { k: "event", v: "payment.received" },
          { k: "amount", v: "USD 220,000" },
          { k: "ordering", v: "Vertex Holdings FZE" },
          { k: "status", v: "screening" },
        ],
        payload: '{"amt":"220000","ord":"VERTEX-HOLDINGS-FZE","rail":"SWIFT"}',
      },
      {
        node: 1,
        event: "02 · Fuzzy hit",
        title: "Screening returns a 0.82 match",
        caption:
          "The screening engine matches 'Vertex Holdings FZE' against the SDN list at score 0.82 — above the review threshold, below auto-block. 'Vertex Holdings Ltd' is a designated entity under a different programme. Same name pattern, different suffix — the classic fuzzy match that needs a human.",
        fields: [
          { k: "time", v: "T+00:01" },
          { k: "actor", v: "Screening engine" },
          { k: "system", v: "Sanctions lists" },
          { k: "event", v: "screen.hit" },
          { k: "candidate", v: "Vertex Holdings Ltd (SDN)" },
          { k: "score", v: "0.82" },
          { k: "auto_block", v: "false (>0.95 only)" },
          { k: "status", v: "held for review" },
        ],
        payload: '{"hit":"VERTEX-HOLDINGS-LTD","score":0.82,"auto_block":false}',
      },
      {
        node: 2,
        event: "03 · Analyst queue",
        title: "Hit lands in the sanctions queue",
        caption:
          "The payment is held and the hit goes to the sanctions analyst queue with full context: the wire details, the candidate match, and the customer's history. Nobody releases or blocks on a score alone — true-match analysis is the job.",
        fields: [
          { k: "time", v: "T+00:02" },
          { k: "actor", v: "Sanctions analyst" },
          { k: "system", v: "Case queue" },
          { k: "event", v: "hit.assigned" },
          { k: "sla", v: "4h (wire payments)" },
          { k: "context", v: "wire + match detail attached" },
          { k: "status", v: "open" },
        ],
        payload: '{"queue":"SANCTIONS","sla_h":4,"held":true}',
      },
      {
        node: 3,
        event: "04 · True-match analysis",
        title: "Analyst corroborates identity",
        caption:
          "The analyst compares identifiers, not names: the SDN entry is a UK company with company number 0xxxxx and a London registered office; the wire's ordering party is a UAE free-zone entity with a Dubai address and a different registration. Different legal persons — but the analyst checks ownership before concluding.",
        fields: [
          { k: "time", v: "T+02:00" },
          { k: "actor", v: "Sanctions analyst" },
          { k: "system", v: "Match analysis" },
          { k: "event", v: "match.analyzed" },
          { k: "sdn_entity", v: "UK co. #0xxxxx, London" },
          { k: "wire_party", v: "UAE FZE, Dubai" },
          { k: "ownership_check", v: "no shared UBO found" },
          { k: "status", v: "false positive" },
        ],
        payload: '{"sdn_reg":"UK-0xxxxx","wire_reg":"AE-FZE","ubo_shared":false}',
      },
      {
        node: 4,
        event: "05 · Legal review",
        title: "MLRO signs off the disposition",
        caption:
          "For borderline calls the analyst escalates to the MLRO. Here the evidence is clean — different jurisdiction, different registration, no ownership link — so the false-positive disposition is documented and countersigned. The audit trail matters as much as the decision.",
        fields: [
          { k: "time", v: "T+03:00" },
          { k: "actor", v: "MLRO" },
          { k: "system", v: "Approval workflow" },
          { k: "event", v: "disposition.approved" },
          { k: "disposition", v: "false positive" },
          { k: "basis", v: "distinct legal persons, no control link" },
          { k: "audit_trail", v: "complete" },
          { k: "status", v: "approved" },
        ],
        payload: '{"disp":"FALSE_POSITIVE","approved_by":"MLRO","trail":true}',
      },
      {
        node: 5,
        event: "06 · Release",
        title: "Payment released to the beneficiary",
        caption:
          "With the screening hold cleared, the payment hub releases the wire. Total hold time: 3 hours — inside the SLA. The customer is not told a sanctions check occurred beyond the neutral 'compliance review' language; tipping-off rules apply even on false positives.",
        fields: [
          { k: "time", v: "T+03:00" },
          { k: "actor", v: "Payment hub" },
          { k: "system", v: "Release engine" },
          { k: "event", v: "payment.released" },
          { k: "hold_duration", v: "3h 00m" },
          { k: "sla", v: "within 4h" },
          { k: "customer_notice", v: "neutral language only" },
          { k: "status", v: "released" },
        ],
        payload: '{"released":true,"hold_min":180,"sla_ok":true}',
      },
      {
        node: 6,
        event: "07 · What if it were real?",
        title: "The counterfactual — a true match",
        caption:
          "Had the identifiers matched, the flow diverges completely: the payment would be blocked as blocked property, the customer notified only after the legal determination, a blocked-property report filed with OFAC within 10 business days, and a SAR evaluated. Same queue, same analyst — the evidence decides the branch.",
        fields: [
          { k: "time", v: "(alternate path)" },
          { k: "actor", v: "Legal / MLRO" },
          { k: "system", v: "Blocking workflow" },
          { k: "event", v: "payment.blocked" },
          { k: "action", v: "block + report" },
          { k: "ofac_deadline", v: "10 business days" },
          { k: "sar", v: "evaluated separately" },
          { k: "status", v: "blocked" },
        ],
        payload: '{"alt":"TRUE_MATCH","block":true,"ofac_days":10,"sar_eval":true}',
      },
    ],
    quiz: [
      {
        q: "Why wasn't the 0.82 match auto-blocked?",
        options: [
          "Because the amount was under a threshold",
          "Because auto-block only fires at higher confidence scores — fuzzy matches go to human true-match analysis",
          "Because UAE entities are exempt",
          "Because the customer was low-risk",
        ],
        answer: 1,
        explain:
          "Auto-block thresholds are deliberately high to avoid freezing legitimate payments on weak matches. The 0.82–0.95 band is the human-review band — sanctions screening errs toward analyst disposition, not automation.",
      },
      {
        q: "What evidence made this a false positive?",
        options: [
          "The customer has been with the bank for years",
          "The names were spelled differently",
          "Different legal identity — jurisdiction, registration number and ownership don't corroborate the SDN entry",
          "The amount was round",
        ],
        answer: 2,
        explain:
          "True-match analysis compares identifiers (registration, address, ownership, DOB), not name similarity. Different legal persons with no control link = false positive — documented, not assumed.",
      },
      {
        q: "On a TRUE match, which obligations follow? (select the best answer)",
        options: [
          "Release the payment and file a SAR",
          "Block the funds as blocked property, report to OFAC within 10 business days, and evaluate SAR separately",
          "Return the payment to sender immediately",
          "Wait 30 days then release",
        ],
        answer: 1,
        explain:
          "True sanctions matches trigger blocking + blocked-property reporting on their own deadlines — independent of SAR analysis. Returning or releasing blocked property is itself a violation.",
      },
    ],
    order: [0, 1, 3, 4, 5],
  },
  {
    slug: "crypto-travel-rule",
    title: "The Missing Travel-Rule Data",
    stage: "screening",
    tagline: "A crypto transfer arrives with no originator information — watch the VASP compliance decision unfold.",
    minutes: 6,
    nodes: [
      { id: "customer", label: "VASP customer", sub: "originator" },
      { id: "exchange", label: "Exchange", sub: "transaction intake" },
      { id: "oracle", label: "Travel-rule oracle", sub: "VASP lookup" },
      { id: "chain", label: "Chain analytics", sub: "cluster scoring" },
      { id: "officer", label: "Compliance officer", sub: "disposition" },
      { id: "fiub", label: "FIU", sub: "SAR evaluation" },
    ],
    steps: [
      {
        node: 0,
        event: "01 · Transfer initiated",
        title: "Customer sends 2.4 BTC",
        caption:
          "A customer instructs a transfer of 2.4 BTC to an external wallet. The exchange must apply the Travel Rule: originator and beneficiary information must travel with the transfer between covered VASPs. The destination is a self-hosted wallet — no VASP on the other end.",
        fields: [
          { k: "time", v: "T+00:00" },
          { k: "actor", v: "Customer" },
          { k: "system", v: "Exchange platform" },
          { k: "event", v: "crypto.transfer.initiated" },
          { k: "amount", v: "2.4 BTC" },
          { k: "destination", v: "self-hosted wallet" },
          { k: "counterparty_type", v: "unhosted" },
          { k: "status", v: "travel-rule check" },
        ],
        payload: '{"amt":"2.4","asset":"BTC","dest":"unhosted","travel_rule":"required"}',
      },
      {
        node: 1,
        event: "02 · Rule evaluation",
        title: "Exchange checks Travel Rule coverage",
        caption:
          "The exchange's Travel Rule engine evaluates: is the counterparty a covered VASP? No — it's an unhosted wallet. For unhosted wallets the obligation shifts: the VASP must still collect and hold originator/beneficiary data and apply its own risk controls. 'No VASP to exchange with' is not 'no obligations'.",
        fields: [
          { k: "time", v: "T+00:01" },
          { k: "actor", v: "Travel-rule engine" },
          { k: "system", v: "TR compliance" },
          { k: "event", v: "tr.coverage.checked" },
          { k: "counterparty_vasp", v: "none — unhosted" },
          { k: "obligation", v: "collect + hold + risk controls" },
          { k: "jurisdiction", v: "EU MiCA / FATF R.16" },
          { k: "status", v: "enhanced checks" },
        ],
        payload: '{"covered":false,"unhosted":true,"rule":"FATF-R16","mode":"own-controls"}',
      },
      {
        node: 2,
        event: "03 · Oracle lookup",
        title: "Travel-rule oracle queries VASPs",
        caption:
          "For hosted counterparties the oracle would query the counterparty VASP's Travel Rule directory for verified originator data. Here the lookup returns empty — expected for unhosted wallets — so the exchange falls back to wallet attribution and chain analytics.",
        fields: [
          { k: "time", v: "T+00:02" },
          { k: "actor", v: "TR oracle" },
          { k: "system", v: "VASP directory" },
          { k: "event", v: "oracle.lookup" },
          { k: "result", v: "no covered VASP found" },
          { k: "fallback", v: "wallet attribution + chain analytics" },
          { k: "status", v: "proceed with caution" },
        ],
        payload: '{"lookup":"empty","fallback":["attr","chain-analytics"],"cached":false}',
      },
      {
        node: 3,
        event: "04 · Chain analytics",
        title: "Cluster scoring flags the destination",
        caption:
          "Chain analytics scores the destination wallet: 60% of inbound funds trace to a mixer cluster; the wallet received funds from two sanctioned-address-adjacent wallets 30 days ago. The score crosses the enhanced-due-diligence threshold — this is no longer a routine withdrawal.",
        fields: [
          { k: "time", v: "T+00:03" },
          { k: "actor", v: "Chain analytics" },
          { k: "system", v: "Cluster scoring" },
          { k: "event", v: "chain.risk_scored" },
          { k: "mixer_exposure", v: "~60% of inflows" },
          { k: "sanctioned_adjacency", v: "2 wallets, 30d ago" },
          { k: "score", v: "HIGH — EDD threshold crossed" },
          { k: "status", v: "escalate" },
        ],
        payload: '{"mixer_pct":60,"sanction_adj":2,"score":"HIGH","action":"EDD"}',
      },
      {
        node: 4,
        event: "05 · Officer decision",
        title: "Compliance officer dispositions",
        caption:
          "The officer reviews: customer KYC is clean, source of funds documented as trading income — but the destination's mixer exposure and sanctioned adjacency can't be explained away. Options: reject the transfer, return funds to a verified wallet, or hold pending EDD. Releasing to a high-risk unhosted destination isn't defensible.",
        fields: [
          { k: "time", v: "T+01:00" },
          { k: "actor", v: "Compliance officer" },
          { k: "system", v: "Case review" },
          { k: "event", v: "transfer.dispositioned" },
          { k: "kyc", v: "clean · SoF documented" },
          { k: "dest_risk", v: "unresolvable" },
          { k: "decision", v: "reject + offer verified-wallet return" },
          { k: "status", v: "held → rejected" },
        ],
        payload: '{"decision":"REJECT","alt":"return-verified","reason":"unhosted-high-risk"}',
      },
      {
        node: 5,
        event: "06 · SAR evaluation",
        title: "Does this need a SAR?",
        caption:
          "The rejection itself isn't a SAR trigger — refusing a transaction is a control working. But the chain evidence (mixer exposure, sanctioned adjacency) plus the customer's inability to explain the destination may meet the suspicion standard. The MLRO evaluates whether the attempt itself is reportable.",
        fields: [
          { k: "time", v: "T+02:00" },
          { k: "actor", v: "MLRO" },
          { k: "system", v: "SAR evaluation" },
          { k: "event", v: "sar.evaluated" },
          { k: "attempt_only", v: "not automatically reportable" },
          { k: "chain_evidence", v: "corroborating" },
          { k: "customer_explanation", v: "unconvincing" },
          { k: "status", v: "SAR under review" },
        ],
        payload: '{"sar_eval":true,"attempt":"not-auto","evidence":"chain+expl"}',
      },
    ],
    quiz: [
      {
        q: "The destination is an unhosted wallet — no VASP to exchange Travel Rule data with. What does the VASP still have to do?",
        options: [
          "Nothing — the Travel Rule only applies between VASPs",
          "Collect and hold originator/beneficiary data and apply its own risk controls — unhosted doesn't mean unregulated",
          "Block all transfers to unhosted wallets",
          "File a CTR",
        ],
        answer: 1,
        explain:
          "FATF R.16 and MiCA shift the obligation inward for unhosted wallets: the originating VASP must still verify the customer, collect data, and apply risk-based controls. 'No counterparty VASP' changes the mechanism, not the duty.",
      },
      {
        q: "What made this transfer escalate to EDD?",
        options: [
          "The amount — 2.4 BTC is large",
          "The customer's KYC was incomplete",
          "Chain analytics: ~60% mixer exposure plus sanctioned-address adjacency on the destination cluster",
          "The destination was unhosted",
        ],
        answer: 2,
        explain:
          "Unhosted status alone isn't a red flag — millions use self-custody. The escalation came from cluster evidence: mixer-tainted inflows and proximity to sanctioned addresses. That's what chain analytics is for.",
      },
      {
        q: "The officer rejected the transfer. Is a SAR automatically required?",
        options: [
          "Yes — any rejected crypto transfer needs a SAR",
          "No — a rejection is a control working; SAR depends on whether the facts meet the suspicion standard",
          "Only if the customer complains",
          "Only for amounts over $10,000",
        ],
        answer: 1,
        explain:
          "Controls rejecting risky activity is the system working — not suspicious activity itself. But the surrounding evidence (mixer cluster, sanctioned adjacency, weak explanation) is what the MLRO weighs for SAR. Attempt ≠ automatic report.",
      },
    ],
    order: [0, 1, 3, 4, 5],
  },
  {
    slug: "rfi-response",
    title: "The Law-Enforcement Request",
    stage: "filing",
    tagline: "A production order lands on your desk — authority, scope, privilege and deadline all matter.",
    minutes: 6,
    nodes: [
      { id: "agency", label: "LE agency", sub: "request origin" },
      { id: "legal", label: "Legal", sub: "authority check" },
      { id: "rfi", label: "RFI inbox", sub: "intake + log" },
      { id: "analyst", label: "Analyst", sub: "records compile" },
      { id: "mlro", label: "MLRO / compliance", sub: "review + privilege" },
      { id: "response", label: "Response filed", sub: "to agency / FIU" },
    ],
    steps: [
      {
        node: 0,
        event: "01 · Request received",
        title: "Subpoena arrives for customer records",
        caption:
          "A law-enforcement agency serves a production order seeking 18 months of transaction records for a business customer, plus 'all communications regarding the account'. It arrives by email to the general compliance inbox — not through the registered-agent channel on file.",
        fields: [
          { k: "time", v: "T+00:00" },
          { k: "actor", v: "LE agency" },
          { k: "system", v: "RFI intake" },
          { k: "event", v: "rfi.received" },
          { k: "instrument", v: "production order / subpoena" },
          { k: "scope", v: "18mo txns + all comms" },
          { k: "channel", v: "unverified email" },
          { k: "status", v: "quarantine" },
        ],
        payload: '{"type":"subpoena","scope":"18mo+comms","channel":"email-unverified","risk":"phish?"}',
      },
      {
        node: 1,
        event: "02 · Verify authority",
        title: "Legal validates the instrument",
        caption:
          "Before any records move, legal verifies: is the agency real, is the order properly issued, does it compel production from your institution, and is the deadline lawful? The 'unverified email' channel triggers a callback to the agency's published number — not the number in the email.",
        fields: [
          { k: "time", v: "T+00:30" },
          { k: "actor", v: "Legal counsel" },
          { k: "system", v: "Authority verification" },
          { k: "event", v: "rfi.authority_checked" },
          { k: "agency_verified", v: "via published callback" },
          { k: "instrument_valid", v: "confirmed" },
          { k: "deadline", v: "30 days — lawful" },
          { k: "status", v: "accepted for processing" },
        ],
        payload: '{"verified":"callback-published","valid":true,"deadline_days":30}',
      },
      {
        node: 2,
        event: "03 · Scope the request",
        title: "Analyst maps scope to systems",
        caption:
          "The analyst translates the legal demand into a data pull: which account identifiers, which date range, which systems hold 'communications' (emails? call notes? chat logs?). Over-broad requests get narrowed through counsel — you produce what the order compels, not everything you hold.",
        fields: [
          { k: "time", v: "T+02:00" },
          { k: "actor", v: "Analyst" },
          { k: "system", v: "Records mapping" },
          { k: "event", v: "rfi.scoped" },
          { k: "accounts", v: "3 business accounts identified" },
          { k: "date_range", v: "18 months confirmed" },
          { k: "comms_definition", v: "narrowed via counsel" },
          { k: "status", v: "pull planned" },
        ],
        payload: '{"accounts":3,"range":"18mo","comms":"narrowed","systems":["core","email","crm"]}',
      },
      {
        node: 3,
        event: "04 · Compile records",
        title: "Records assembled and logged",
        caption:
          "The analyst extracts the records: transaction history, KYC file, alert dispositions, and the narrowed communications set. Every item is logged with source system, extraction timestamp and custodian — the production log is itself evidence of a defensible process.",
        fields: [
          { k: "time", v: "T+3d" },
          { k: "actor", v: "Analyst + records team" },
          { k: "system", v: "e-discovery / records" },
          { k: "event", v: "records.compiled" },
          { k: "volume", v: "14,200 txns · 310 docs" },
          { k: "production_log", v: "item-level custody recorded" },
          { k: "privilege_flag", v: "2 items withheld — review" },
          { k: "status", v: "assembled" },
        ],
        payload: '{"txns":14200,"docs":310,"log":"custody-ok","privilege_held":2}',
      },
      {
        node: 4,
        event: "05 · MLRO review",
        title: "Compliance reviews before release",
        caption:
          "The MLRO reviews the package for two things: does production conflict with SAR confidentiality or tipping-off rules, and are the privilege-flagged items correctly withheld? Releasing records that reveal an open SAR investigation can itself be a violation — timing and content both matter.",
        fields: [
          { k: "time", v: "T+4d" },
          { k: "actor", v: "MLRO" },
          { k: "system", v: "Release review" },
          { k: "event", v: "package.reviewed" },
          { k: "sar_conflict", v: "none — SAR on different subject" },
          { k: "privilege", v: "2 items withheld correctly" },
          { k: "tipping_off", v: "checked — no prohibited disclosure" },
          { k: "status", v: "approved" },
        ],
        payload: '{"sar_conflict":false,"privilege_ok":true,"tipoff":"clear"}',
      },
      {
        node: 5,
        event: "06 · Response filed",
        title: "Production delivered with certificate",
        caption:
          "The response goes out through the verified channel with a production log, a custodian certificate, and a cover letter identifying what was produced, what was withheld and why. The request is closed in the RFI log — and the whole file is retained per record-keeping rules.",
        fields: [
          { k: "time", v: "T+18d (of 30)" },
          { k: "actor", v: "Records / legal" },
          { k: "system", v: "Secure production" },
          { k: "event", v: "rfi.responded" },
          { k: "channel", v: "verified secure transfer" },
          { k: "certificate", v: "custodian + production log attached" },
          { k: "withheld", v: "2 items — privilege noted" },
          { k: "status", v: "closed · retained" },
        ],
        payload: '{"delivered":true,"day":18,"cert":true,"retention":"7y"}',
      },
    ],
    quiz: [
      {
        q: "Why verify the agency before compiling anything?",
        options: [
          "Because it's faster than compiling records",
          "Fraudulent RFIs are a real attack vector — producing customer data to an unverified requester is a breach",
          "Because agencies always send bad requests",
          "It's optional for small requests",
        ],
        answer: 1,
        explain:
          "RFI fraud (fake subpoenas, lookalike domains) is a documented attack on financial institutions. Callback to the agency's published number — never the contact details inside the request itself — is the standard control.",
      },
      {
        q: "The order asks for 'all communications regarding the account'. Correct approach?",
        options: [
          "Produce every email, chat and note you hold",
          "Produce literally nothing until a court clarifies",
          "Work with counsel to narrow 'communications' to what the order lawfully compels — then document the scoping",
          "Produce only SARs",
        ],
        answer: 2,
        explain:
          "Over-production wastes effort and can itself create exposure; under-production defies the order. The defensible path is counsel-guided scoping with the narrowing documented — you respond to the order, not to the broadest possible reading.",
      },
      {
        q: "What did the MLRO's review actually protect against?",
        options: [
          "Late filing",
          "SAR confidentiality/tipping-off conflicts and improper privilege disclosure",
          "Bad handwriting on the certificate",
          "Duplicate records",
        ],
        answer: 1,
        explain:
          "Producing records can reveal an open investigation or privileged material. The MLRO check ensures the response doesn't inadvertently tip off a subject or waive privilege — both are independent violations, not paperwork issues.",
      },
    ],
    order: [0, 1, 3, 4, 5],
  },
  {
    slug: "lookback-review",
    title: "The Examiner's Lookback",
    stage: "oversight",
    tagline: "A regulator asks you to re-review closed alerts — find what the first pass missed.",
    minutes: 7,
    nodes: [
      { id: "examiner", label: "Examiner", sub: "engagement" },
      { id: "archive", label: "Alert archive", sub: "closed cases" },
      { id: "reviewer", label: "Reviewer", sub: "independent re-review" },
      { id: "sample", label: "Sampling", sub: "risk-based selection" },
      { id: "findings", label: "Findings", sub: "missed / unsupported" },
      { id: "mlro", label: "MLRO", sub: "response + remediation" },
      { id: "report", label: "Exam report", sub: "issued findings" },
    ],
    steps: [
      {
        node: 0,
        event: "01 · Engagement",
        title: "Examiner commissions a lookback",
        caption:
          "A banking supervisor engages your firm (or internal audit) to review 18 months of closed transaction-monitoring alerts. The scope: did the institution identify and report suspicious activity it should have? This is retrospective QA on the whole alert lifecycle.",
        fields: [
          { k: "time", v: "T+00:00" },
          { k: "actor", v: "Examiner / audit" },
          { k: "system", v: "Engagement letter" },
          { k: "event", v: "lookback.commissioned" },
          { k: "scope", v: "18 months · closed alerts" },
          { k: "question", v: "were SARs missed?" },
          { k: "population", v: "all closed dispositions" },
          { k: "status", v: "planning" },
        ],
        payload: '{"scope":"18mo","pop":"closed-alerts","objective":"missed-SAR"}',
      },
      {
        node: 1,
        event: "02 · Population pull",
        title: "Full alert population extracted",
        caption:
          "Before sampling, the whole population is pulled: every alert, its disposition, the analyst's rationale, and whether a SAR followed. You can't sample what you haven't counted — the population statistics themselves often reveal tuning problems before any file is opened.",
        fields: [
          { k: "time", v: "T+01:00" },
          { k: "actor", v: "Reviewer" },
          { k: "system", v: "Alert archive" },
          { k: "event", v: "population.extracted" },
          { k: "total_alerts", v: "48,300" },
          { k: "sar_rate", v: "0.4% — below peer band" },
          { k: "close_reasons", v: "62% 'no suspicious activity'" },
          { k: "status", v: "analyzed" },
        ],
        payload: '{"n":48300,"sar_pct":0.4,"close_no_susp":0.62,"peer":"0.8-1.5%"}',
      },
      {
        node: 2,
        event: "03 · Risk-based sampling",
        title: "Sample selected by risk, not random",
        caption:
          "A defensible lookback samples by risk: all alerts closed as false positive on high-risk customers, all structuring alerts closed without SAR, a random slice for baseline, and every alert where the rationale was templated. Random-only sampling misses the cases that matter.",
        fields: [
          { k: "time", v: "T+02:00" },
          { k: "actor", v: "Reviewer" },
          { k: "system", v: "Sampling plan" },
          { k: "event", v: "sample.designed" },
          { k: "strata", v: "FP-on-high-risk · structuring-no-SAR · random · templated" },
          { k: "sample_size", v: "240 alerts" },
          { k: "method", v: "documented + reproducible" },
          { k: "status", v: "approved" },
        ],
        payload: '{"n":240,"strata":4,"method":"risk-based","reproducible":true}',
      },
      {
        node: 3,
        event: "04 · Re-disposition",
        title: "Reviewer re-works each alert blind",
        caption:
          "Each sampled alert is re-dispositioned WITHOUT sight of the original conclusion — anchoring bias is the enemy of a lookback. The reviewer documents what the evidence supported at the time, then compares to what the first analyst decided.",
        fields: [
          { k: "time", v: "T+2w" },
          { k: "actor", v: "Reviewer" },
          { k: "system", v: "Blind re-review" },
          { k: "event", v: "alert.reworked" },
          { k: "method", v: "original conclusion hidden" },
          { k: "per_alert", v: "evidence → independent disposition" },
          { k: "variance_logged", v: "each disagreement recorded" },
          { k: "status", v: "in progress" },
        ],
        payload: '{"blind":true,"variance":"logged","n_done":"187/240"}',
      },
      {
        node: 4,
        event: "05 · Findings",
        title: "Three findings emerge",
        caption:
          "The re-review surfaces: (1) 11 alerts where evidence supported SAR but none was filed — missed filings; (2) 34 SARs where the documented rationale didn't support filing — potential over-filing; (3) 40% of closed alerts used copy-paste rationales — a documentation/control finding. Each is quantified, not anecdotal.",
        fields: [
          { k: "time", v: "T+4w" },
          { k: "actor", v: "Reviewer" },
          { k: "system", v: "Findings register" },
          { k: "event", v: "findings.recorded" },
          { k: "missed_sars", v: "11 (4.6% of sample)" },
          { k: "over_filed", v: "34 unsupported" },
          { k: "doc_finding", v: "40% templated rationales" },
          { k: "status", v: "quantified" },
        ],
        payload: '{"missed":11,"overfiled":34,"templated":0.40,"basis":"sample→population"}',
      },
      {
        node: 5,
        event: "06 · MLRO response",
        title: "Institution responds and remediates",
        caption:
          "The MLRO responds to each finding: root cause (alert fatigue? tuning? training?), remediation (retroactive SAR review for the 11, rationale retraining for the 34, template ban), and control changes (second-line QA sampling, rule recalibration). Findings without remediation are just criticism.",
        fields: [
          { k: "time", v: "T+6w" },
          { k: "actor", v: "MLRO / compliance" },
          { k: "system", v: "Remediation plan" },
          { k: "event", v: "findings.responded" },
          { k: "root_cause", v: "alert fatigue + weak rationale QA" },
          { k: "retro_sars", v: "11 reviewed → 6 filed" },
          { k: "controls", v: "QA sampling + rule tuning" },
          { k: "status", v: "remediating" },
        ],
        payload: '{"retro":11,"filed":6,"cause":"fatigue+QA","controls":"added"}',
      },
      {
        node: 6,
        event: "07 · Report issued",
        title: "Examiner's report lands",
        caption:
          "The report states scope, methodology, sample, findings with extrapolation to the population, management's response, and required remediation with deadlines. A good lookback doesn't just find misses — it proves the process that finds them is now stronger.",
        fields: [
          { k: "time", v: "T+8w" },
          { k: "actor", v: "Examiner" },
          { k: "system", v: "Exam report" },
          { k: "event", v: "report.issued" },
          { k: "contents", v: "scope · method · findings · response · remediation" },
          { k: "extrapolation", v: "sample → population stated" },
          { k: "rating", v: "matters for exam conclusion" },
          { k: "status", v: "issued" },
        ],
        payload: '{"issued":true,"method":"disclosed","findings":3,"remediation":"tracked"}',
      },
    ],
    quiz: [
      {
        q: "Why pull the full population before sampling?",
        options: [
          "It's required by regulation",
          "Population statistics reveal tuning problems (e.g. SAR rate below peer band) before any file is opened — and you can't sample what you haven't counted",
          "To bill the client more",
          "Sampling is illegal without it",
        ],
        answer: 1,
        explain:
          "The population profile is itself evidence: a 0.4% SAR rate against a 0.8–1.5% peer band is a finding before review starts. You also need the population to extrapolate sample findings defensibly.",
      },
      {
        q: "Why re-disposition alerts 'blind'?",
        options: [
          "To save time",
          "To avoid anchoring bias — seeing the original conclusion contaminates the independent judgement the lookback exists to test",
          "Because original rationales are always wrong",
          "Regulators require blind review",
        ],
        answer: 1,
        explain:
          "Anchoring is the core threat to lookback validity: a reviewer who sees 'closed — no suspicious activity' will unconsciously confirm it. Blind re-review produces an honest variance measure.",
      },
      {
        q: "What's the difference between a finding and a criticism?",
        options: [
          "Nothing — they're the same",
          "A finding is quantified, evidenced and tied to a remediation with an owner and deadline",
          "Criticisms are always wrong",
          "Findings are only for SAR misses",
        ],
        answer: 1,
        explain:
          "Examiner-grade findings are specific (11 missed SARs, not 'some'), evidenced (sample → population extrapolation), and closed-loop (root cause + remediation + deadline). Anecdotes and blanket criticism don't survive QA.",
      },
    ],
    order: [0, 1, 3, 4, 6],
  },
];

export function sessionBySlug(slug: string): LifecycleSession | undefined {
  return LIFECYCLE_SESSIONS.find((s) => s.slug === slug);
}
