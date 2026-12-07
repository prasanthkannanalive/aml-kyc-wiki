// Maps job-posting language (titles, responsibilities, watchFor skills) to the
// exact content on this site that preps for it. Pure data — safe for client
// components. Chapter URLs verified against content/chapters/manifest.json.

import { JOB_FEED } from "@/lib/job-feed";

export interface ContentLink {
  label: string;
  href: string;
}

interface Rule {
  /** lowercase substrings matched against the posting text */
  match: string[];
  links: ContentLink[];
}

const RULES: Rule[] = [
  {
    match: ["sanction", "watchlist", "pep ", "adverse media", "screening", "name-match", "ofac", "eu/", "un list"],
    links: [
      { label: "Sanctions & Screening course", href: "/courses/sanctions-screening" },
      { label: "PEP deep-dive ch. 6.1", href: "/courses/sanctions-screening/chapters/6.1" },
      { label: "Screening SQL queries", href: "/sql/ide" },
    ],
  },
  {
    match: ["sar", "str", "suspicious activity", "suspicious transaction"],
    links: [
      { label: "SAR writer tool", href: "/sar-writer" },
      { label: "SAR/STR drafting chapter", href: "/courses/kyc-cdd-tm-analyst/chapters/6.3" },
      { label: "Filing guides", href: "/filing" },
    ],
  },
  {
    match: ["kyc", "kyb", "cdd", "edd", "ubo", "beneficial owner", "onboarding", "customer due diligence", "source of wealth", "source of funds", "sof", "sow"],
    links: [
      { label: "KYC/CDD/TM certification course", href: "/courses/kyc-cdd-tm-analyst" },
      { label: "CDD/EDD chapter", href: "/courses/kyc-cdd-tm-analyst/chapters/3.5" },
      { label: "Doc-spotter — document review", href: "/doc-spotter" },
    ],
  },
  {
    match: ["transaction monitor", "tm ", " alert", "alert queue", "alert triage", "alert disposition", "alert investigation", "typolog", "rule tuning", "false positive"],
    links: [
      { label: "TM alert sandbox", href: "/sandbox" },
      { label: "Typology library", href: "/typologies" },
      { label: "SQL IDE — TM tables", href: "/sql/ide" },
    ],
  },
  {
    match: ["crypto", "vasp", "on-chain", "blockchain", "travel rule", "virtual asset", "defi"],
    links: [
      { label: "Virtual Asset Compliance course", href: "/courses/virtual-asset-compliance" },
      { label: "VASP obligations ch. 4.2", href: "/courses/virtual-asset-compliance/chapters/4.2" },
      { label: "On-chain SQL bench", href: "/sql" },
    ],
  },
  {
    match: ["trade-based", "tbml", "trade finance", "invoice", "letter of credit", "lc ", " documentary"],
    links: [
      { label: "Trade-Based Laundering course", href: "/courses/trade-based-laundering" },
      { label: "TBML red flags", href: "/typologies" },
    ],
  },
  {
    match: ["terrorist", "ctf", "terror financing", "terrorism financing"],
    links: [
      { label: "Counter-Terrorist Financing course", href: "/courses/counter-terrorist-financing" },
      { label: "CTF chapter 1.1", href: "/courses/counter-terrorist-financing/chapters/1.1" },
    ],
  },
  {
    match: ["financial intelligence", "fiu", "intelligence report", "suspicious transaction report", "goaml", "sar portal", "efiling"],
    links: [
      { label: "Financial Intelligence course", href: "/courses/financial-intelligence-trafficking" },
      { label: "FIU reporting chapter", href: "/courses/financial-intelligence-trafficking/chapters/3.2" },
      { label: "Filing guides by jurisdiction", href: "/filing" },
    ],
  },
  {
    match: ["fraud", "dispute", "chargeback", "first-party"],
    links: [
      { label: "Fraud Prevention course", href: "/courses/fraud-prevention" },
      { label: "Fraud sandbox", href: "/sandbox" },
    ],
  },
  {
    match: ["case management", "case queue", "sla", "aging", "intake", "triage", "escalation", "coordination", "operations"],
    links: [
      { label: "Job simulation — case queues", href: "/job-simulation" },
      { label: "Weekly triage sprint", href: "/sprint" },
    ],
  },
  {
    match: ["sql", "data", "analytics", "actimize", "nice", "sas ", "oracle fccm", "ffcm"],
    links: [
      { label: "SQL IDE — FCC schema", href: "/sql/ide" },
      { label: "SQL labs", href: "/sql" },
    ],
  },
  {
    match: ["python", "cloud", "azure", "aws", "gcp", "artificial intelligence", "machine learning", "genai", "generative ai", "data engineer", "pipeline", "technology", "platform"],
    links: [
      { label: "Financial Crime Technology course", href: "/courses/financial-crime-technology" },
      { label: "Python for fincrime ch. 1.1", href: "/courses/financial-crime-technology/chapters/1.1" },
      { label: "Advanced SQL ch. 2.1", href: "/courses/financial-crime-technology/chapters/2.1" },
    ],
  },
  {
    match: ["regulatory", "rbi", "pmla", "fiu-ind", "policy", "audit", "reporting", "compliance program", "training"],
    links: [
      { label: "Filing guides", href: "/filing" },
      { label: "Financial Intelligence course", href: "/courses/financial-intelligence-trafficking" },
      { label: "Certification mocks", href: "/cert-mocks" },
    ],
  },
  {
    match: ["interview", "communication", "writing", "qa", "quality"],
    links: [
      { label: "Interview prep", href: "/interview-prep" },
      { label: "Resume / ATS check", href: "/resume-check" },
    ],
  },
  {
    match: ["cams", "ica", "certification", "acams", "nism", "iibf", "credential"],
    links: [
      { label: "Certification mocks", href: "/cert-mocks" },
      { label: "Certification guide", href: "/careers#certifications" },
    ],
  },
];

