// ATS resume checker — rule-based, no LLM. Scores a pasted resume against
// compliance-ATS conventions and (optionally) a pasted JD's keyword set.
// Every rule is deterministic and explained in the output.

import { JD_SKILLS } from "./jd-skills";

export interface ResumeIssue {
  severity: "high" | "med" | "low";
  area: string;
  detail: string;
}

export interface ResumeReport {
  score: number; // 0-100
  issues: ResumeIssue[];
  strengths: string[];
  /** compliance keywords found in the resume */
  foundKeywords: string[];
  /** top compliance keywords missing */
  missingKeywords: string[];
  /** when a JD was pasted: % of its detected skills covered */
  jdCoverage?: { matched: number; total: number; missing: string[] };
}

// ATS-critical terms a compliance recruiter screen looks for
const COMPLIANCE_TERMS = [
  "aml", "anti-money laundering", "kyc", "know your customer", "cdd",
  "customer due diligence", "edd", "enhanced due diligence", "sar",
  "suspicious activity report", "str", "suspicious transaction report",
  "fincen", "fiu", "fatf", "ofac", "sanctions", "pep",
  "politically exposed", "adverse media", "transaction monitoring",
  "alert", "alert queue", "case management", "triage", "escalation",
  "ubo", "beneficial owner", "screening", "watchlist", "structuring",
  "layering", "smurfing", "velocity", "threshold", "typology",
  "regulatory", "compliance", "audit", "goaml", "ctr", "fintrac",
  "travel rule", "vasp", "crypto", "blockchain", "remediation",
  "qa", "quality assurance", "policy", "risk assessment", "due diligence",
  "narrative", "filing", "reporting", "rbi", "sebi", "irs",
];

const SECTION_PATTERNS: [string, RegExp][] = [
  ["summary/profile", /summary|profile|objective/i],
  ["experience", /experience|employment|work history/i],
  ["skills", /skills|technical skills|competenc/i],
  ["education", /education|qualification|degree/i],
];

const WEAK_PHRASES = [
  "responsible for", "worked on", "helped with", "assisted with",
  "duties included", "various tasks", "was involved in", "participated in",
  "handled various", "did tasks", "job role included",
];

const STRONG_VERBS = [
  "investigated", "analysed", "analyzed", "resolved", "reduced",
  "improved", "automated", "drafted", "escalated", "screened",
  "reconciled", "triaged", "dispositioned", "filed", "audited",
  "mentored", "delivered", "designed", "implemented", "quantified",
];

function score100(x: number) {
  return Math.max(0, Math.min(100, Math.round(x)));
}

