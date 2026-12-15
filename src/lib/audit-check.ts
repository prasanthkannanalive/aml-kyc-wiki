/* AML Program Health Check — 15-question self-assessment across the
   eight control areas an examiner tests. Each option scores 0–2;
   answers aggregate into a per-domain maturity read. */

export interface AuditOption {
  label: string;
  score: 0 | 1 | 2;
}

export interface AuditQuestion {
  id: string;
  domain: string;
  q: string;
  options: AuditOption[];
}

export const AUDIT_DOMAINS = [
  "Governance & Accountability",
  "Risk Assessment",
  "CDD / EDD",
  "Transaction Monitoring",
  "Sanctions Screening",
  "SAR / Reporting",
  "Training & Culture",
  "Recordkeeping",
] as const;

export const AUDIT_QUESTIONS: AuditQuestion[] = [
  // Governance
  {
    id: "gov-1",
    domain: "Governance & Accountability",
    q: "Who owns the AML program's effectiveness — and can they show the board evidence quarterly?",
    options: [
      { label: "No single owner — compliance 'handles it' informally", score: 0 },
      { label: "A compliance manager owns it, reports ad hoc", score: 1 },
      { label: "Named MLRO/owner with board-level reporting and documented accountability", score: 2 },
    ],
  },
  {
    id: "gov-2",
    domain: "Governance & Accountability",
    q: "When a control fails (missed SAR, screening outage), what happens next?",
    options: [
      { label: "Nothing documented — it gets forgotten", score: 0 },
      { label: "Fixed quietly, no root-cause record", score: 1 },
      { label: "Root-cause analysis, remediation plan and board visibility", score: 2 },
    ],
  },
  // Risk assessment
  {
    id: "risk-1",
    domain: "Risk Assessment",
    q: "How current is your enterprise AML risk assessment?",
    options: [
      { label: "Never formally done, or >3 years old", score: 0 },
      { label: "Done once, updated only after an exam finding", score: 1 },
      { label: "Reviewed annually or on material change, with methodology documented", score: 2 },
    ],
  },
  {
    id: "risk-2",
    domain: "Risk Assessment",
    q: "Are customers risk-rated, and do the ratings actually drive controls?",
    options: [
      { label: "No rating — everyone gets the same checks", score: 0 },
      { label: "Rated at onboarding but never refreshed or used", score: 1 },
      { label: "Rated, refreshed periodically, and EDD triggers off the rating", score: 2 },
    ],
  },
  // CDD/EDD
  {
    id: "cdd-1",
    domain: "CDD / EDD",
    q: "For a new corporate customer, how deep does beneficial-ownership verification go?",
    options: [
      { label: "Registry extract only — no UBO unwrapping", score: 0 },
      { label: "UBO identified but nominees/circular structures not challenged", score: 1 },
      { label: "Multi-layer unwrapping with evidence — nominees, trusts and 25%+ thresholds documented", score: 2 },
    ],
  },
  {
    id: "cdd-2",
    domain: "CDD / EDD",
    q: "A high-risk customer triggers EDD. What does your file contain?",
    options: [
      { label: "Same documents as standard CDD, relabelled", score: 0 },
      { label: "Some extra docs, no senior approval or SoW evidence", score: 1 },
      { label: "Source of funds AND wealth evidence, senior sign-off, enhanced monitoring plan", score: 2 },
    ],
  },
  // TM
  {
    id: "tm-1",
    domain: "Transaction Monitoring",
    q: "How do you know your TM rules catch real laundering — not just generate noise?",
    options: [
      { label: "We don't measure — alerts are alerts", score: 0 },
      { label: "We track alert volumes but not true-positive quality", score: 1 },
      { label: "Rule performance reviewed — precision/recall measured, thresholds tuned, QA samples outcomes", score: 2 },
    ],
  },
  {
    id: "tm-2",
    domain: "Transaction Monitoring",
    q: "What's your alert backlog right now — and who watches it?",
    options: [
      { label: "Unknown or weeks old — nobody owns the queue", score: 0 },
      { label: "Days old, managed but aging cases exist", score: 1 },
      { label: "SLA-defined (e.g. 48–72h), aging monitored, breach escalated", score: 2 },
    ],
  },
  // Sanctions
  {
    id: "san-1",
    domain: "Sanctions Screening",
    q: "How are screening hits dispositioned?",
    options: [
      { label: "Auto-block everything above a fuzzy score — or auto-clear", score: 0 },
      { label: "Manual review exists but no consistent true-match/false-positive standard", score: 1 },
      { label: "Documented match criteria, namesake handling, escalation path and QA sampling", score: 2 },
    ],
  },
  {
    id: "san-2",
    domain: "Sanctions Screening",
    q: "How fresh are your screening lists, and are updates applied automatically?",
    options: [
      { label: "Lists updated manually, sometimes months stale", score: 0 },
      { label: "Updated regularly but gaps possible between vendor pushes", score: 1 },
      { label: "Automated daily ingestion with change logs and rescreen triggers", score: 2 },
    ],
  },
  // SAR
  {
    id: "sar-1",
    domain: "SAR / Reporting",
    q: "Walk me through your last SAR — was it filed on time with a complete narrative?",
    options: [
      { label: "Can't recall / filings are rare and thin", score: 0 },
      { label: "Filed, but narrative quality is inconsistent", score: 1 },
      { label: "On-time, five-Ws complete, QA-reviewed before submission", score: 2 },
    ],
  },
  {
    id: "sar-2",
    domain: "SAR / Reporting",
    q: "How do you decide 'suspicious' vs 'just unusual'?",
    options: [
      { label: "Gut feel — no documented typology or threshold", score: 0 },
      { label: "Some guidelines exist but analysts apply them inconsistently", score: 1 },
      { label: "Documented typology library + escalation criteria + case examples", score: 2 },
    ],
  },
  // Training
  {
    id: "trn-1",
    domain: "Training & Culture",
    q: "When did your last analyst touch AML training — and was it tested?",
    options: [
      { label: "Annual PPT deck, no assessment", score: 0 },
      { label: "Some e-learning modules, completion tracked but not tested", score: 1 },
      { label: "Role-based training with scored assessments and scenario practice", score: 2 },
    ],
  },
  {
    id: "trn-2",
    domain: "Training & Culture",
    q: "How would a new analyst learn to disposition an alert on day one?",
    options: [
      { label: "Shadow a senior and hope", score: 0 },
      { label: "Read the policy manual", score: 1 },
      { label: "Guided simulations — scored alert queues before touching live cases", score: 2 },
    ],
  },
  // Recordkeeping
  {
    id: "rec-1",
    domain: "Recordkeeping",
    q: "If a regulator asked for your TM tuning history tomorrow, could you produce it?",
    options: [
      { label: "No idea — changes aren't logged", score: 0 },
      { label: "Some records exist but scattered across tools/email", score: 1 },
      { label: "Versioned rule changes, tuning rationale and QA records in one audit trail", score: 2 },
    ],
  },
  {
    id: "rec-2",
    domain: "Recordkeeping",
    q: "How long are investigation records retained, and is access controlled?",
    options: [
      { label: "Retention varies; anyone can see everything", score: 0 },
      { label: "Retained per policy but access isn't role-based", score: 1 },
      { label: "Jurisdiction-correct retention, role-based access, tamper-evident logs", score: 2 },
    ],
  },
];

