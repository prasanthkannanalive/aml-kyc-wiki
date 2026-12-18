import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML Certification Mock Tests — IIBF, NISM, CAMS & CGSS",
  description:
    "Free AML certification practice tests: IIBF AML/KYC, NISM XXIV, CAMS, CGSS and ops-tooling mocks with explanations — plus course-aligned chapter checks.",
};

export default function AmlCertMockTestsPage() {
  return (
    <>
      <ViewTracker type="course" id="aml-certification-mock-tests" />
      <SeoLanding
        eyebrow="Certification Practice"
        title="AML certification mock tests — exam-format reps before the real thing"
        sub="Timed practice exams for IIBF, NISM XXIV, CAMS, CGSS and ops tooling — every question with a per-option explanation."
        intro={
          <p>
            Certification exams test recall under time pressure. These mocks
            reproduce that format — timed sections, exam-style distractors and
            explanations for every option, so a wrong answer teaches you why.
          </p>
        }
        sections={[
          {
            heading: "Certification mocks",
            links: [
              { href: "/cert-mocks", label: "All certification mocks", note: "Browse every available practice exam" },
              { href: "/cert-mocks/iibf-aml-kyc", label: "IIBF AML/KYC", note: "Indian banking certification — the most-asked exam" },
              { href: "/cert-mocks/nism-xxiv", label: "NISM XXIV", note: "Securities-market AML certification" },
              { href: "/cert-mocks/cams", label: "CAMS", note: "ACAMS certification practice" },
              { href: "/cams-training", label: "CAMS training", note: "Full study path for the ACAMS exam" },
              { href: "/iibf-training", label: "IIBF training", note: "Study path for the IIBF AML/KYC cert" },
              { href: "/nism-training", label: "NISM XXIV training", note: "Study path for the NISM AML/CFT cert" },
              { href: "/cgss-training", label: "CGSS training", note: "Study path for government-sector screening" },
              { href: "/cert-mocks/cgss", label: "CGSS", note: "Clobal Governance Services Society exam" },
            ],
          },
          {
            heading: "Chapter-level checks",
            body: "Every course chapter ends with knowledge checks — lighter than a full mock but the same exam style.",
            links: [
              { href: "/courses", label: "All courses", note: "Module quizzes after every chapter" },
              { href: "/exams", label: "Final exams", note: "Course-level assessments with badges" },
              { href: "/cheatsheets", label: "Cheatsheets", note: "Printable revision for exam week" },
            ],
          },
        ]}
        faqs={[
          {
            q: "Are these mocks the same as the real certification exams?",
            a: "They match the format and difficulty of the real exams but are written independently — use them for practice and revision, not as leaked papers. Every question includes explanations so wrong answers teach.",
          },
          {
            q: "Which AML certifications should I take?",
            a: "In India: IIBF AML/KYC certification is the standard entry credential; NISM XXIV for securities markets. Globally: ACAMS CAMS is the benchmark for senior roles. The mocks cover all of them.",
          },
        ]}
        cta={{ label: "Browse the mocks", href: "/cert-mocks" }}
      />
    </>
  );
}
