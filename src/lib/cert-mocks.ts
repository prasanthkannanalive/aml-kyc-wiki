import type { ModuleQuizQuestion } from "./module-quizzes";
import { IIBF_AML_KYC } from "./cert-banks/iibf-aml-kyc";
import { NISM_XXIV } from "./cert-banks/nism-xxiv";
import { CAMS } from "./cert-banks/cams";
import { OPS_TOOLING } from "./cert-banks/ops-tooling";
import { CGSS } from "./cert-banks/cgss";

export interface CertMock {
  id: string;
  cert: string;
  body: string;
  fee: string;
  format: string;
  durationMin: number;
  /** pass rule: minimum correct answers OR minimum percentage — whichever the cert uses */
  passCount?: number;
  passPct?: number;
  /** Requires a Pro plan to attempt (ops-tooling readiness mock stays free). */
  pro?: boolean;
  /** Keyword-aligned SEO title (without the site suffix). */
  seoTitle?: string;
  /** Keyword-aligned meta description. */
  seoDesc?: string;
  questions: ModuleQuizQuestion[];
}

// Question banks store the correct option first/second by convention, which would
// make "always pick B" exploitable. Deterministically permute option order (and
// the parallel explanations array) per question, seeded by mock id + index, so
// server render and client hydration agree.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffleMockQuestions(
  mockId: string,
  questions: ModuleQuizQuestion[],
): ModuleQuizQuestion[] {
  const rand = mulberry32(hashSeed(mockId));
  return questions.map((item) => {
    const n = item.options.length;
    const order = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return {
      ...item,
      options: order.map((i) => item.options[i]),
      answer: order.indexOf(item.answer),
      explain: item.explain
        ? order.map((i) => item.explain![i])
        : undefined,
    };
  });
}

export const CERT_MOCKS: CertMock[] = [
  {
    id: "iibf-aml-kyc",
    pro: true,
    cert: "IIBF Certificate in AML/KYC",
    body: "Indian Institute of Banking & Finance",
    fee: "₹1,100 (members) / ₹1,600 (non-members) + taxes",
    format: "120 MCQs (100 marks) · 2 hours · 60% to pass",
    durationMin: 120,
    passPct: 0.6,
    seoTitle: "IIBF AML/KYC Mock Test — Practice Paper & Exam Simulator",
    seoDesc:
      "Free IIBF AML/KYC mock test: 120 practice MCQs in real exam format — 2-hour timer, 60% pass mark, per-option explanations on review. Prep for the IIBF Certificate in AML/KYC.",
    questions: shuffleMockQuestions("iibf-aml-kyc", IIBF_AML_KYC),
  },
  {
    id: "nism-xxiv",
    pro: true,
    cert: "NISM Series XXIV — AML & CFT",
    body: "National Institute of Securities Markets",
    fee: "₹885 + gateway charges",
    format: "50 MCQs (50 marks) · 1 hour · 50% to pass",
    durationMin: 60,
    passPct: 0.5,
    seoTitle: "NISM Series XXIV Mock Test — AML & CFT Practice Questions",
    seoDesc:
      "NISM XXIV AML/CFT mock test: 50 practice questions in real exam format — 1-hour timer, 50% pass mark, explanations for every option. Prep for NISM Series XXIV certification.",
    questions: shuffleMockQuestions("nism-xxiv", NISM_XXIV),
  },
  {
    id: "cams",
    pro: true,
    cert: "CAMS — Certified Anti-Money Laundering Specialist",
    body: "ACAMS (Global)",
    fee: "~$1,595 – $2,095 (includes membership & study materials)",
    format: "120 MCQs · 3.5 hours · 75 correct answers to pass",
    durationMin: 210,
    passCount: 75,
    seoTitle: "CAMS Mock Test — Certified Anti-Money Laundering Specialist Practice Exam",
    seoDesc:
      "CAMS mock test & practice exam: 120 ACAMS-style questions in real exam format — 3.5-hour timer, 75-correct pass rule, per-option explanations. Prep for the CAMS certification.",
    questions: shuffleMockQuestions("cams", CAMS),
  },
  {
    id: "cgss",
    pro: true,
    cert: "CGSS — Certified Government Sector Screening Specialist",
    body: "ACAMS (Global)",
    fee: "Practice set — exam fee varies by ACAMS membership tier",
    format: "57 practice MCQs · CGSS-aligned sections · aim for 80%+",
    durationMin: 60,
    passPct: 0.8,
    seoTitle: "CGSS Practice Test — Government Sector Screening Mock Questions",
    seoDesc:
      "CGSS practice test & mock questions: 57 CGSS-aligned MCQs covering government-sector screening — timed format, 80%+ target, explanations on review. Prep for the ACAMS CGSS exam.",
    questions: shuffleMockQuestions("cgss", CGSS),
  },
  {
    id: "ops-tooling",
    cert: "Operations & Tooling Readiness Mock",
    body: "Internal readiness assessment — not a certification",
    fee: "Free",
    format: "50 MCQs · self-paced · aim for 80%+",
    durationMin: 60,
    passPct: 0.8,
    seoTitle: "AML/KYC Operations & Tooling Readiness Mock — Free Practice Test",
    seoDesc:
      "Free AML/KYC operations & tooling readiness mock: 50 MCQs covering TM platforms, SAR/STR workflows and screening tools — self-paced with explanations. The platform-skill test employers ask about.",
    questions: shuffleMockQuestions("ops-tooling", OPS_TOOLING),
  },
];

export function getCertMock(id: string): CertMock | undefined {
  return CERT_MOCKS.find((c) => c.id === id);
}
