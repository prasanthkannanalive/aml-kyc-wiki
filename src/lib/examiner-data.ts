// Examiner findings lab — the regulator / bank-examiner skill:
// given exam evidence about a TM program, identify which candidate
// statements are actual reportable findings (vs true-but-irrelevant
// observations and outright non-issues).

export interface ExaminerOption {
  id: string;
  text: string;
  /** true = this IS a reportable exam finding */
  valid: boolean;
  /** why it's valid / why it's a decoy */
  note: string;
}

export interface ExaminerScenario {
  id: string;
  title: string;
  examArea: string;
  evidence: string[];
  options: ExaminerOption[];
}

export const EXAM_SCENARIOS: ExaminerScenario[] = [
  {
    id: "ex-01",
    title: "SAR timeliness testing",
    examArea: "SAR monitoring & filing",
    evidence: [
      "Examiner sampled 40 SARs filed in the review period",
      "15 (37.5%) were filed more than 30 days after initial detection",
      "Average filing lag: 41 days; oldest: 96 days",
      "No SARs were filed 'continuing' for ongoing suspicious activity",
      "Bank's policy requires filing 'within 30 days' with no continuing-activity mechanism",
    ],
    options: [
      { id: "a", text: "SAR timeliness deficiency — systemic late filing violates the 30-day requirement", valid: true, note: "37.5% late + 41-day average is a clear, quantified BSA violation — the core finding." },
      { id: "b", text: "SAR quality deficiency — narratives lack transaction specifics", valid: false, note: "Decoy: the evidence says nothing about narrative quality. Timeliness was tested, not content. Findings must match the evidence gathered." },
      { id: "c", text: "Inadequate SAR governance — no process for continuing SARs on ongoing activity", valid: true, note: "Valid second finding: ongoing suspicious activity requires continuing SARs; the policy gap is a separate, citable deficiency." },
      { id: "d", text: "Staffing shortage — analysts cannot keep up with alert volume", valid: false, note: "Decoy: staffing isn't in evidence. Backlog ≠ late SARs; don't infer causes the data doesn't show." },
    ],
  },
  {
    id: "ex-02",
    title: "Structuring rule design",
    examArea: "Rule configuration & thresholds",
    evidence: [
      "Bank's structuring rule fires only on single cash transactions $9,000–$9,999",
      "Rule has no aggregation window and no velocity component",
      "Examiner found 12 customers with multi-day sub-threshold deposit patterns that never triggered",
      "6 of those 12 patterns were later confirmed suspicious via case review",
      "Alert volume: ~40/day, 71% false-positive rate",
    ],
    options: [
      { id: "a", text: "Detection gap — rule misses multi-transaction/multi-day structuring patterns", valid: true, note: "Confirmed: 12 missed patterns, 6 truly suspicious. The rule design fails the typology it claims to detect." },
      { id: "b", text: "High false-positive rate — 71% of alerts are unproductive", valid: true, note: "Valid: an FP rate that high is itself a finding — it degrades analyst effectiveness and wastes resources." },
      { id: "c", text: "CTR filing deficiency — structuring indicates CTR evasion upstream", valid: false, note: "Decoy: CTRs are the customer's obligation handled at transaction level — the bank files SARs, not CTRs for customer cash. Wrong instrument." },
      { id: "d", text: "Technology risk — monitoring system is outdated", valid: false, note: "Decoy: 'outdated' is unfounded — the finding is the *rule logic*, not the platform's age." },
    ],
  },
  {
    id: "ex-03",
    title: "QA sampling methodology",
    examArea: "Quality assurance program",
    evidence: [
      "Bank's QA program reviews 5% of closed alerts monthly",
      "QA sample is drawn only from alerts closed as 'no suspicious activity'",
      "Escalated alerts, SAR-filed alerts and MLRO overrides are excluded from sampling",
      "QA results are reported to the board as 'program effective — 96% pass rate'",
    ],
    options: [
      { id: "a", text: "Sampling bias — QA excludes escalations and SARs, so '96% pass' measures only easy closes", valid: true, note: "Classic selection-bias finding: you can't certify program quality by sampling only the dispositions least likely to fail." },
      { id: "b", text: "QA coverage deficiency — 5% sample may be statistically insufficient", valid: false, note: "Decoy: 5% monthly can be adequate depending on volume — the fatal flaw is *what's excluded*, not the percentage. Findings need the actual deficiency." },
      { id: "c", text: "Governance deficiency — QA results overstate program effectiveness to the board", valid: true, note: "Valid: reporting a biased sample as 'program effective' is a MISleading-reporting/governance finding, distinct from the sampling flaw itself." },
      { id: "d", text: "Training deficiency — analysts need better QA feedback loops", valid: false, note: "Decoy: plausible-sounding but unsupported — no training evidence in the facts." },
    ],
  },
  {
    id: "ex-04",
    title: "Training program effectiveness",
    examArea: "Training & awareness",
    evidence: [
      "Annual AML training completion: 78% firm-wide",
      "Completion among customer-facing staff: 91%; among TM analysts and investigators: 64%",
      "No documented make-up training or escalation for non-completers",
      "Training is a single annual slide deck; no role-specific content",
      "New-hire AML onboarding averages 4 days vs industry norm of 2 weeks",
    ],
    options: [
      { id: "a", text: "Training completion deficiency — 22% firm-wide non-completion with no remediation", valid: true, note: "BSA requires training for all relevant staff; 78% + no make-up policy = reportable deficiency." },
      { id: "b", text: "Inverted training priority — highest-risk roles (TM analysts) have lowest completion (64%)", valid: true, note: "Valid and sharper than (a): the people making filing decisions are the least trained — that's the finding that matters." },
      { id: "c", text: "Content deficiency — generic deck doesn't address typologies or SAR standards", valid: true, note: "Also valid: a single annual deck with no role-specific content fails the 'effective training' standard for investigative roles." },
      { id: "d", text: "Technology finding — LMS platform lacks tracking granularity", valid: false, note: "Decoy: the problem is completion and content, not the platform. Tool complaints without control failure aren't findings." },
    ],
  },
  {
    id: "ex-05",
    title: "Correspondent banking due diligence",
    examArea: "Correspondent/respondent CDD",
    evidence: [
      "Bank maintains 34 correspondent relationships; 8 are in FATF grey-list jurisdictions",
      "All 8 grey-list correspondents were onboarded 4–7 years ago",
      "No periodic due-diligence refresh has been performed on ANY correspondent in 3 years",
      "Two grey-list correspondents show 400% flow increases YoY with round-dollar amounts",
      "Bank cannot produce beneficial-ownership documentation for 5 of the 8",
    ],
    options: [
      { id: "a", text: "CDD refresh deficiency — no periodic review of correspondent relationships in 3 years", valid: true, note: "Direct violation: correspondents require ongoing due diligence; 3 years with zero refresh is a reportable gap." },
      { id: "b", text: "High-risk exposure — grey-list correspondents lack BO documentation", valid: true, note: "Valid: missing beneficial-ownership docs on the highest-risk segment is a distinct CDD deficiency." },
      { id: "c", text: "Suspicious-activity reporting gap — 400% flow spikes with round amounts went unreported", valid: true, note: "Valid and most severe: the flow pattern + absent SARs suggests possible SAR deficiencies layered on the CDD failure." },
      { id: "d", text: "Geographic concentration risk — too many correspondents in one region", valid: false, note: "Decoy: concentration isn't itself a BSA violation — the findings are the *missing controls*, not the portfolio shape." },
    ],
  },
  {
    id: "ex-06",
    title: "SAR narrative quality review",
    examArea: "SAR content & documentation",
    evidence: [
      "Examiner reviewed 30 SAR narratives for content adequacy",
      "9 (30%) contained no specific transaction details — generic statements like 'suspicious activity observed'",
      "4 SARs omitted the role of each subject and the source of funds",
      "All SARs were timely filed; all contained subject identifiers",
      "FinCEN SAR guidance requires 'a complete and accurate narrative of who/what/when/where/why/how'",
    ],
    options: [
      { id: "a", text: "Narrative quality deficiency — 30% of SARs lack required transaction specifics", valid: true, note: "Directly violates the SAR content standard — 'who/what/when/where/why/how' is mandated, not optional." },
      { id: "b", text: "Timeliness deficiency — SARs filed late", valid: false, note: "Decoy: evidence explicitly says all SARs were timely. Opposite of the facts — a trap for pattern-matching examiners." },
      { id: "c", text: "Incomplete subject documentation — role and source-of-funds omitted in 4 SARs", valid: true, note: "Valid narrower finding: missing subject roles/SoF is a specific documentation gap distinct from narrative thinness." },
      { id: "d", text: "Filing channel deficiency — wrong form or wrong FI used", valid: false, note: "Decoy: no evidence of channel/format errors — identifiers and timeliness were fine." },
    ],
  },
  {
    id: "ex-07",
    title: "Alert backlog & staffing",
    examArea: "Staffing & alert management",
    evidence: [
      "Alert backlog currently 3.2× the team's SLA capacity",
      "Average alert age: 11 days vs 3-day policy standard",
      "Backlog is concentrated in the highest-complexity typology category",
      "Bank has two open requisitions for TM analysts; offer extended to one candidate",
      "Backlog alerts include 3 pending SAR-decision items >15 days old",
    ],
    options: [
      { id: "a", text: "Alert-management deficiency — backlog exceeds SLA and delays SAR decisions", valid: true, note: "Backlog + aging + pending SAR decisions = the program isn't meeting its own standards; recruitment plans don't cure the current deficiency." },
      { id: "b", text: "SAR timeliness risk — pending SAR-decision alerts >15 days old may breach the 30-day clock", valid: true, note: "Valid forward-looking finding: delayed SAR decisions create timeliness exposure — examiners cite this as a distinct risk." },
      { id: "c", text: "Staffing deficiency — headcount inadequate for alert volume", valid: true, note: "Also valid: sustained 3.2× overload with open reqs is itself a reportable resource finding." },
      { id: "d", text: "No finding — hiring is underway so the issue self-corrects", valid: false, note: "Decoy: 'we're hiring' doesn't remediate an active deficiency; exam findings assess the period under review, not future plans." },
    ],
  },
  {
    id: "ex-08",
    title: "Sanctions screening governance",
    examArea: "Sanctions screening & list management",
    evidence: [
      "Screening system uses monthly SDN list updates; OFAC issues designations weekly on average",
      "Fuzzy-match adjudication is performed by the same analyst who clears the payment",
      "No independent QA review of sanctions clears in the past year",
      "Two payments to entities later added to the SDN list were released before designation",
      "Bank's policy requires 'prompt' list updates but defines no timeframe",
    ],
    options: [
      { id: "a", text: "List-update deficiency — monthly updates create up-to-30-day exposure windows", valid: true, note: "OFAC designates weekly; monthly updates mean newly-listed parties can be paid for weeks — a real, quantified gap." },
      { id: "b", text: "Segregation-of-duties deficiency — screener self-adjudicates matches with no independent review", valid: true, note: "Valid: the same person screening AND clearing AND no QA = no effective challenge; classic governance finding." },
      { id: "c", text: "Strict-liability violation — payments to later-designated entities prove violations occurred", valid: false, note: "Decoy: payments before designation aren't violations — OFAC strict liability applies at transaction time vs current list. The finding is the *update lag*, not historical breaches." },
      { id: "d", text: "Policy deficiency — 'prompt' undefined allows indefinite update delays", valid: true, note: "Valid: an undefined timeframe is unenforceable policy — examiners cite vague standards as governance findings." },
    ],
  },
];
