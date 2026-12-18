import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "NISM XXIV Training — AML & CFT Certification Prep",
  description:
    "Free NISM Series XXIV AML/CFT training — SEBI-compliant AML study modules, certification practice and a 50-question mock in real exam format.",
};

export default function NismTrainingPage() {
  return (
    <>
      <ViewTracker type="course" id="nism-training" />
      <SeoLanding
        eyebrow="NISM Series XXIV Prep"
        title="NISM XXIV AML/CFT training for securities-market compliance"
        sub="NISM Series XXIV is the AML certification SEBI expects from securities-market intermediaries — study the syllabus, then sit a real-format mock."
        intro={
          <>
            <p>
              NISM Series XXIV: Certification Examination in Anti-Money
              Laundering and Counter Terrorist Financing, conducted by the
              National Institute of Securities Markets, is mandatory
              certification for compliance officers and staff at brokers,
              DP participants, mutual funds and other SEBI-regulated entities.
              The exam is 50 MCQs in 1 hour — 50% to pass — at ₹885 plus
              gateway charges.
            </p>
            <p>
              This track covers the syllabus — PMLA, SEBI AML directions,
              KYC/CDD, transaction monitoring, STR filing — with free modules,
              typologies and a timed mock that reproduces the exam format.
            </p>
          </>
        }
        sections={[
          {
            heading: "Know the exam",
            body: "50 MCQs worth 50 marks, 1 hour, 50% pass mark, ₹885 plus gateway charges. Questions blend SEBI-specific circulars with standard AML concepts — expect questions on KRA usage, client-code monitoring and reportable transactions.",
            links: [
              { href: "/cert-mocks/nism-xxiv", label: "NISM XXIV mock test", note: "50 practice questions · 1-hour timer · 50% pass mark · explanations" },
              { href: "/aml-certification-mock-tests", label: "All certification mocks", note: "IIBF, CAMS, CGSS and ops-tooling alongside NISM" },
              { href: "/regulators", label: "Regulator guides", note: "SEBI AML directions, PMLA, FIU-IND — the framework the exam tests" },
            ],
          },
          {
            heading: "Study the syllabus topics",
            links: [
              { href: "/courses/kyc-cdd-tm-analyst/chapters/0.0", label: "KYC/CDD & TM Analyst — start here", note: "Risk approach, identity verification, monitoring, SAR" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/5.1", label: "The investigation workflow", note: "Ch. 5 — alert to disposition, what exam scenarios assume" },
              { href: "/typologies", label: "Typologies library", note: "Layering, TBML, mule flows — securities-market scenarios included" },
              { href: "/cheatsheets", label: "Cheat sheets", note: "Printable revision for exam week" },
            ],
          },
          {
            heading: "Practice under exam conditions",
            links: [
              { href: "/cert-mocks/nism-xxiv", label: "Timed NISM mock", note: "Full 50-question simulation with per-option explanations" },
              { href: "/review", label: "Daily review", note: "Spaced repetition on questions you've missed" },
              { href: "/interview-prep", label: "Interview prep", note: "Turn certification into the compliance-officer conversation" },
              { href: "/aml-jobs", label: "AML jobs in India", note: "Roles where NISM XXIV is mandatory or preferred" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What is NISM XXIV training?",
            a: "NISM XXIV training prepares you for the NISM Series XXIV Certification Examination in Anti-Money Laundering and Counter Terrorist Financing — 50 MCQs in 1 hour covering PMLA, SEBI AML directions, KYC/CDD, transaction monitoring and STR filing. This site offers free study modules plus a timed mock exam.",
          },
          {
            q: "Is NISM XXIV training free?",
            a: "The study material here is free — course modules, typologies, cheat sheets and the first case of every lab. The full 50-question NISM XXIV mock is part of Pro. The NISM exam itself costs ₹885 plus gateway charges.",
          },
          {
            q: "Who needs NISM Series XXIV certification?",
            a: "SEBI requires it for compliance officers and designated staff at stock brokers, depository participants, mutual funds, alternative investment funds and other securities-market intermediaries. Many firms also prefer it for analyst roles.",
          },
          {
            q: "How hard is the NISM XXIV exam?",
            a: "With a 50% pass mark and 50 questions, it's considered one of the more accessible AML certifications — but the one-hour limit means pacing matters. A few weeks of structured study plus timed practice should be enough.",
          },
          {
            q: "NISM XXIV vs IIBF AML/KYC — which should I take?",
            a: "Take the one your employer or target role requires. IIBF suits banking-sector roles; NISM XXIV suits securities-market roles (broking, DP, mutual funds). If you're targeting both sectors, the certifications are complementary, not substitutes.",
          },
        ]}
        cta={{ label: "Try the NISM mock", href: "/cert-mocks/nism-xxiv" }}
      />
    </>
  );
}
