import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "IIBF AML/KYC Training — Certificate in AML & KYC Prep",
  description:
    "Free IIBF AML/KYC training for the Indian Institute of Banking & Finance certification — PMLA, KYC norms, TM and SAR practice plus a 120-question mock in exam format.",
};

export default function IibfTrainingPage() {
  return (
    <>
      <ViewTracker type="course" id="iibf-training" />
      <SeoLanding
        eyebrow="IIBF Certification Prep"
        title="IIBF AML/KYC training for the banking-finance certification"
        sub="The IIBF Certificate in AML/KYC is India's standard credential for bank compliance roles — study the syllabus, then sit a real-format mock."
        intro={
          <>
            <p>
              The Certificate in AML/KYC from the Indian Institute of Banking &amp;
              Finance (IIBF) is the entry credential most Indian banks expect
              from onboarding, alert and investigation analysts. The exam is
              120 multiple-choice questions in 2 hours — 60% to pass — covering
              PMLA, KYC/CKYC norms, transaction monitoring, STR filing and
              FIU-IND reporting.
            </p>
            <p>
              This track maps the syllabus to free course modules on Indian
              regulatory frameworks, transaction-monitoring practice and SAR
              writing — plus a timed mock that reproduces the exam format.
            </p>
          </>
        }
        sections={[
          {
            heading: "Know the exam",
            body: "120 MCQs worth 100 marks, 2 hours, 60% pass mark. Fee is ₹1,100 for IIBF members and ₹1,600 for non-members plus taxes. Most questions are application-based — they describe a scenario and ask for the correct compliance action.",
            links: [
              { href: "/cert-mocks/iibf-aml-kyc", label: "IIBF AML/KYC mock test", note: "120 practice MCQs · 2-hour timer · 60% pass mark · per-option explanations" },
              { href: "/aml-certification-mock-tests", label: "All certification mocks", note: "NISM XXIV, CAMS, CGSS and ops-tooling alongside IIBF" },
              { href: "/regulators", label: "Regulator guides", note: "PMLA, RBI KYC Master Direction, FIU-IND — the framework the exam tests" },
            ],
          },
          {
            heading: "Study the syllabus topics",
            links: [
              { href: "/courses/kyc-cdd-tm-analyst/chapters/0.0", label: "KYC/CDD & TM Analyst — start here", note: "Risk approach, identity verification, monitoring, SAR" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/6.1", label: "SAR/STR fundamentals", note: "Ch. 6 — what FIU-IND filings require and why" },
              { href: "/typologies", label: "Typologies library", note: "Structuring, layering, TBML — the scenarios exam questions are built from" },
              { href: "/cheatsheets", label: "Cheat sheets", note: "Printable revision for exam week" },
            ],
          },
          {
            heading: "Practice under exam conditions",
            body: "IIBF questions reward speed and elimination strategy. Work timed mocks, review every wrong answer, and drill daily until the distractors stop fooling you.",
            links: [
              { href: "/cert-mocks/iibf-aml-kyc", label: "Timed IIBF mock", note: "Full 120-question simulation with explanations" },
              { href: "/review", label: "Daily review", note: "Spaced repetition on questions you've missed" },
              { href: "/sar-writing-practice", label: "SAR writing practice", note: "Narrative skills for STR-related questions" },
              { href: "/aml-jobs", label: "AML jobs in India", note: "See which roles this certification unlocks" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What is IIBF AML/KYC training?",
            a: "IIBF AML/KYC training prepares you for the Certificate in AML/KYC exam conducted by the Indian Institute of Banking & Finance — 120 MCQs in 2 hours covering PMLA, KYC/CKYC norms, transaction monitoring, STR filing and FIU-IND reporting. This site offers free study modules plus a timed mock exam.",
          },
          {
            q: "Is IIBF AML/KYC training free?",
            a: "The study material here is free — course modules, typologies, cheat sheets and the first case of every lab. The full 120-question IIBF mock is part of Pro. The IIBF exam itself costs ₹1,100 for members or ₹1,600 for non-members plus taxes.",
          },
          {
            q: "Who should take the IIBF AML/KYC certification?",
            a: "Bank analysts in onboarding, alert investigation and QA roles — it's the standard credential Indian banks look for. It's also useful for fintech compliance hires and anyone targeting FIU-IND reporting work.",
          },
          {
            q: "How hard is the IIBF AML/KYC exam?",
            a: "Most candidates find it moderate — the questions are scenario-based but test standard compliance knowledge. The 60% pass mark is achievable with a few weeks of structured study. Practise with timed mocks so pacing doesn't cost you marks.",
          },
          {
            q: "Is IIBF AML/KYC the same as CAMS?",
            a: "No — IIBF is India's domestic banking-finance certification; CAMS is ACAMS's global credential. For India-focused bank roles, IIBF carries more weight. For global or senior roles, CAMS is the benchmark. The certification mocks page compares all options.",
          },
        ]}
        cta={{ label: "Try the IIBF mock", href: "/cert-mocks/iibf-aml-kyc" }}
      />
    </>
  );
}
