import { listChapters, readChapterBody, estimateMins } from "./chapters";
import { getCourse } from "./content";

// Curated learning paths — role-based sequences through the course catalog.
// Modeled on how candidates actually move: screening → CDD → monitoring → reporting.

export interface LearningPath {
  slug: string;
  title: string;
  tagline: string;
  audience: string;
  /** 2-3 short highlights shown in the paths comparison table */
  keyPoints: string[];
  courses: string[]; // course slugs, in recommended order
  /** key into COUNTRY_AML (src/lib/banking.ts) for jurisdiction paths */
  country?: string;
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    slug: "aml-analyst",
    title: "AML Analyst",
    tagline: "Screening, due diligence and the decisions that follow an alert — from first principles to writing the report.",
    audience: "Anyone working an AML desk, or moving onto one from operations or customer service.",
    keyPoints: [
      "Screening before CDD — the order analysts actually work",
      "Alert-to-report workflow incl. SAR drafting",
      "Fraud typologies as alert context",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "fraud-prevention"],
  },
  {
    slug: "fraud-analyst",
    title: "Fraud Analyst",
    tagline: "How fraud is detected, what the common scams actually look like, and how a case is worked from alert to outcome.",
    audience: "Fraud analysts and operations teams, and AML people meeting fraud for the first time.",
    keyPoints: [
      "APP fraud & scam typologies first",
      "Case workflow: alert → investigation → outcome",
      "EDD red flags for fraud patterns",
    ],
    courses: ["fraud-prevention", "kyc-cdd-tm-analyst"],
  },
  {
    slug: "sanctions-specialist",
    title: "Sanctions Specialist",
    tagline: "Why a name matches, why it does not, and how ownership and control are used to get around a list.",
    audience: "Screening analysts, and anyone who has to defend a match or a dismissal.",
    keyPoints: [
      "Name matching & false-positive defence",
      "UBO layering & evasion typologies",
      "Direct feed into alert dispositions",
    ],
    courses: ["sanctions-screening", "counter-terrorist-financing", "trade-based-laundering"],
  },
  {
    slug: "crypto-compliance",
    title: "Crypto Compliance Analyst",
    tagline: "VASP obligations, on-chain tracing, Travel Rule and the SARs that crypto cases produce.",
    audience: "Compliance hires at exchanges, custodians, fintechs and the consultancies that staff them.",
    keyPoints: [
      "VASP onboarding & Travel Rule first",
      "On-chain tracing & mixer exposure",
      "Crypto SAR filing patterns",
    ],
    courses: ["virtual-asset-compliance", "kyc-cdd-tm-analyst", "sanctions-screening"],
  },
  {
    slug: "fiu-intelligence",
    title: "Financial Intelligence Analyst",
    tagline: "Following the money across borders — trafficking, terrorism financing and the intelligence craft.",
    audience: "FIU analysts, financial-crime investigators and law-enforcement financial investigators.",
    keyPoints: [
      "Trafficking & terrorism-finance flows",
      "Cross-border payment trail analysis",
      "Intelligence reporting craft",
    ],
    courses: ["financial-intelligence-trafficking", "counter-terrorist-financing", "trade-based-laundering"],
  },
  {
    slug: "us-regulatory-frameworks",
    title: "US Regulatory Frameworks",
    tagline: "BSA, FinCEN and OFAC in practice — CTRs, SARs, E-Filing, list matching and the exam manual examiners use.",
    audience: "US-based analysts and candidates who need to evidence BSA/FinCEN/OFAC experience on a resume.",
    keyPoints: [
      "BSA pillars & FinCEN filing",
      "OFAC list matching in practice",
      "FFIEC exam manual expectations",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
  },
  {
    slug: "india-compliance",
    title: "India Compliance (PMLA / FIU-IND / SEBI)",
    country: "India",
    tagline: "PMLA obligations, STR filing to FIU-IND, CTR thresholds and SEBI-facing securities compliance — the Indian market track.",
    audience: "Indian bank, NBFC, fintech and broking compliance roles — pairs with NISM Series-XXIV / IIBF credentials. GIFT City (IFSC) roles add the IFSCA AML/CTF/KYC Guidelines 2022 stack and the mandatory NISM-IFSCA-01 credential for designated officers.",
    keyPoints: [
      "PMLA/POCA obligations",
      "FIU-IND STR filing & CTR thresholds",
      "SEBI track + GIFT City IFSC rules",
    ],
    courses: ["kyc-cdd-tm-analyst", "sanctions-screening", "counter-terrorist-financing"],
  },
  {
    slug: "us-compliance",
    title: "US Compliance (BSA / FinCEN / OFAC)",
    tagline: "BSA program pillars, SAR/CTR filing to FinCEN, OFAC sanctions and the FFIEC exam manual — the US market track.",
    audience: "US bank, fintech and MSB compliance roles — pairs with CAMS/CCCA credentials.",
    keyPoints: [
      "BSA/AML program pillars",
      "FinCEN SAR/CTR/E-Filing",
      "OFAC + FFIEC examination focus",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "United States",
  },
  {
    slug: "uk-compliance",
    title: "UK Compliance (MLR / OFSI / NCA)",
    tagline: "MLR 2017 obligations, DAML consent regime, OFSI strict liability and the FCA/PRA examination stack.",
    audience: "UK banking, e-money and crypto firm compliance — pairs with ICA qualifications.",
    keyPoints: [
      "MLR 2017 customer due diligence",
      "OFSI strict-liability sanctions",
      "FCA/PRA examination focus",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "United Kingdom",
  },
  {
    slug: "eu-compliance",
    title: "EU Compliance (AMLD / goAML / AMLA)",
    tagline: "AMLD6 obligations, national FIU filing via goAML, CASP rules and the AMLA single-rulebook transition.",
    audience: "EU credit institutions, fintechs and CASPs across member states.",
    keyPoints: [
      "AMLD6 obligations",
      "goAML national FIU filing",
      "AMLA single-rulebook transition",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "European Union",
  },
  {
    slug: "canada-compliance",
    title: "Canada Compliance (PCMLTFA / FINTRAC)",
    tagline: "PCMLTFA obligations, 'as soon as practicable' STR filing, travel-rule and OSFI examination expectations.",
    audience: "Canadian banks, MSBs and fintechs — FINTRAC registration is mandatory.",
    keyPoints: [
      "PCMLTFA obligations",
      "FINTRAC 'as soon as practicable' STRs",
      "OSFI examination expectations",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "Canada",
  },
  {
    slug: "singapore-compliance",
    title: "Singapore Compliance (MAS / TTFCA)",
    tagline: "MAS Notice requirements, 5-day STR filing, 1-day targeted-financial-sanctions reporting and VASP licensing.",
    audience: "Singapore banks, payment firms and licensed VASPs.",
    keyPoints: [
      "MAS Notice requirements",
      "5-day STR & 1-day TFS deadlines",
      "VASP licensing rules",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "Singapore",
  },
  {
    slug: "australia-compliance",
    title: "Australia Compliance (AML/CTF Act / AUSTRAC)",
    tagline: "AML/CTF Act obligations, SMR/TTR reporting, enrolment and ongoing customer due diligence under AUSTRAC.",
    audience: "Australian banks, remitters and newly-captured DNFBPs.",
    keyPoints: [
      "AML/CTF Act obligations",
      "SMR/TTR reporting to AUSTRAC",
      "Enrolment & ongoing CDD",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "Australia",
  },
  {
    slug: "uae-compliance",
    title: "UAE Compliance (Federal AML / goAML / CBUAE)",
    tagline: "Federal AML framework, real-time goAML reporting, VARA-regulated virtual assets and CBUAE supervision.",
    audience: "UAE banks, free-zone financial firms and VARA-licensed VASPs.",
    keyPoints: [
      "Federal AML framework",
      "Real-time goAML reporting",
      "VARA-regulated virtual assets",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "UAE",
  },
  {
    slug: "switzerland-compliance",
    title: "Switzerland Compliance (AMLO / FINMA / MROS)",
    tagline: "AMLO obligations for banks and financial intermediaries, MROS reporting and the 20-day blocking rule.",
    audience: "Swiss banks, trustees and financial intermediaries under FINMA/SRO oversight.",
    keyPoints: [
      "AMLO for banks & intermediaries",
      "MROS reporting & 20-day blocking",
      "FINMA/SRO oversight",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "Switzerland",
  },
  {
    slug: "hongkong-compliance",
    title: "Hong Kong Compliance (AMLO / HKMA / JFIU)",
    tagline: "AMLO 2012 obligations, STR filing to JFIU, HKMA vetting and SFC-regulated securities AML.",
    audience: "HK banks, brokers and fintechs — AMLO applies to banks and securities.",
    keyPoints: [
      "AMLO 2012 obligations",
      "JFIU STR filing",
      "SFC securities AML rules",
    ],
    courses: ["sanctions-screening", "kyc-cdd-tm-analyst", "counter-terrorist-financing"],
    country: "Hong Kong",
  },
  {
    slug: "fincrime-technology",
    title: "Financial Crime Technologist",
    tagline: "The build side of compliance — Python, SQL, cloud and AI for KYC/AML/TM delivery, plus the domain knowledge that makes it credible.",
    audience: "Engineers, data analysts and consultants targeting fincrime technology, platform and delivery roles at banks, consultancies and regtech vendors.",
    keyPoints: [
      "Python · advanced SQL · cloud · AI — the mandatory tech stack",
      "AML pipelines, reconciliation and investigation queries",
      "Model-risk and responsible-AI controls for fincrime ML",
    ],
    courses: ["financial-crime-technology", "kyc-cdd-tm-analyst", "sanctions-screening", "fraud-prevention"],
  },
  {
    slug: "trade-finance-compliance",
    title: "Trade Finance Compliance",
    tagline: "TBML detection, correspondent risk and the documentary trail behind trade-based laundering.",
    audience: "Trade-finance operations, documentary compliance and correspondent-banking analysts.",
    keyPoints: [
      "TBML detection techniques",
      "Correspondent banking risk",
      "Documentary trail analysis",
    ],
    courses: ["trade-based-laundering", "kyc-cdd-tm-analyst", "sanctions-screening"],
  },
];

export function getPath(slug: string): LearningPath | undefined {
  return LEARNING_PATHS.find((p) => p.slug === slug);
}

const minsCache = new Map<string, number>();

/** Total estimated minutes across all chapters of a course. */
export function courseMins(slug: string): number {
  const hit = minsCache.get(slug);
  if (hit !== undefined) return hit;
  let total = 0;
  for (const ch of listChapters(slug)) {
    const body = readChapterBody(slug, ch.num);
    if (body) total += estimateMins(body);
  }
  minsCache.set(slug, total);
  return total;
}

export function pathStats(slug: string) {
  const p = getPath(slug);
  if (!p) return null;
  const courses = p.courses
    .map((s) => {
      const c = getCourse(s);
      return c ? { ...c, mins: courseMins(s), chapters: listChapters(s).length } : null;
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);
  const totalMins = courses.reduce((s, c) => s + c.mins, 0);
  const totalChapters = courses.reduce((s, c) => s + c.chapters, 0);
  return { path: p, courses, totalMins, totalChapters };
}