export const AUDIT_MAX = AUDIT_QUESTIONS.length * 2;

export function auditDomainScore(answers: Record<string, number>): number {
  return AUDIT_QUESTIONS.reduce((s, q) => s + (answers[q.id] ?? 0), 0);
}

export function auditDomainBreakdown(answers: Record<string, number>) {
  return AUDIT_DOMAINS.map((d) => {
    const qs = AUDIT_QUESTIONS.filter((q) => q.domain === d);
    const got = qs.reduce((s, q) => s + (answers[q.id] ?? 0), 0);
    const max = qs.length * 2;
    const pct = Math.round((got / max) * 100);
    return { domain: d, got, max, pct };
  });
}

export function maturityLabel(pct: number): { label: string; tone: string; blurb: string } {
  if (pct >= 80) return { label: "Exam-ready", tone: "emerald", blurb: "Your program would survive a deep-dive exam. Maintain the cadence and document it." };
  if (pct >= 60) return { label: "Functional with gaps", tone: "sky", blurb: "Solid bones — the gaps are documentation and consistency, fixable in a quarter." };
  if (pct >= 40) return { label: "At risk", tone: "amber", blurb: "Real exposure here — an examiner would find reportable gaps. Prioritize governance and TM first." };
  return { label: "Critical gaps", tone: "rose", blurb: "The program exists on paper more than in practice. Start with the health check remediation plan below." };
}
