// Interactive study distillations of the regulatory PDFs in /public/resources.
// Each lesson condenses the source document into sections + checkpoint
// questions — the "read → check → move on" loop, not a PDF download.

export interface DocSection {
  title: string;
  points: string[];
}

export interface DocCheck {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface DocLesson {
  id: string;
  title: string;
  source: string;
  year: string;
  pdf: string;
  why: string;
  minutes: number;
  accent: string;
  sections: DocSection[];
  checks: DocCheck[];
}

export const DOC_LESSONS: DocLesson[] = [
  {
    id: "fatf-recommendations-2012",
    title: "FATF 40 Recommendations",
    source: "Financial Action Task Force",
    year: "2012 (updated)",
    pdf: "/resources/fatf-recommendations-2012.pdf",
    why: "The global AML/CFT standard — every national law (PMLA, BSA, MLR) is built on it. Interviewers and examiners assume you know its shape.",
    minutes: 12,
    accent: "text-sky-300",
    sections: [
      {
        title: "What the 40 Recommendations are",
        points: [
          "The international standard for AML/CFT — countries are measured against it in FATF mutual evaluations.",
          "Revised in 2012 to add effectiveness testing: it's no longer enough to have laws on paper — supervisors must show outcomes.",
          "Organised in chapters: AML/CFT policies & coordination, money laundering & confiscation, terrorist financing & proliferation, preventive measures, transparency & BO, FATF institutional, international cooperation.",
        ],
      },
      {
        title: "The preventive-measures core (R.10–R.23)",
        points: [
          "R.10 Customer Due Diligence — the anchor: identify and verify customers, understand beneficial ownership, understand the purpose of the relationship.",
          "R.11 Record keeping — 5 years minimum.",
          "R.12 PEPs — senior management approval, source of wealth/funds, enhanced monitoring for foreign PEPs.",
          "R.13 Correspondent banking — assess the respondent's AML controls before onboarding.",
          "R.15–R.17 New technology, wire transfers, reliance on third parties — each carries its own controls.",
        ],
      },
      {
        title: "Reporting & the FIU chain",
        points: [
          "R.20 STRs — financial institutions must report suspicious transactions to the FIU; tipping off is prohibited.",
          "The FIU (FIU-IND, FinCEN, NCA-UKFIU…) analyses and disseminates intelligence to law enforcement.",
          "R.33–R.35 cover FIU powers, cash couriers and measures against the financing of proliferation (WMD).",
        ],
      },
      {
        title: "Why it matters for your work",
        points: [
          "Every control you operate — CDD, screening, TM, STR filing — traces back to a Recommendation number. Citing 'R.10' or 'R.20' in a case file signals fluency.",
          "Mutual evaluation reports grade countries; grey/black-listing follows — which is why 'high-risk jurisdiction' lists exist.",
        ],
      },
    ],
    checks: [
      {
        q: "Which Recommendation is the anchor of customer due diligence?",
        options: ["R.10", "R.20", "R.24", "R.33"],
        answer: 0,
        explain: "R.10 is CDD — identify/verify customers, understand BO and relationship purpose. R.20 is STR reporting, R.24 is BO of legal persons, R.33 is FIU powers.",
      },
      {
        q: "What did the 2012 revision add that earlier versions lacked?",
        options: [
          "Effectiveness testing — outcomes, not just technical compliance",
          "The 40 Recommendations themselves",
          "Beneficial ownership requirements",
          "Terrorist financing chapter",
        ],
        answer: 0,
        explain: "The 2012 revision kept the Recommendations but added the requirement to assess effectiveness — laws on paper aren't enough; supervisors must show real-world outcomes.",
      },
      {
        q: "A foreign PEP wants to open an account. Under the Recommendations, what must happen?",
        options: [
          "EDD: senior management approval, source of wealth/funds, enhanced monitoring",
          "Standard CDD only — PEPs are not higher risk",
          "Decline all PEP relationships automatically",
          "File a suspicious transaction report immediately",
        ],
        answer: 0,
        explain: "R.12 requires senior management approval, source of wealth and source of funds for foreign PEPs, plus enhanced ongoing monitoring. Not automatic decline, not immediate STR.",
      },
    ],
  },
  {
    id: "fincen-sar-narrative-guidance",
    title: "FinCEN — Writing a Quality SAR Narrative",
    source: "US FinCEN",
    year: "2003",
    pdf: "/resources/fincen-sar-narrative-guidance.pdf",
    why: "The US regulator's own guidance on what makes a SAR useful — the difference between a report that triggers an investigation and one that gets filed and forgotten.",
    minutes: 8,
    accent: "text-emerald-300",
    sections: [
      {
        title: "Purpose of the SAR",
        points: [
          "SARs report known or suspected violations of law — suspicion, not proof, is the trigger.",
          "They exist so law enforcement can act: a good SAR gives investigators names, dates, amounts and a theory to work from.",
          "Narrative quality directly affects whether FinCEN/law enforcement picks up the case.",
        ],
      },
      {
        title: "Collecting the right information",
        points: [
          "Subject identity: full name, DOB, address, ID numbers, account numbers — for entities, registration and UBOs.",
          "The activity: dates, amounts, currencies, counterparties, channels.",
          "The 'why suspicious': which red flags or typology the facts match.",
          "What was done: KYC refresh, screening, prior alerts — the investigative trail.",
        ],
      },
      {
        title: "Organizing the narrative",
        points: [
          "Lead with a one-paragraph summary an examiner can read first.",
          "Then chronological detail: what happened, when, how much, through which channels.",
          "Link facts to the typology — 'structuring', 'layering' — rather than asserting conclusions.",
          "Include what remains unknown; gaps are often the most useful part for investigators.",
        ],
      },
      {
        title: "Sufficient vs insufficient (the examiners' test)",
        points: [
          "Insufficient: 'Customer is suspicious' — no facts, no dates, no amounts.",
          "Sufficient: 'Nine deposits of $8,900–$9,900 totalling $87,300 over 12 days, each wired within 48 hours to Logistics Plus LLC' — facts an investigator can verify.",
          "Every material fact should be specific enough to check against records.",
        ],
      },
    ],
    checks: [
      {
        q: "What triggers the obligation to file a SAR?",
        options: [
          "Knowledge or suspicion of illegal activity — proof is not required",
          "Proof of a crime beyond reasonable doubt",
          "Any transaction over $10,000",
          "Customer request",
        ],
        answer: 0,
        explain: "SARs are suspicion-based reports — 'known or suspected violations of law'. Proof thresholds belong to law enforcement, not the filing institution.",
      },
      {
        q: "Which narrative would a FinCEN examiner rate as sufficient?",
        options: [
          "'Subject made 14 cash deposits of $9,400–$9,900 across 3 days at different branches, all under the CTR threshold'",
          "'Subject appears to be laundering money through structured deposits'",
          "'Customer behaviour is unusual and warrants reporting'",
          "'See attached spreadsheet for details'",
        ],
        answer: 0,
        explain: "Sufficient narratives contain verifiable facts — dates, amounts, channels, the pattern. Conclusions without facts can't be investigated.",
      },
      {
        q: "Why include what remains unknown in a SAR?",
        options: [
          "It shows the limits of the investigation and gives investigators leads to pursue",
          "It reduces the institution's liability",
          "Regulations require listing every unanswered question",
          "It isn't useful — omit it",
        ],
        answer: 0,
        explain: "Documenting unknowns demonstrates thoroughness and hands investigators the open threads — often the most actionable part of the report.",
      },
    ],
  },
  {
    id: "fatf-pep-guidance",
    title: "FATF PEP Guidance (R.12 & R.22)",
    source: "Financial Action Task Force",
    year: "2013",
    pdf: "/resources/fatf-pep-guidance.pdf",
    why: "The authoritative guidance on politically exposed persons — who counts, for how long, and exactly what EDD foreign PEPs require.",
    minutes: 10,
    accent: "text-violet-300",
    sections: [
      {
        title: "Who is a PEP",
        points: [
          "An individual entrusted with a prominent public function — heads of state, ministers, senior officials, judges, senior military, party officials, SOE executives.",
          "Foreign PEPs get the strictest treatment; domestic PEPs and international-organisation PEPs are risk-based.",
          "RCA (relatives and close associates) inherit scrutiny — family members and known associates are treated as PEP-linked.",
        ],
      },
      {
        title: "How long does PEP status last",
        points: [
          "FATF expects at least 12–18 months after leaving office before status can lapse — many firms keep it longer for high-risk roles.",
          "Status doesn't expire automatically; the FI decides based on residual risk.",
          "Once identified, the PEP classification must be kept under review — people move in and out of office.",
        ],
      },
      {
        title: "Required measures for foreign PEPs (R.12)",
        points: [
          "Senior management approval before onboarding or continuing the relationship.",
          "Establish source of wealth AND source of funds — where the money came from, not just the job.",
          "Enhanced ongoing monitoring — more frequent reviews, lower alert thresholds.",
          "For life insurance policies with higher risks, similar measures apply at payout/relationship level.",
        ],
      },
      {
        title: "Identifying PEPs — sources that work",
        points: [
          "Commercial databases and government PEP lists are the backbone — but coverage is imperfect.",
          "Adverse media and internet searches catch what lists miss.",
          "Customer self-declarations help but can't be relied on alone.",
          "Rescreening matters: someone can become a PEP after onboarding — periodic and event-driven reviews catch this.",
        ],
      },
    ],
    checks: [
      {
        q: "Under R.12, which measures are mandatory for foreign PEPs?",
        options: [
          "Senior management approval + source of wealth/funds + enhanced monitoring",
          "Standard CDD with annual review",
          "Automatic account closure",
          "SAR filing within 24 hours",
        ],
        answer: 0,
        explain: "R.12 requires senior management approval, establishing source of wealth and source of funds, and enhanced ongoing monitoring for foreign PEPs.",
      },
      {
        q: "A customer was a junior minister until 8 months ago. Is she still a PEP?",
        options: [
          "Likely yes — FATF expects PEP status to persist at least 12–18 months after leaving office",
          "No — PEP status ends the day they leave office",
          "Only if she still holds a party position",
          "PEP status applies only to serving officials",
        ],
        answer: 0,
        explain: "FATF expects PEP status to continue for a period (commonly 12–18 months, often longer for high-risk roles) after leaving public office.",
      },
      {
        q: "Why is rescreening for PEP status important?",
        options: [
          "People can be appointed to prominent public functions after onboarding",
          "PEP lists update weekly and old data is worthless",
          "It's only needed for annual reviews",
          "PEPs change their names frequently",
        ],
        answer: 0,
        explain: "A customer can become a PEP at any point — periodic and event-driven rescreening catches status changes that onboarding screening missed.",
      },
    ],
  },
  {
    id: "ffiec-bsa-aml-manual-cdd-bo",
    title: "FFIEC BSA/AML Manual — CDD & Beneficial Ownership",
    source: "US FFIEC",
    year: "2014 (exam manual)",
    pdf: "/resources/ffiec-bsa-aml-manual-cdd-bo.pdf",
    why: "The actual exam manual US bank examiners use — knowing its CDD/BO expectations tells you exactly what a BSA/AML exam will probe.",
    minutes: 12,
    accent: "text-amber-300",
    sections: [
      {
        title: "What examiners test",
        points: [
          "The manual is the checklist examiners work from — every expectation in it is a potential finding.",
          "CDD volume covers customer identification, beneficial ownership, ongoing CDD and EDD for higher-risk customers.",
          "Examiners look for a risk-based program — not checkbox compliance.",
        ],
      },
      {
        title: "CDD fundamentals",
        points: [
          "Identify and verify the customer — documentary and non-documentary methods.",
          "Understand the nature of the customer's business and expected activity.",
          "Ongoing CDD: update customer information on a risk-based schedule and when risk events occur.",
          "Higher-risk customers (PEPs, high-risk geographies, complex ownership) get EDD.",
        ],
      },
      {
        title: "Beneficial ownership — the two-prong test",
        points: [
          "Ownership prong: each individual owning 25% or more of the equity interests (directly or indirectly).",
          "Control prong: a single individual with significant responsibility to control/manage the entity — even with no equity.",
          "Both prongs must be identified and verified — a company can have several 25%+ owners AND a controlling manager.",
          "Trusts, foundations and SPVs need look-through to the natural persons behind them.",
        ],
      },
      {
        title: "Common exam findings",
        points: [
          "Collecting BO certifications but never verifying the information.",
          "Missing the control prong — only checking share registers.",
          "No process for ongoing CDD updates when customer risk changes.",
          "EDD applied inconsistently — some high-risk customers get full EDD, others don't.",
        ],
      },
    ],
    checks: [
      {
        q: "Under the CDD rule, what are the two beneficial-ownership prongs?",
        options: [
          "Ownership (≥25% equity) and control (significant management responsibility)",
          "Direct and indirect ownership only",
          "Domestic and foreign owners",
          "Legal and beneficial owners",
        ],
        answer: 0,
        explain: "The CDD rule requires identifying individuals under BOTH prongs: ≥25% equity ownership AND the person with significant responsibility to control the entity — even with zero equity.",
      },
      {
        q: "A customer's risk profile changes — new adverse media, expanded into a high-risk corridor. What should happen?",
        options: [
          "Event-driven CDD review: refresh information, re-rate risk, apply EDD if now high-risk",
          "Nothing until the next scheduled periodic review",
          "Close the account automatically",
          "File a SAR immediately",
        ],
        answer: 0,
        explain: "Ongoing CDD is event-driven — material risk changes trigger a review, possible re-rating and EDD, independent of the periodic cycle.",
      },
      {
        q: "Which is a typical BSA/AML exam finding on beneficial ownership?",
        options: [
          "Collecting BO forms but never verifying the information against reliable sources",
          "Asking customers for too much documentation",
          "Applying EDD to every customer regardless of risk",
          "Using the 25% threshold for individuals only",
        ],
        answer: 0,
        explain: "The classic finding: BO certifications collected but unverified. Certification without verification doesn't satisfy the rule — examiners test whether you actually checked.",
      },
    ],
  },
  {
    id: "wolfsberg-msa-monitoring",
    title: "Wolfsberg — Effective Monitoring for Suspicious Activity",
    source: "The Wolfsberg Group",
    year: "2024",
    pdf: "https://wolfsberg-group.org/news/the-wolfsberg-group-publishes-its-second-statement-on-effective-monitoring-for-suspicious-activity",
    why: "How the world's largest banks are told to measure whether transaction monitoring actually works — the difference between alert volume and real detection.",
    minutes: 7,
    accent: "text-rose-300",
    sections: [
      {
        title: "MSA, not just TM",
        points: [
          "The paper reframes 'transaction monitoring' as Monitoring for Suspicious Activity (MSA) — transactions are only part of the picture.",
          "Customer behaviour AND customer attributes combined with transactions give broader insight than transaction rules alone.",
          "TM is a subset of MSA — which can also cover ongoing CDD, employee/vendor/counterparty activity.",
        ],
      },
      {
        title: "The Wolfsberg Factors",
        points: [
          "Comply with AML/CTF laws and regulations.",
          "Provide highly useful information to government agencies in defined priority areas.",
          "Establish reasonable, risk-based controls to mitigate the FI being used for illicit activity.",
          "FIs are measured on effectiveness and outcomes — not just having a program.",
        ],
      },
      {
        title: "What effective monitoring looks like",
        points: [
          "Monitoring is calibrated to the FI's own risk profile — size, footprint, customers, risk appetite; no one-size-fits-all.",
          "Alert quality beats alert quantity — a tuned system produces fewer, better alerts.",
          "Coverage matters: scenarios should map to the typologies actually seen in your customer base and corridors.",
          "Feedback loops: dispositions, QA results and SAR outcomes should tune the rules.",
        ],
      },
    ],
    checks: [
      {
        q: "Why does the Wolfsberg paper prefer 'MSA' over 'transaction monitoring'?",
        options: [
          "Suspicious activity includes customer attributes and behaviour beyond transactions alone",
          "Transaction monitoring is outdated technology",
          "MSA is a legal requirement in Switzerland",
          "It's just terminology — no practical difference",
        ],
        answer: 0,
        explain: "MSA casts a wider net: transactions plus customer behaviour and attributes — and can extend to employees, vendors and counterparties. TM is a subset.",
      },
      {
        q: "A TM system generates 10,000 alerts/month at 2% true-positive rate. What's the effectiveness problem?",
        options: [
          "Alert quality is poor — tuning should raise precision, not just volume",
          "The system needs more scenarios",
          "10,000 alerts is too few for a large bank",
          "Nothing — high volume means thorough coverage",
        ],
        answer: 0,
        explain: "Wolfsberg's effectiveness lens measures useful output, not alert count. A 2% TP rate means massive analyst waste — tuning scenarios to actual typologies is the fix.",
      },
      {
        q: "Who should define a financial institution's monitoring scope?",
        options: [
          "The FI itself, based on its size, customers, footprint and risk appetite",
          "The regulator's standard scenario pack",
          "The TM vendor's default ruleset",
          "Whatever generates the fewest alerts",
        ],
        answer: 0,
        explain: "The paper is explicit: no one-size-fits-all FCRM programme — each FI builds monitoring around its own risk profile and is supervised accordingly.",
      },
    ],
  },
  {
    id: "fatf-va-red-flag-indicators",
    title: "FATF — Virtual Asset Red Flag Indicators",
    source: "Financial Action Task Force",
    year: "2020",
    pdf: "/resources/fatf-va-red-flag-indicators.pdf",
    why: "The FATF's own list of crypto money-laundering red flags — essential for anyone touching VASP compliance, travel rule or chain analytics.",
    minutes: 9,
    accent: "text-cyan-300",
    sections: [
      {
        title: "Transaction-level red flags",
        points: [
          "Rapid movement of funds through multiple wallets or VASPs — layering on-chain.",
          "Transactions structured just below identification thresholds.",
          "Use of mixers/tumblers, privacy coins, or anonymising services.",
          "Round-tripping: funds in and out of the same wallet with no apparent purpose.",
        ],
      },
      {
        title: "Pattern-level red flags",
        points: [
          "Fan-in/fan-out structures — many sources converging or one source splitting to many.",
          "Dormant wallets reactivated for burst activity.",
          "Peel chains — sequential forwarding through fresh addresses.",
          "Interaction with sanctioned or high-risk services.",
        ],
      },
      {
        title: "Anonymity & counterparty red flags",
        points: [
          "Unhosted wallets (self-custody) receiving institutional-size flows.",
          "Counterparties that are unregistered or unlicensed VASPs.",
          "Nested services — exchanges using other exchanges' wallets to obscure origin.",
          "Inability or refusal to provide source-of-funds information.",
        ],
      },
      {
        title: "Geography & source-of-wealth flags",
        points: [
          "Flows to/from high-risk jurisdictions and FATF grey/black-list countries.",
          "Source of funds inconsistent with the customer's profile or declared wealth.",
          "Use of virtual assets to obscure the origin of fiat proceeds.",
        ],
      },
    ],
    checks: [
      {
        q: "A wallet receives from 200 unrelated addresses then forwards ~95% to one exchange deposit address. Which FATF flag cluster does this match?",
        options: [
          "Fan-in aggregation + layering — possible mule or consolidation pattern",
          "Normal savings behaviour",
          "Dividend income from staking",
          "Exchange hot-wallet operations",
        ],
        answer: 0,
        explain: "Fan-in aggregation (many sources converging) followed by near-total redistribution is the classic consolidation/layering pattern FATF flags.",
      },
      {
        q: "Why are unhosted wallets a red flag in institutional flows?",
        options: [
          "They bypass VASP controls — no KYC/AML visibility on the receiving side",
          "They're illegal in all jurisdictions",
          "They only matter for amounts over $1M",
          "They can't receive fiat on-ramps",
        ],
        answer: 0,
        explain: "Unhosted wallets have no accountable VASP — institutional-scale flows to them escape the AML controls that regulated exchanges apply.",
      },
      {
        q: "A customer's exchange account shows repeated deposits from mixer-associated addresses. First step?",
        options: [
          "EDD: verify source of funds, assess mixer exposure, consider off-boarding — document everything",
          "Close the account and file SAR same day automatically",
          "Ignore it — mixers are legal in most places",
          "Ask the customer to self-certify and continue",
        ],
        answer: 0,
        explain: "Mixer interaction is a red flag requiring investigation — EDD on source of funds, risk assessment and documented disposition, not reflexive closure or dismissal.",
      },
    ],
  },
  {
    id: "fiu-ind-amlcft-guidelines-2023",
    title: "FIU-IND AML/CFT Guidelines for Virtual Digital Assets",
    source: "FIU-India",
    year: "2023",
    pdf: "/resources/fiu-ind-amlcft-guidelines-2023.pdf",
    why: "India's binding rules for crypto service providers — registration, Travel Rule, sanctions screening on VDA transfers. Essential for anyone serving Indian users.",
    minutes: 10,
    accent: "text-orange-300",
    sections: [
      {
        title: "Who must comply",
        points: [
          "Service Providers (SPs) to the VDA sector — exchanges, custodians, transfer services — must register as Reporting Entities with FIU-IND.",
          "PMLA obligations apply fully: CDD/KYC, transaction monitoring, STR/CTR reporting.",
          "A designated Director and Principal Officer must be appointed — same model as banks.",
        ],
      },
      {
        title: "Core obligations",
        points: [
          "Board/senior-management sign-off on the AML/CFT/CPF program.",
          "KYC/CDD norms plus EDD for higher-risk customers.",
          "Sanctions screening specifically required for VDA transfers — not just fiat.",
          "Counterparty due diligence and correspondent-relationship controls.",
          "No tipping-off; records retained per PMLA s.12(3).",
        ],
      },
      {
        title: "The Travel Rule & VDA transfers",
        points: [
          "Originator and beneficiary information must travel with VDA transfers above thresholds — same principle as FATF R.16 for wires.",
          "VASPs must screen transfers against sanctions lists before execution.",
          "ICOs/ITOs and specific VDA transfer types have additional obligations.",
        ],
      },
      {
        title: "Reporting",
        points: [
          "STRs to FIU-IND within the statutory window (7 days from suspicion).",
          "NPO receipts have separate reporting requirements.",
          "Risk-based assessment must be documented and board-approved.",
        ],
      },
    ],
    checks: [
      {
        q: "What must a VDA service provider do before commencing operations in India?",
        options: [
          "Register as a Reporting Entity with FIU-IND and appoint a Principal Officer",
          "Get an RBI payment aggregator licence only",
          "Register with SEBI as an intermediary",
          "Nothing — crypto is unregulated in India",
        ],
        answer: 0,
        explain: "FIU-IND's 2023 guidelines make VDA service providers Reporting Entities under PMLA — registration plus designated Director/Principal Officer is mandatory.",
      },
      {
        q: "What does the Travel Rule require for VDA transfers?",
        options: [
          "Originator and beneficiary information must accompany the transfer",
          "All transfers must be reported to FIU-IND in advance",
          "Only transfers over ₹10 lakh need documentation",
          "VASPs must verify wallet ownership for every transfer",
        ],
        answer: 0,
        explain: "The Travel Rule (mirroring FATF R.16) requires originator/beneficiary information to travel with covered VDA transfers — enabling the receiving VASP to apply AML controls.",
      },
      {
        q: "Which is unique to India's VDA guidelines vs generic AML rules?",
        options: [
          "Explicit sanctions screening obligation on VDA transfers themselves",
          "A 30-day STR deadline",
          "Exemption for sub-₹50,000 transactions",
          "No KYC requirement for P2P transfers",
        ],
        answer: 0,
        explain: "The guidelines specifically mandate sanctions screening for VDA transfers — crypto moves can't bypass the list checks applied to fiat.",
      },
    ],
  },
  {
    id: "fincen-funnel-accounts-advisory",
    title: "FinCEN — Funnel Accounts & TBML Advisory",
    source: "US FinCEN",
    year: "2014",
    pdf: "/resources/fincen-funnel-accounts-advisory.pdf",
    why: "A short, classic advisory on one of the most reliable typologies — funnel/interstate accounts used to move bulk cash and fund trade-based laundering.",
    minutes: 6,
    accent: "text-lime-300",
    sections: [
      {
        title: "What a funnel account is",
        points: [
          "An account in one geographic area receiving multiple cash deposits — often just under reporting thresholds — with funds withdrawn in a DIFFERENT area shortly after.",
          "Deposits and withdrawals happen with little time between them — the account is a pass-through, not a store of value.",
          "Also called interstate or out-of-state funnel account activity.",
        ],
      },
      {
        title: "Why criminals use them",
        points: [
          "Context: Mexico's USD cash restrictions pushed cartels to move bulk currency through US accounts instead.",
          "Funnel accounts consolidate scattered cash deposits into single accounts, then move funds onward — often into TBML (trade-based money laundering) schemes to buy goods.",
          "Multiple funnel accounts sometimes feed one consolidated account before withdrawal.",
        ],
      },
      {
        title: "Detection — what to look for",
        points: [
          "Cash deposits clustered below CTR thresholds across branches or regions.",
          "Rapid outflow after deposits — same-day or next-day withdrawal patterns.",
          "Geographic mismatch: deposit location vs customer profile vs withdrawal location.",
          "Accounts opened with weak/false documentation, used briefly, then abandoned.",
        ],
      },
    ],
    checks: [
      {
        q: "The defining feature of a funnel account is…",
        options: [
          "Cash deposits in one area, withdrawals in another, with minimal time elapsed",
          "Large international wire transfers",
          "Multiple credit card purchases",
          "Account opened by a corporate entity",
        ],
        answer: 0,
        explain: "Funnel accounts receive scattered cash deposits in one geography and remit the consolidated funds from another — quickly — making the account a pass-through.",
      },
      {
        q: "Why did funnel account activity rise after Mexico's cash restrictions?",
        options: [
          "Criminals needed alternative ways to move bulk USD proceeds — funnel accounts + TBML replaced direct cash movement",
          "Mexican banks started reporting all US cash deposits",
          "The US lowered CTR thresholds",
          "Coincidence — unrelated to the restrictions",
        ],
        answer: 0,
        explain: "FinCEN's advisory links the rise directly to Mexico's limits on USD cash deposits — funnel accounts became the workaround for moving illicit proceeds.",
      },
      {
        q: "Which pattern most suggests a funnel account?",
        options: [
          "14 sub-threshold cash deposits across 3 states, then a single $120k wire out next day",
          "Monthly payroll deposits matching salary",
          "Quarterly dividend reinvestment",
          "One large wire from a known employer",
        ],
        answer: 0,
        explain: "Scattered sub-threshold cash deposits across geographies followed by rapid consolidated outflow is the textbook funnel signature.",
      },
    ],
  },
  {
    id: "ukfiu-better-quality-sars",
    title: "UKFIU — Better Quality SARs",
    source: "UK Financial Intelligence Unit / NCA",
    year: "2020",
    pdf: "/resources/ukfiu-better-quality-sars.pdf",
    why: "The UK's own guide to what makes a SAR actionable — DAML requests, POCA vs TACT filing routes, and the field-level detail examiners and LE expect.",
    minutes: 9,
    accent: "text-purple-300",
    sections: [
      {
        title: "Why SAR quality matters",
        points: [
          "A good SAR lets UKFIU and LE answer: who is doing what, with whom, when, why, where and how — in that order.",
          "Quality drives prioritisation — SARs requesting a defence against money laundering (DAML) or needing urgent investigation rise to the top when they're specific.",
          "SARs are filed under POCA 2002 or TACT 2000 depending on the suspected offence — the route changes what must be included.",
        ],
      },
      {
        title: "POCA vs TACT — pick the right route",
        points: [
          "POCA covers proceeds of crime (money laundering); TACT covers terrorism offences — submitting under the wrong Act slows triage.",
          "Regulated-sector reporters have extra POCA duties: identity of persons involved, whereabouts of criminal property, and anything believed to assist identification.",
          "DAML requests (defence against money laundering) sit inside the SAR — the prohibited act you want to carry out must be described.",
        ],
      },
      {
        title: "Field-level expectations",
        points: [
          "Be clear and concise — structured fields over narrative walls.",
          "Reason for suspicion must be specific: the facts, not 'customer seems suspicious'.",
          "Complete every applicable field for individuals AND businesses/trusts/other entities — addresses, transaction details, source types.",
          "Financial transaction fields need dates, amounts, currencies and account references — enough for LE to pull records.",
        ],
      },
      {
        title: "Common quality failures",
        points: [
          "Vague suspicion narratives with no verifiable facts.",
          "Missing entity-level detail — SAR covers the person but not the company structure behind them.",
          "Wrong Act (POCA vs TACT) or missing DAML request where one was needed.",
          "Leaving optional fields blank that contained the actual red-flag evidence.",
        ],
      },
    ],
    checks: [
      {
        q: "What determines whether a UK SAR goes under POCA or TACT?",
        options: [
          "The suspected offence — proceeds of crime vs terrorism offence",
          "The reporter's firm size",
          "The transaction amount",
          "Whether the customer is a PEP",
        ],
        answer: 0,
        explain: "POCA covers money laundering/proceeds of crime; TACT covers terrorism offences. The route determines required fields and triage priority.",
      },
      {
        q: "A regulated firm wants to release funds for a transaction it suspects involves criminal property. What does it need?",
        options: [
          "A SAR with a DAML request describing the prohibited act",
          "A CTR filing",
          "Internal audit sign-off only",
          "A PEP screening refresh",
        ],
        answer: 0,
        explain: "The defence against money laundering (DAML) request inside a POCA SAR is what lets a firm proceed with a prohibited act — it must describe the act and property concerned.",
      },
      {
        q: "Which is a classic SAR quality failure per UKFIU?",
        options: [
          "Narrative says 'customer is suspicious' with no dates, amounts or verifiable facts",
          "Including the customer's account number",
          "Listing both individual and entity subjects",
          "Describing the prohibited act for a DAML request",
        ],
        answer: 0,
        explain: "Conclusions without verifiable facts can't be investigated — UKFIU explicitly calls out vague suspicion as the top quality failure.",
      },
    ],
  },
  {
    id: "fatf-rba-banking-sector",
    title: "FATF — Risk-Based Approach Guidance: Banking Sector",
    source: "Financial Action Task Force",
    year: "2014",
    pdf: "/resources/fatf-rba-banking-sector.pdf",
    why: "How FATF expects banks to actually implement the risk-based approach — customer risk factors, product/channel risk and the consequences of getting RBA wrong.",
    minutes: 11,
    accent: "text-blue-300",
    sections: [
      {
        title: "What the RBA is",
        points: [
          "The RBA allocates AML/CFT effort proportionally to risk — high-risk customers/products get more scrutiny, low-risk get less.",
          "It's not 'no controls for low risk' — it's calibrated controls: the depth of CDD and monitoring matches the assessed risk.",
          "The approach is sector-specific: this guidance translates the 40 Recommendations into banking practice.",
        ],
      },
      {
        title: "Customer risk factors",
        points: [
          "Who they are: PEPs, adverse media, complex ownership, shell-company indicators.",
          "Where they operate: high-risk jurisdictions, sanctions exposure, unusual corridors.",
          "What they do: business model, source of funds/wealth plausibility, expected activity profile.",
          "How they behave: deviations from declared profile, structuring patterns, third-party funding.",
        ],
      },
      {
        title: "Product, channel & geography risk",
        points: [
          "Products: correspondent banking, trade finance, private banking, e-money — each carries distinct ML/TF exposure.",
          "Channels: non-face-to-face onboarding, agents, ATMs — weaker KYC control points.",
          "Geography: customer location AND transaction corridors — both matter for risk scoring.",
        ],
      },
      {
        title: "RBA done wrong — the pitfalls",
        points: [
          "Treating RBA as a reason to under-invest in controls — supervisors penalise 'risk-based' programs that don't actually manage risk.",
          "Static risk ratings — risk must be refreshed on triggers and periodically.",
          "Ignoring the inherent-vs-residual distinction: controls reduce residual risk, they don't erase inherent risk.",
          "One-size-fits-all scoring models that miss typologies specific to the bank's footprint.",
        ],
      },
    ],
    checks: [
      {
        q: "Under the FATF RBA, what does 'risk-based' actually require?",
        options: [
          "Calibrating CDD and monitoring depth to assessed ML/TF risk — not eliminating controls",
          "Applying the same controls to every customer for fairness",
          "Skipping CDD for customers rated low-risk",
          "Outsourcing all risk decisions to the TM vendor",
        ],
        answer: 0,
        explain: "RBA means proportionate effort — high-risk gets enhanced measures, low-risk still gets baseline controls. It's calibration, not exemption.",
      },
      {
        q: "Which is a product/channel risk factor, not a customer factor?",
        options: [
          "Correspondent banking relationships with nested respondents",
          "Customer is a domestic PEP",
          "Customer's adverse media history",
          "Customer's declared source of wealth",
        ],
        answer: 0,
        explain: "Correspondent banking is a product/relationship type carrying its own ML/TF exposure — customer factors are who/where/what/behaviour attributes of the person.",
      },
      {
        q: "A bank's risk model rates a customer 'low' and never refreshes it despite the customer expanding into high-risk corridors. What's the supervisory problem?",
        options: [
          "Risk ratings must be dynamic — triggers and periodic reviews keep them current",
          "Nothing — initial rating stands for the relationship lifetime",
          "Only PEPs need refreshes",
          "The TM system handles it automatically",
        ],
        answer: 0,
        explain: "FATF RBA guidance expects risk assessments to be kept under review — static ratings that ignore material changes are a classic supervisory finding.",
      },
    ],
  },
  {
    id: "bis-sound-aml-management",
    title: "BCBS — Sound Management of ML/FT Risks",
    source: "Basel Committee on Banking Supervision",
    year: "2014 (rev. 2020)",
    pdf: "/resources/bis-sound-management-aml.pdf",
    why: "The Basel Committee's blueprint for bank AML programs — governance, three lines of defence, transaction monitoring and customer acceptance policy. The 'how a program should be built' document.",
    minutes: 12,
    accent: "text-red-300",
    sections: [
      {
        title: "Essential elements of sound ML/FT risk management",
        points: [
          "Board and senior management ownership — AML is a board-level responsibility, not a compliance-only function.",
          "Risk assessment first: understand your ML/FT risks before designing controls.",
          "The three lines of defence: business owns risk, compliance oversees, internal audit verifies.",
        ],
      },
      {
        title: "The three lines of defence",
        points: [
          "First line — business units: own the customer relationship and day-to-day AML controls.",
          "Second line — compliance/AML function: policy, monitoring oversight, regulatory liaison.",
          "Third line — internal audit: independent assurance that the program actually works.",
          "Each line needs real authority and resources — a 'paper' second line fails exams.",
        ],
      },
      {
        title: "Customer acceptance policy (CAP)",
        points: [
          "A documented policy defining which customers the bank will NOT serve — prohibited jurisdictions, unacceptable business types, PEP restrictions.",
          "CAP must be risk-based and approved at board/senior level.",
          "Know-your-customer feeds the CAP: onboarding decisions should reference the documented appetite.",
        ],
      },
      {
        title: "Transaction monitoring & CDD expectations",
        points: [
          "TM must be risk-based, documented, and subject to tuning — alert volumes reviewed for quality.",
          "CDD isn't a one-time event: ongoing monitoring triggers refreshes.",
          "Sanctions screening, PEP screening and adverse-media checks are distinct processes with distinct cadences.",
        ],
      },
    ],
    checks: [
      {
        q: "In the three-lines-of-defence model, who owns day-to-day AML controls?",
        options: [
          "First line — the business units owning the customer relationship",
          "Second line — compliance",
          "Third line — internal audit",
          "The regulator",
        ],
        answer: 0,
        explain: "Business units (first line) own the risk and its controls; compliance (second) oversees; internal audit (third) provides independent assurance.",
      },
      {
        q: "What is a Customer Acceptance Policy?",
        options: [
          "A board-approved document defining which customers/businesses the bank will not serve",
          "A sales script for onboarding",
          "The KYC form customers sign",
          "A list of approved vendors",
        ],
        answer: 0,
        explain: "The CAP defines the bank's risk appetite in concrete terms — prohibited customer types, jurisdictions and products — approved at senior level.",
      },
      {
        q: "Why does BCBS require board-level ownership of ML/FT risk?",
        options: [
          "ML/FT risk is an enterprise risk — governance must sit where strategy and resources are decided",
          "Boards file the SARs personally",
          "Compliance teams are too junior to decide",
          "It's a regulatory formality with no practical effect",
        ],
        answer: 0,
        explain: "BCBS treats ML/FT as a strategic risk requiring board oversight — tone at the top, resourcing and accountability all flow from senior management.",
      },
    ],
  },
  {
    id: "eba-mltf-risk-factors",
    title: "EBA — ML/TF Risk Factors Guidelines",
    source: "European Banking Authority",
    year: "2021 (consolidated 2023)",
    pdf: "/resources/eba-mltf-risk-factors-guidelines.pdf",
    why: "The EU's exhaustive catalogue of customer and product risk factors — the checklist European compliance teams actually score against when rating business relationships.",
    minutes: 10,
    accent: "text-teal-300",
    sections: [
      {
        title: "What the guidelines do",
        points: [
          "Set out factors firms must consider when assessing ML/TF risk of individual business relationships and occasional transactions.",
          "Require CDD depth to be commensurate with the risk identified — risk score drives how much verification you do.",
          "Apply to credit and financial institutions under the EU AMLD — supervisors use them to grade your risk assessment.",
        ],
      },
      {
        title: "Customer risk factors — the big buckets",
        points: [
          "Customer type: corporate complexity, trust/foundation structures, NPOs, cash-intensive businesses.",
          "Ownership & control: opaque structures, bearer shares (historic), complex multi-jurisdiction ownership.",
          "Geography: residence, incorporation, transaction corridors — high-risk third countries weigh heavily.",
          "Products/services used: private banking, correspondent accounts, crypto access.",
        ],
      },
      {
        title: "Behavioural & channel factors",
        points: [
          "Delivery channel: non-face-to-face onboarding carries inherently higher risk absent compensating controls.",
          "Transaction patterns: unusual volumes, round-tripping, activity inconsistent with declared purpose.",
          "Source of funds/wealth: inability or unwillingness to evidence plausibility is itself a risk factor.",
        ],
      },
      {
        title: "Using the factors",
        points: [
          "The list is explicitly non-exhaustive — firms must add factors relevant to their own business.",
          "Risk factors feed BOTH relationship rating and ongoing monitoring thresholds.",
          "Occasional transactions get a lighter-touch version of the same assessment.",
        ],
      },
    ],
    checks: [
      {
        q: "Under EBA guidelines, what must match the ML/TF risk you identify?",
        options: [
          "The extent of your CDD measures — commensurate, not maximal or minimal",
          "The customer's account fees",
          "The frequency of board meetings",
          "Nothing — CDD is always the same depth",
        ],
        answer: 0,
        explain: "The core requirement: CDD intensity must be commensurate with the assessed risk — high risk gets enhanced measures, low risk still gets baseline verification.",
      },
      {
        q: "Which is a delivery-channel risk factor?",
        options: [
          "Onboarding a customer entirely non-face-to-face",
          "Customer is a tax resident of a high-risk country",
          "Business is cash-intensive",
          "Ownership structure includes a trust",
        ],
        answer: 0,
        explain: "Delivery channel is about HOW the relationship is serviced — non-face-to-face onboarding raises risk absent compensating controls. Residence, business type and ownership are separate factor categories.",
      },
      {
        q: "A firm uses only the EBA factor list verbatim with no additions. Is that compliant?",
        options: [
          "Risky — the guidelines state the factors are non-exhaustive; firms must add sector-relevant ones",
          "Fully compliant — the list is exhaustive",
          "Only compliant for small firms",
          "Depends on the regulator's mood",
        ],
        answer: 0,
        explain: "The guidelines explicitly say the factors are not exhaustive — firms must consider other factors appropriate to their business model.",
      },
    ],
  },
  {
    id: "fincen-cvc-msb-guidance",
    title: "FinCEN — CVCs & MSB Registration Guidance",
    source: "US FinCEN",
    year: "2019",
    pdf: "/resources/fincen-cvc-guidance.pdf",
    why: "How FinCEN applies money-transmitter rules to crypto business models — wallet providers, exchanges, payment processors and who must register as an MSB.",
    minutes: 9,
    accent: "text-indigo-300",
    sections: [
      {
        title: "The core rule",
        points: [
          "Accepting and transmitting value that substitutes for currency — including convertible virtual currency — can make you a money transmitter under the BSA.",
          "The test is the business model, not the technology: same activity, same obligations, whether it's dollars or bitcoin.",
          "This guidance consolidates rulings since 2011 — it creates no new rules, it clarifies existing ones.",
        ],
      },
      {
        title: "Who is (and isn't) a money transmitter",
        points: [
          "Exchanges that accept CVC from one person and transmit to another for value → money transmission.",
          "Wallet providers that only custody keys without transmitting → typically not MSBs (though other rules may apply).",
          "Payment processors handling CVC on behalf of merchants → covered when they accept/transmit value.",
          "Software/technology providers with no control over funds → generally outside the rule.",
        ],
      },
      {
        title: "Obligations once you're an MSB",
        points: [
          "Register with FinCEN as an MSB — separate from state money-transmitter licences.",
          "Full BSA program: AML policy, designated compliance officer, independent testing, training.",
          "SAR and CTR obligations apply — including the same suspicious-activity thresholds as banks.",
          "Recordkeeping: funds transfers at $3,000+, MSB records retention requirements.",
        ],
      },
      {
        title: "Common misconceptions",
        points: [
          "'Crypto is anonymous so rules don't apply' — wrong: the BSA applies to value transfer regardless of the asset.",
          "'We're just software' — if you accept and transmit value, the model governs, not the tech.",
          "State licensing ≠ FinCEN registration — you can need both, and they're separate regimes.",
        ],
      },
    ],
    checks: [
      {
        q: "What makes a crypto business a money transmitter under FinCEN's guidance?",
        options: [
          "Accepting and transmitting value that substitutes for currency as a business",
          "Using blockchain technology",
          "Holding customer private keys",
          "Operating a trading matching engine",
        ],
        answer: 0,
        explain: "The trigger is the activity — accepting/transmitting value-substitutes for currency — not the technology. Wallet custody alone typically doesn't qualify.",
      },
      {
        q: "A wallet provider only stores keys and never moves funds. Is it an MSB under this guidance?",
        options: [
          "Generally no — custody without transmission typically falls outside money transmission",
          "Yes — all crypto companies are MSBs",
          "Yes — if it has more than 10,000 users",
          "Only if it's based in the US",
        ],
        answer: 0,
        explain: "The accept-and-transmit test is decisive: pure custody/key-storage providers usually aren't money transmitters, though other BSA obligations can still apply.",
      },
      {
        q: "Once registered as an MSB, which obligations apply?",
        options: [
          "Full BSA program — AML policy, compliance officer, testing, training, SAR/CTR, recordkeeping",
          "Only SAR filing",
          "Only state licensing",
          "None — registration alone satisfies the BSA",
        ],
        answer: 0,
        explain: "MSB registration triggers the full BSA regime — the five pillars of compliance plus SAR/CTR reporting and transaction records.",
      },
    ],
  },
  {
    id: "fatf-bo-legal-persons",
    title: "FATF — Beneficial Ownership of Legal Persons",
    source: "Financial Action Task Force",
    year: "2012/2014",
    pdf: "/resources/fatf-bo-legal-persons.pdf",
    why: "How FATF expects countries to make company ownership transparent — share registers, nominee arrangements and why 'who really owns this company' matters more than paperwork.",
    minutes: 10,
    accent: "text-amber-200",
    sections: [
      {
        title: "Why legal-person BO matters",
        points: [
          "Shell companies and opaque ownership are the primary vehicles for laundering proceeds and hiding terrorist financing.",
          "If you can't identify who ultimately owns/controls a company, you can't assess its ML/TF risk or investigate its flows.",
          "FATF R.24–R.25 require countries to ensure adequate, accurate and timely BO information is available.",
        ],
      },
      {
        title: "The two routes to BO transparency",
        points: [
          "Company route: require legal persons to obtain and hold adequate, accurate and current BO information, and give it to competent authorities on request.",
          "Registry route: a central register of BO — accessible by authorities and, in many implementations, the public or obliged entities.",
          "Nominee shareholders/directors must be disclosed — the nominee isn't the BO.",
        ],
      },
      {
        title: "What 'beneficial owner' means here",
        points: [
          "Natural person(s) who ultimately own or control the legal person — typically through ownership thresholds (25%+ common) or control.",
          "Control can exist without ownership: voting rights, agreements, the ability to appoint/remove directors.",
          "Chains must be looked through — a company owned by companies still ends at natural persons.",
        ],
      },
      {
        title: "Practical failures FATF flags",
        points: [
          "Registers that exist but aren't accurate or current — data collected once at incorporation and never updated.",
          "Bearer shares and nominee arrangements that sever the ownership trail entirely.",
          "Trusts and similar legal arrangements falling outside company-focused rules (R.25 covers them separately).",
          "Obliged entities collecting BO forms but never verifying against the registry or other sources.",
        ],
      },
    ],
    checks: [
      {
        q: "Who is the beneficial owner of a company under FATF's approach?",
        options: [
          "The natural person(s) who ultimately own or control it — looked through any corporate layers",
          "The person whose name is on the share certificate",
          "The registered agent or company secretary",
          "Any shareholder with more than 50%",
        ],
        answer: 0,
        explain: "BO means natural persons with ultimate ownership or control — nominee names on certificates don't count, and ownership thresholds vary but control prongs always apply.",
      },
      {
        q: "A company is owned by another company, which is owned by a trust. Where does the FATF BO trail end?",
        options: [
          "At the natural persons behind the trust — the trail always resolves to natural persons",
          "At the intermediate company — that's sufficient",
          "It doesn't — trust-owned companies are exempt",
          "At the trust itself as a legal person",
        ],
        answer: 0,
        explain: "FATF's look-through approach resolves chains to natural persons — trusts and foundations get separate treatment under R.25 but still end at real people.",
      },
      {
        q: "Why do bearer shares undermine BO transparency regimes?",
        options: [
          "Ownership can change hands with no record — the ownership trail is severed entirely",
          "They're taxed differently",
          "They're illegal everywhere",
          "They only affect public companies",
        ],
        answer: 0,
        explain: "Bearer shares let ownership transfer without any registry update — the exact opposite of 'adequate, accurate and current' BO information.",
      },
    ],
  },
];

export function getDocLesson(id: string): DocLesson | undefined {
  return DOC_LESSONS.find((d) => d.id === id);
}
