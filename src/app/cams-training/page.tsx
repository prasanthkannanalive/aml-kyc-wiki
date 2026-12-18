import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "CAMS Training — Certified Anti-Money Laundering Specialist Prep",
  description:
    "Free CAMS training for the ACAMS Certified Anti-Money Laundering Specialist exam — study path, typologies, case practice and a 120-question mock in real exam format.",
};

export default function CamsTrainingPage() {
  return (
    <>
      <ViewTracker type="course" id="cams-training" />
      <SeoLanding
        eyebrow="CAMS Certification Prep"
        title="CAMS training for the ACAMS certification exam"
        sub="The Certified Anti-Money Laundering Specialist is the global benchmark credential — build the knowledge, then prove it under exam conditions."
        intro={
          <>
            <p>
              CAMS (Certified Anti-Money Laundering Specialist), issued by ACAMS,
              is the most recognised AML certification worldwide. The exam is
              120 multiple-choice questions over 3.5 hours, and you need 75
              correct answers to pass — it tests applied judgement across
              financial-crime typologies, controls, investigations and
              regulation, not just definitions.
            </p>
            <p>
              This track gives you the full prep path: free course modules on
              the disciplines CAMS weights most heavily, typology and SAR
              practice, and a timed mock exam that reproduces the real format.
            </p>
          </>
        }
        sections={[
          {
            heading: "Know what the exam tests",
            body: "CAMS draws from ACAMS's own body of knowledge — risk assessment, KYC/CDD, transaction monitoring, investigations, SAR/STR filing, sanctions and emerging risks like virtual assets.",
            links: [
              { href: "/cert-mocks/cams", label: "CAMS mock test", note: "120 ACAMS-style questions · 3.5-hour timer · 75-correct pass rule" },
              { href: "/aml-certification-mock-tests", label: "All certification mocks", note: "IIBF, NISM XXIV, CGSS and ops-tooling alongside CAMS" },
              { href: "/exams", label: "Course final exams", note: "Chapter-level assessments across every course" },
            ],
          },
          {
            heading: "Build the knowledge base",
            links: [
              { href: "/courses/kyc-cdd-tm-analyst/chapters/0.0", label: "KYC/CDD & TM Analyst — start here", note: "The flagship course: risk approach, identity, monitoring, SAR" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/4.1", label: "Monitoring systems & typologies", note: "Ch. 4 — the mechanics CAMS questions probe hardest" },
              { href: "/typologies", label: "Typologies library", note: "Structuring, layering, TBML, mule flows — recognise them cold" },
              { href: "/cheatsheets", label: "Cheat sheets", note: "Printable revision for exam week" },
            ],
          },
          {
            heading: "Practice like the exam",
            body: "CAMS rewards elimination strategy and pacing as much as knowledge. Work timed mocks, review every wrong answer, and drill the daily challenge until the distractors stop fooling you.",
            links: [
              { href: "/cert-mocks/cams", label: "Timed CAMS mock", note: "Full 120-question simulation with per-option explanations" },
              { href: "/review", label: "Daily review", note: "Spaced repetition on questions you've missed" },
              { href: "/sar-writing-practice", label: "SAR writing practice", note: "Narrative skills the case-study questions assume" },
              { href: "/interview-prep", label: "Interview prep", note: "Turn certification into the job conversation" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What is CAMS training?",
            a: "CAMS training is preparation for the ACAMS Certified Anti-Money Laundering Specialist exam — a 120-question, 3.5-hour certification covering financial-crime typologies, KYC/CDD, transaction monitoring, investigations, SAR/STR filing, sanctions and virtual-asset risks. This site provides the study path plus a timed mock exam.",
          },
          {
            q: "Is CAMS training free?",
            a: "The study material here is free — course modules, typologies, cheat sheets and the first case of every lab. The full 120-question CAMS mock test is part of Pro.",
          },
          {
            q: "How hard is the CAMS exam?",
            a: "CAMS has a reputation for tricky distractors and scenario-based questions. Most candidates benefit from several weeks of structured study plus multiple timed practice exams. The mock here reproduces the real format — 120 questions, 3.5 hours, 75 correct to pass — with explanations for every option.",
          },
          {
            q: "How much does the CAMS certification cost?",
            a: "ACAMS bundles CAMS with membership — expect roughly $1,595 to $2,095 depending on membership tier, which includes study materials. Check acams.org for current pricing before you register.",
          },
          {
            q: "Is CAMS worth it for AML/KYC jobs?",
            a: "For senior and global roles, CAMS is the benchmark credential employers filter on. For entry-level analyst roles in India, IIBF AML/KYC and NISM XXIV carry more local weight — the certification mocks page compares all of them.",
          },
        ]}
        cta={{ label: "Try the CAMS mock", href: "/cert-mocks/cams" }}
      />
    </>
  );
}
