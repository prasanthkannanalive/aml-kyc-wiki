import type { ModuleQuizQuestion } from "@/lib/module-quizzes";

/** 90-minute Quick Start — a curated on-ramp through the flagship
 *  KYC/CDD & Transaction Monitoring course, ending in a 10-question
 *  assessment that issues a verifiable certificate. */
export const QUICK_START_COURSE = "kyc-cdd-tm-analyst";
export const QUICK_START_SLUG = "quick-start";
export const QUICK_START_QUIZ_KEY = "quickstart/final";

export interface QuickStartStep {
  num: string;
  title: string;
  blurb: string;
}

export const QUICK_START_STEPS: QuickStartStep[] = [
  {
    num: "1.1",
    title: "The Risk-Based Approach",
    blurb: "Why regulators expect risk scoring, not checkbox compliance — and how to apply it.",
  },
  {
    num: "1.3",
    title: "CDD, SDD and EDD",
    blurb: "Customer due diligence tiers: match the control depth to the customer risk.",
  },
  {
    num: "4.3",
    title: "Structuring and Smurfing Detection",
    blurb: "How criminals split transactions to dodge thresholds — and the patterns that expose them.",
  },
  {
    num: "4.4",
    title: "Rapid Movement of Funds & Funnel Accounts",
    blurb: "Pass-through accounts, velocity anomalies, and the alert-triage mindset.",
  },
  {
    num: "6.1",
    title: "SAR/STR Fundamentals",
    blurb: "The Five Ws + How: what a suspicious activity report must contain and why.",
  },
  {
    num: "6.2",
    title: "Narrative Writing",
    blurb: "Structure, facts and plain language — writing a SAR narrative an investigator can act on.",
  },
];