/** Deduped content links for a posting, best keyword coverage first. */
export function contentLinksFor(text: string, cap = 4): ContentLink[] {
  const hay = ` ${text.toLowerCase()} `;
  const out: ContentLink[] = [];
  const seen = new Set<string>();
  for (const rule of RULES) {
    if (!rule.match.some((m) => hay.includes(m))) continue;
    for (const l of rule.links) {
      if (seen.has(l.href)) continue;
      seen.add(l.href);
      out.push(l);
      if (out.length >= cap) return out;
    }
  }
  return out;
}

/** Always-on "content library" strip per discipline chip. */
export const DISCIPLINE_CONTENT: Record<string, ContentLink[]> = {
  "transaction-monitoring": [
    { label: "TM alert sandbox", href: "/sandbox" },
    { label: "Typology library", href: "/typologies" },
    { label: "KYC/CDD/TM course", href: "/courses/kyc-cdd-tm-analyst" },
  ],
  "kyc-onboarding": [
    { label: "KYC/CDD/TM course", href: "/courses/kyc-cdd-tm-analyst" },
    { label: "Doc-spotter", href: "/doc-spotter" },
    { label: "AML glossary", href: "/glossary" },
  ],
  "sanctions-screening": [
    { label: "Sanctions course", href: "/courses/sanctions-screening" },
    { label: "PEP chapter 6.1", href: "/courses/sanctions-screening/chapters/6.1" },
    { label: "Screening SQL", href: "/sql/ide" },
  ],
  "financial-crime-ops": [
    { label: "Job simulation", href: "/job-simulation" },
    { label: "Triage sprint", href: "/sprint" },
    { label: "SAR writer", href: "/sar-writer" },
  ],
  "fraud-operations": [
    { label: "Fraud course", href: "/courses/fraud-prevention" },
    { label: "Alert sandbox", href: "/sandbox" },
    { label: "Fraud typologies", href: "/typologies" },
  ],
  "regulatory-compliance": [
    { label: "Filing guides", href: "/filing" },
    { label: "Financial Intelligence course", href: "/courses/financial-intelligence-trafficking" },
    { label: "Certification mocks", href: "/cert-mocks" },
  ],
  "crypto-compliance": [
    { label: "VASP course", href: "/courses/virtual-asset-compliance" },
    { label: "Travel Rule ch. 4.2", href: "/courses/virtual-asset-compliance/chapters/4.2" },
    { label: "On-chain SQL", href: "/sql" },
  ],
};

/* ---------------- role ↔ open-roles bridge ---------------- */

/** Career level → the JobFeed experience filter that matches it. */
export function expBandForLevel(level: string): string {
  if (level === "Entry") return "0-2";
  if (level === "Mid") return "2-5";
  return "5+";
}

/** Same predicates JobFeed applies for the experience dropdown. */
export function openRolesForLevel(level: string): number {
  const band = expBandForLevel(level);
  return JOB_FEED.filter((j) => {
    if (band === "0-2") return j.expMin <= 2 && j.expMax <= 4;
    if (band === "2-5") return j.expMin >= 1 && j.expMax <= 6;
    return j.expMax >= 5;
  }).length;
}

/** Reset the feed to this level's band and scroll to the open-roles section. */
export function jumpToMatchingRoles(level: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("jobfeed:filters", {
      detail: {
        q: "",
        region: "All",
        mode: "All",
        kind: "All",
        exp: expBandForLevel(level),
        disc: "All",
      },
    })
  );
  document.getElementById("open-roles")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
