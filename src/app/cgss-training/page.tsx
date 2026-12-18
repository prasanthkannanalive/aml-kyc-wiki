import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "CGSS Training — Government Sector Screening Practice",
  description:
    "Free CGSS training for the ACAMS Certified Government Sector Screening Specialist exam — screening fundamentals, practice questions and mock test.",
};

export default function CgssTrainingPage() {
  return (
    <>
      <ViewTracker type="course" id="cgss-training" />
      <SeoLanding
        eyebrow="CGSS Certification Prep"
        title="CGSS training for government-sector screening"
        sub="The ACAMS CGSS cert covers vetting individuals and entities for government roles — learn the screening disciplines, then test yourself."
        intro={
          <>
            <p>
              The Certified Government Sector Screening Specialist (CGSS),
              offered by ACAMS, certifies professionals who vet candidates,
              vendors and partners for government-sector work — where
              background checks, financial disclosures and conflict-of-interest
              screening carry legal weight.
            </p>
            <p>
              This track covers screening fundamentals — identity verification,
              sanctions and PEP exposure, adverse media, financial disclosure
              review — with practice questions in exam format.
            </p>
          </>
        }
        sections={[
          {
            heading: "Know the exam",
            body: "The CGSS exam tests screening methodology — false-positive handling, source evaluation, documentation and escalation. Our practice set mirrors the exam's section structure.",
            links: [
              { href: "/cert-mocks/cgss", label: "CGSS practice test", note: "57 CGSS-aligned MCQs · timed format · 80%+ target · explanations" },
              { href: "/aml-certification-mock-tests", label: "All certification mocks", note: "IIBF, NISM XXIV, CAMS and ops-tooling alongside CGSS" },
            ],
          },
          {
            heading: "Learn the screening disciplines",
            links: [
              { href: "/courses/sanctions-screening/chapters/1.1", label: "Sanctions screening fundamentals", note: "Match vs namesake vs needs-verification dispositions" },
              { href: "/sanctions-lab", label: "Sanctions lab", note: "Practice the disposition calls CGSS questions probe" },
              { href: "/osint-lab", label: "OSINT & adverse media lab", note: "Triage screening hits — material risk vs noise" },
              { href: "/structure-lab", label: "UBO structure lab", note: "Unwrap ownership for vendor and entity vetting" },
            ],
          },
          {
            heading: "Practice under exam conditions",
            links: [
              { href: "/cert-mocks/cgss", label: "Timed CGSS mock", note: "57-question practice set with per-option explanations" },
              { href: "/review", label: "Daily review", note: "Spaced repetition on questions you've missed" },
              { href: "/cheatsheets", label: "Cheat sheets", note: "Printable revision for exam week" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What is CGSS training?",
            a: "CGSS training prepares you for the ACAMS Certified Government Sector Screening Specialist exam — covering vetting methodology for government-sector roles including background checks, sanctions/PEP exposure, adverse media and financial disclosure review. This site offers free study resources plus a practice mock.",
          },
          {
            q: "Is CGSS training free?",
            a: "The study material here is free — screening labs, sanctions practice and cheat sheets. The CGSS practice mock is part of Pro.",
          },
          {
            q: "Who should take the CGSS certification?",
            a: "Professionals in government vetting, facility clearance, vendor screening and public-sector compliance — roles where background investigations carry legal and security weight.",
          },
          {
            q: "How does CGSS differ from CAMS?",
            a: "CAMS covers anti-money-laundering broadly; CGSS focuses specifically on government-sector screening — personnel vetting, entity checks and conflict-of-interest review. They're complementary credentials within ACAMS.",
          },
        ]}
        cta={{ label: "Try the CGSS mock", href: "/cert-mocks/cgss" }}
      />
    </>
  );
}