export function checkResume(
  resumeText: string,
  jdText?: string
): ResumeReport {
  const text = resumeText.trim();
  const lower = text.toLowerCase();
  const issues: ResumeIssue[] = [];
  const strengths: string[] = [];

  if (text.length < 300) {
    return {
      score: 0,
      issues: [{ severity: "high", area: "length", detail: "Paste your full resume text — under 300 characters can't be assessed." }],
      strengths: [],
      foundKeywords: [],
      missingKeywords: [],
    };
  }

  // ── 1. Contact & sections (ATS parse) ─────────────────────────────
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.]+/.test(text);
  const hasPhone = /(\+?\d[\d\s()-]{8,}\d)/.test(text);
  const hasLinkedIn = /linkedin\.com|linkedin/i.test(text);
  if (!hasEmail) issues.push({ severity: "high", area: "contact", detail: "No email address detected — ATS parsers drop resumes without contact info." });
  if (!hasPhone) issues.push({ severity: "med", area: "contact", detail: "No phone number detected." });
  if (!hasLinkedIn) issues.push({ severity: "low", area: "contact", detail: "No LinkedIn URL — recruiters in compliance roles check it." });

  const foundSections = SECTION_PATTERNS.filter(([, re]) => re.test(text)).map(([n]) => n);
  if (!foundSections.includes("experience")) {
    issues.push({ severity: "high", area: "structure", detail: "No experience/employment section detected — use a standard 'Experience' heading." });
  }
  if (!foundSections.includes("skills")) {
    issues.push({ severity: "med", area: "structure", detail: "No skills section — ATS keyword matching relies on it. Add a dedicated Skills block." });
  }
  if (foundSections.length >= 3) strengths.push(`Clean section structure: ${foundSections.join(", ")}`);

  // two-column/table risk: many short lines that look like columns
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  const tabish = lines.filter((l) => /\t/.test(l)).length;
  if (tabish > lines.length * 0.3 && lines.length > 10) {
    issues.push({ severity: "high", area: "format", detail: "Heavy tab/column layout detected — ATS parsers scramble two-column resumes. Use single-column plain text." });
  }

  // ── 2. Compliance keyword coverage ────────────────────────────────
  const foundKeywords = COMPLIANCE_TERMS.filter((t) =>
    t.includes(" ") ? lower.includes(t) : new RegExp(`\\b${t}\\b`, "i").test(lower)
  );
  const keywordScore = score100((foundKeywords.length / 18) * 100); // ~18 terms = full marks
  if (foundKeywords.length >= 8) strengths.push(`${foundKeywords.length} compliance keywords detected — good ATS surface area.`);
  if (foundKeywords.length <= 3) {
    issues.push({ severity: "high", area: "keywords", detail: `Only ${foundKeywords.length} compliance terms found. Add AML/KYC vocabulary: SAR/STR, transaction monitoring, CDD/EDD, sanctions screening, typologies.` });
  }
  const missingKeywords = COMPLIANCE_TERMS.filter(
    (t) => !foundKeywords.includes(t)
  ).slice(0, 12);

  // ── 3. Quantified impact ──────────────────────────────────────────
  const metricHits = (text.match(/\d+\s*%|\$\s?[\d,.]+|₹\s?[\d,.]+|\d[\d,.]*\s*(alerts?|cases?|transactions?|customers?|SARs?|STRs?|reports?|reviews?|alerts resolved)/gi) ?? []).length;
  const metricScore = score100(Math.min(metricHits / 4, 1) * 100);
  if (metricHits >= 4) strengths.push(`${metricHits} quantified results detected (%, currency, volumes) — exactly what hiring managers scan for.`);
  else issues.push({ severity: "med", area: "impact", detail: `Only ${metricHits} quantified results. Rewrite bullets with numbers: "Resolved 40+ alerts/week", "Reduced false positives 25%".` });

  // ── 4. Bullet quality ─────────────────────────────────────────────
  const weakHits = WEAK_PHRASES.filter((p) => lower.includes(p));
  const strongHits = STRONG_VERBS.filter((v) => lower.includes(v));
  const weakScore = score100(100 - (weakHits.length / 3) * 100);
  const strongScore = score100((strongHits.length / 5) * 100);
  if (weakHits.length) {
    issues.push({ severity: "med", area: "bullets", detail: `Weak phrasing found: "${weakHits.slice(0, 3).join('", "')}" — start bullets with strong verbs (investigated, resolved, drafted, escalated).` });
  }
  if (strongHits.length >= 4) strengths.push(`${strongHits.length} strong action verbs detected.`);
  if (strongHits.length === 0 && text.length > 800) {
    issues.push({ severity: "low", area: "bullets", detail: "Few action verbs detected — lead each bullet with what you did, not what you were responsible for." });
  }

  // ── 5. Optional JD match ──────────────────────────────────────────
  let jdCoverage: ResumeReport["jdCoverage"];
  if (jdText && jdText.trim().length > 50) {
    const jdSkills = JD_SKILLS.filter((s) =>
      s.keywords.some((k) => jdText.toLowerCase().includes(k))
    );
    const matched: string[] = [];
    const missing: string[] = [];
    for (const s of jdSkills) {
      const hit = s.keywords.some((k) =>
        k.includes(" ") ? lower.includes(k) : new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(lower)
      );
      (hit ? matched : missing).push(s.label);
    }
    jdCoverage = { matched: matched.length, total: jdSkills.length, missing: missing.slice(0, 8) };
  }

  // ── composite score ───────────────────────────────────────────────
  const score = score100(
    keywordScore * 0.35 +
      metricScore * 0.25 +
      weakScore * 0.2 +
      strongScore * 0.2
  );

  return { score, issues, strengths, foundKeywords, missingKeywords, jdCoverage };
}

// ── bullet rewriter suggestions ─────────────────────────────────────
export const REWRITE_EXAMPLES: { before: string; after: string; why: string }[] = [
  {
    before: "Responsible for reviewing alerts in the queue",
    after: "Triaged 60–80 transaction-monitoring alerts weekly; dispositioned 85% as false positives with documented rationale",
    why: "Volume + rate + method — recruiters scan for numbers first.",
  },
  {
    before: "Worked on KYC verification process",
    after: "Refreshed CDD/EDD evidence for 200+ commercial customers; flagged 12 UBO discrepancies for enhanced review",
    why: "Names the regulation (CDD/EDD/UBO) and quantifies the outcome.",
  },
  {
    before: "Helped with SAR filing",
    after: "Drafted SAR narratives for structuring and layering cases; 100% accepted on first filing review",
    why: "Names the deliverable (SAR narrative) and a quality metric.",
  },
  {
    before: "Handled customer complaints",
    after: "Resolved fraud-dispute cases averaging ₹4L exposure; cut average resolution time 30% via documented playbooks",
    why: "Currency exposure + efficiency metric reads like a P&L bullet.",
  },
  {
    before: "Did sanctions screening",
    after: "Screened 5,000+ counterparties against OFAC/UN/EU lists; tuned fuzzy-match rules, cutting false positives 40%",
    why: "Lists the actual lists (OFAC/UN/EU) — exact keywords JDs use.",
  },
];
