// Practice-session taxonomy — the AML/KYC equivalent of protocolexplorer's
// protocol layers. Every hands-on session is mapped to the stage of the
// transaction lifecycle it trains, so learners can browse practice the way
// they would browse protocols: pick a stage, then pick a session.

export interface LifecycleStage {
  id: string;
  label: string;
  /** short label for chips */
  short: string;
  blurb: string;
  /** tailwind classes for the stage chip */
  chip: string;
}

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    id: "onboarding",
    label: "Onboarding & CDD",
    short: "Onboarding",
    blurb: "KYC/CDD/EDD, beneficial ownership, customer risk rating",
    chip: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  },
  {
    id: "screening",
    label: "Sanctions & Screening",
    short: "Screening",
    blurb: "Sanctions, PEP and adverse-media screening",
    chip: "border-red-400/40 bg-red-400/10 text-red-300",
  },
  {
    id: "monitoring",
    label: "Transaction Monitoring",
    short: "Monitoring",
    blurb: "Detection rules, alert generation, payment rails, pipelines",
    chip: "border-violet-400/40 bg-violet-400/10 text-violet-300",
  },
  {
    id: "investigation",
    label: "Alert Investigation",
    short: "Investigation",
    blurb: "Alert triage, case files, OSINT, correlation and disposition",
    chip: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  },
  {
    id: "filing",
    label: "Filing & Reporting",
    short: "Filing",
    blurb: "SAR/STR narratives, goAML, RFIs and regulatory correspondence",
    chip: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  },
  {
    id: "oversight",
    label: "Oversight & Exams",
    short: "Oversight",
    blurb: "Lookback reviews, examiner findings, audits and the compliance stack",
    chip: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300",
  },
  {
    id: "practice",
    label: "Drills & Exams",
    short: "Drills",
    blurb: "Scenario judgment, mock exams, daily review and arcade games",
    chip: "border-fuchsia-400/40 bg-fuchsia-400/10 text-fuchsia-300",
  },
];

export function stageById(id: string): LifecycleStage {
  return LIFECYCLE_STAGES.find((s) => s.id === id) ?? LIFECYCLE_STAGES[6];
}

/** Map a tool/lab href to the lifecycle stage it trains. */
const HREF_STAGE: Record<string, string> = {
  "/structure-lab": "onboarding",
  "/risk-lab": "onboarding",
  "/crypto-risk": "onboarding",
  "/sanctions-lab": "screening",
  "/screening-lab": "screening",
  "/osint-lab": "screening",
  "/crypto-trace": "investigation",
  "/labs": "monitoring",
  "/pipeline-lab": "monitoring",
  "/rail-lab": "monitoring",
  "/sql": "monitoring",
  "/sql/ide": "monitoring",
  "/sandbox": "investigation",
  "/tm-console": "investigation",
  "/tm-console/cases": "investigation",
  "/lookback-sim": "investigation",
  "/case-files": "investigation",
  "/cases": "investigation",
  "/fraud-lab": "investigation",
  "/chargeback-lab": "investigation",
  "/doc-spotter": "investigation",
  "/job-simulation": "investigation",
  "/capstone": "investigation",
  "/playground": "practice",
  "/practice": "practice",
  "/challenge": "practice",
  "/exams": "practice",
  "/cert-mocks": "practice",
  "/review": "practice",
  "/arcade": "practice",
  "/interview-prep": "practice",
  "/resume-check": "practice",
  "/jd-gap": "practice",
  "/training": "practice",
  "/sprint": "practice",
  "/quick-start": "practice",
  "/walkthrough": "practice",
  "/tools": "practice",
  "/sar-writer": "filing",
  "/filing": "filing",
  "/goaml-lab": "filing",
  "/rfi-lab": "filing",
  "/lookback": "oversight",
  "/examiner": "oversight",
  "/stack": "oversight",
};

export function stageForHref(href: string): string {
  const clean = href.split("?")[0];
  if (HREF_STAGE[clean]) return HREF_STAGE[clean];
  if (clean.startsWith("/sql")) return "monitoring";
  if (clean.startsWith("/cert-mocks")) return "practice";
  if (clean.startsWith("/tm-console")) return "investigation";
  if (clean.startsWith("/cases")) return "investigation";
  return "practice";
}

/** Map a case-sim domain string to a lifecycle stage. */
const DOMAIN_STAGE: [RegExp, string][] = [
  [/kyb|onboard|customer risk|pep|corruption/i, "onboarding"],
  [/sanction|screen|vessel|travel rule|unhosted|crypto|virtual/i, "screening"],
  [/monitor|structuring|placement|mule|fraud|trafficking|npo/i, "investigation"],
  [/tbml|trade/i, "investigation"],
  [/filing|sar|regulator/i, "filing"],
  [/audit|examiner|lookback|oversight/i, "oversight"],
];

export function stageForDomain(domain: string): string {
  for (const [re, stage] of DOMAIN_STAGE) {
    if (re.test(domain)) return stage;
  }
  return "investigation";
}

export interface PracticeSession {
  href: string;
  title: string;
  tag: string;
  desc: string;
  stage: string;
  /** small right-aligned meta, e.g. "12 steps · ~5 min" */
  meta?: string;
  /** AML function/discipline the session trains, e.g. "Transaction Monitoring" */
  sector?: string;
  /** the job role the session is built for, e.g. "TM Analyst" */
  role?: string;
}

export function sessionForHref(
  href: string,
  title: string,
  tag: string,
  desc: string,
  meta?: string,
  sector?: string,
  role?: string
): PracticeSession {
  return { href, title, tag, desc, stage: stageForHref(href), meta, sector, role };
}