export const QUICK_START_QUIZ: ModuleQuizQuestion[] = [
  {
    q: "What is the core principle of a risk-based AML approach?",
    options: [
      "Apply the same controls to every customer equally",
      "Match the depth of controls to the customer's risk profile",
      "Only monitor customers above a fixed deposit threshold",
      "Outsource all monitoring to the regulator",
    ],
    answer: 1,
    explain: [
      "Equal controls for everyone is the checklist approach regulators moved away from.",
      "Correct — FATF and most regulators require controls proportional to assessed risk.",
      "Fixed thresholds ignore risk entirely and miss low-value high-risk typologies.",
      "Monitoring is the institution's obligation, not the regulator's.",
    ],
    section: "Fundamentals",
  },
  {
    q: "A customer makes nine cash deposits of ₹9.5 lakh each in one week, just under the ₹10 lakh reporting threshold. This is best described as:",
    options: [
      "Normal savings behaviour",
      "Structuring (smurfing)",
      "A CTR filing requirement only",
      "PEP-related activity",
    ],
    answer: 1,
    explain: [
      "Repeated near-threshold deposits are a classic red flag, not normal behaviour.",
      "Correct — deliberately breaking amounts to evade thresholds is structuring.",
      "CTR rules are about reporting; the pattern itself is a laundering typology.",
      "Nothing here indicates the customer is a politically exposed person.",
    ],
    section: "Typologies",
  },
  {
    q: "What does CDD stand for in AML/KYC?",
    options: [
      "Central Due Diligence",
      "Customer Due Diligence",
      "Continuous Deposit Checks",
      "Corporate Document Disclosure",
    ],
    answer: 1,
    explain: [
      "Not a standard term in AML.",
      "Correct — Customer Due Diligence is the baseline identity and risk verification.",
      "Deposits are monitored by transaction monitoring, not CDD.",
      "CDD applies to individuals as well as entities.",
    ],
    section: "KYC/CDD",
  },
  {
    q: "When should Enhanced Due Diligence (EDD) be applied?",
    options: [
      "To every new customer at onboarding",
      "When the customer is high-risk or triggers specific red flags",
      "Only after a SAR has been filed",
      "Only for corporate customers",
    ],
    answer: 1,
    explain: [
      "EDD on every customer would be unworkable and is not what the risk-based approach requires.",
      "Correct — EDD is triggered by higher risk: PEPs, high-risk jurisdictions, complex ownership.",
      "EDD happens during the relationship; SARs are the output of ongoing monitoring.",
      "High-risk individuals require EDD too — it is risk-based, not entity-based.",
    ],
    section: "KYC/CDD",
  },
  {
    q: "A 'funnel account' typically shows which pattern?",
    options: [
      "Funds deposited and withdrawn in roughly equal amounts within days",
      "Steady salary credits over many years",
      "Large one-time inheritance deposits held for years",
      "Regular small utility bill payments",
    ],
    answer: 0,
    explain: [
      "Correct — money in, money out, little retained: the account is a pass-through conduit.",
      "Steady payroll is a low-risk, explainable pattern.",
      "A dormant large balance is a different typology, not funnel behaviour.",
      "Small recurring payments do not indicate layering.",
    ],
    section: "Typologies",
  },
  {
    q: "What are the 'Five Ws + How' of a SAR/STR narrative?",
    options: [
      "Who, What, When, Where, Why — and How the activity was detected",
      "Who, What, When, Where, Wealth",
      "Warning signs, Wire details, Withdrawals",
      "Watchlist, Workflow, Witness, Warrant, Written report",
    ],
    answer: 0,
    explain: [
      "Correct — a complete narrative answers who, what, when, where, why, and how it was identified.",
      "Wealth is not part of the standard framework.",
      "These are not the standard SAR elements.",
      "This is an invented list — the real framework is Who/What/When/Where/Why/How.",
    ],
    section: "Reporting",
  },
  {
    q: "Why must SAR narratives be written in plain, factual language?",
    options: [
      "To make them shorter for filing",
      "Because investigators and law enforcement must be able to act on the facts",
      "Because regulators prohibit technical terminology",
      "To hide the subject's identity",
    ],
    answer: 1,
    explain: [
      "Length limits exist, but brevity alone is not the reason for plain language.",
      "Correct — a SAR is an operational document; speculation and jargon reduce its usefulness.",
      "Technical terms are fine when precise; the requirement is clarity, not vocabulary level.",
      "Identity must be stated accurately in a SAR — concealment would defeat its purpose.",
    ],
    section: "Reporting",
  },
  {
    q: "What is 'tipping off' in the context of AML?",
    options: [
      "Over-reporting low-risk activity to regulators",
      "Disclosing to a customer that they are under suspicion or a SAR is being prepared",
      "Failing to file a SAR within the deadline",
      "Sharing customer data between two banks",
    ],
    answer: 1,
    explain: [
      "Over-reporting is a quality issue, not tipping off.",
      "Correct — tipping off is prohibited because it can tip a suspect off and destroy evidence.",
      "Late filing is a compliance breach, but it is a different offence.",
      "Inter-bank data sharing is governed by different rules, not tipping off.",
    ],
    section: "Reporting",
  },
  {
    q: "A transaction monitoring alert fires on an account. What is the FIRST step in triage?",
    options: [
      "File a SAR immediately",
      "Gather context — customer profile, history and counterparty behaviour",
      "Close the alert as a false positive",
      "Freeze the customer's account",
    ],
    answer: 1,
    explain: [
      "An alert is not a suspicion — investigation comes first.",
      "Correct — context determines whether the alert is a false positive, RFI, escalation or SAR.",
      "Closing without review defeats the monitoring system.",
      "Freezing is a severe action reserved for confirmed risk, not an alert.",
    ],
    section: "Operations",
  },
  {
    q: "What does a beneficial owner (UBO) typically mean under FATF-aligned rules?",
    options: [
      "Any employee of the customer company",
      "The natural person(s) who ultimately own or control 25% (or lower per jurisdiction) of an entity",
      "The bank officer handling the account",
      "Any shareholder with a single share",
    ],
    answer: 1,
    explain: [
      "Employees are not owners; control matters, not employment.",
      "Correct — UBO thresholds are commonly 25% ownership or control, lower in some jurisdictions.",
      "The account officer is not the beneficial owner.",
      "Nominal shareholdings without ownership or control do not make a UBO.",
    ],
    section: "KYC/CDD",
  },
];
