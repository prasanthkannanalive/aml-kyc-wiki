import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML Training Online — Free Courses, Labs & Certification Prep",
  description:
    "Free AML training online: money-laundering fundamentals, FATF frameworks, typologies, SAR writing and hands-on analyst labs. AML courses for beginners and working analysts — learn, then practice on real scenarios.",
  alternates: { canonical: "/aml-training" },
};

export default function AmlTrainingPage() {
  return (
    <>
      <ViewTracker type="course" id="aml-training" />
      <SeoLanding
        eyebrow="AML Training"
        title="AML training that ends in a decision, not a quiz score"
        sub="Learn anti-money-laundering fundamentals free, then prove judgment on alert queues, SAR writing and crypto trails."
        intro={
          <>
            <p>
              Most AML training stops at theory — you finish knowing what a
              structuring pattern is, but freeze when it lands in your queue.
              AML/KYC Wiki pairs every free chapter with scored practice: alert
              triage, SAR narratives, sanctions dispositions and blockchain
              tracing.
            </p>
            <p>
              The first module of every course and the first case of every lab
              are free forever. The rest unlocks with Pro.
            </p>
          </>
        }
        sections={[
          {
            heading: "Learn the fundamentals",
            body: "Start with the foundations course, then go deep on the typologies investigators actually file on.",
            links: [
              { href: "/courses", label: "All AML/KYC courses", note: "11 certification-aligned courses, first module of each free" },
              { href: "/courses/counter-terrorist-financing/chapters/1.1", label: "Why TF is not money laundering", note: "CTF course — the distinctions that trip up new analysts" },
              { href: "/typologies", label: "Typologies library", note: "Structuring, TBML, mule accounts, layering — searchable" },
              { href: "/glossary", label: "AML glossary", note: "Every term from adverse media to UBO, defined plainly" },
            ],
          },
          {
            heading: "Practice like an analyst",
            body: "Theory only counts when you can act on it. These are the hands-on reps.",
            links: [
              { href: "/practice", label: "Guided practice path", note: "Watch → Drill → Shift — one learning path" },
              { href: "/sandbox", label: "Alert sandbox", note: "TM alert triage with realistic customer files" },
              { href: "/sar-writer", label: "SAR writer", note: "Draft filings and get them graded like a QA reviewer" },
              { href: "/crypto-trace", label: "Crypto trace lab", note: "Follow stolen funds across chains — mixers, hops, KYC choke points" },
            ],
          },
          {
            heading: "Prepare for certification & interviews",
            links: [
              { href: "/cert-mocks", label: "Certification mocks", note: "IIBF, NISM XXIV, CAMS and CGSS practice exams" },
              { href: "/interview-prep", label: "Interview prep", note: "Question banks and per-JD mock decks" },
              { href: "/cheatsheets", label: "Cheatsheets", note: "Printable recaps for every course" },
              { href: "/exams", label: "Daily challenge", note: "One real AML question a day" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What is AML training?",
            a: "AML training teaches analysts to detect and report money laundering — customer due diligence, transaction monitoring, typology recognition, SAR/STR filing and the regulations behind them (FATF, BSA, PMLA). Good AML training ends in judgment: dispositions on real alerts, not just definitions.",
          },
          {
            q: "Is AML training here really free?",
            a: "The first module of every course and the first case of every lab are free forever — no card required. Pro unlocks the full programmes plus every lab, simulation and tool for ₹999/month or ₹7,999/year.",
          },
          {
            q: "Who is this AML training for?",
            a: "Career movers into financial-crime roles, working KYC/CDD and TM analysts sharpening judgment, fraud and compliance teams, and students preparing for IIBF, NISM or CAMS exams.",
          },
          {
            q: "Does it cover Indian regulations?",
            a: "Yes — FIU-IND reporting, PMLA, RBI directions and Indian exam patterns are covered alongside FATF, FinCEN, OFAC and EU frameworks.",
          },
        ]}
        cta={{ label: "Start with the free courses", href: "/courses" }}
      />
    </>
  );
}
