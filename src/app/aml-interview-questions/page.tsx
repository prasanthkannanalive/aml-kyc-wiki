import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML Interview Questions & Answers — Analyst Prep",
  description:
    "AML and KYC interview questions with model answers — typologies, TM workflows, SAR writing, sanctions and career scenarios. Practice with per-JD mock decks.",
};

export default function AmlInterviewQuestionsPage() {
  return (
    <>
      <ViewTracker type="course" id="aml-interview-questions" />
      <SeoLanding
        eyebrow="Interview Prep"
        title="AML interview questions — the ones interviewers actually ask"
        sub="Definition questions, scenario judgment, typology deep-dives and career questions — with the reasoning behind each answer."
        intro={
          <p>
            AML interviews test judgment, not memorization. The question bank
            below is organized the way real interviews go: fundamentals first,
            then scenario questions where the interviewer describes an alert
            and asks what you do. Every answer explains the reasoning — that is
            what gets you hired.
          </p>
        }
        sections={[
          {
            heading: "Question banks by domain",
            links: [
              { href: "/interview-prep", label: "Full interview question bank", note: "Core definitions, lists & regimes, process & workflow questions" },
              { href: "/jd-gap", label: "JD gap analyzer", note: "Paste a job description — see which skills you're missing" },
              { href: "/job-simulation", label: "Job simulation", note: "Work an analyst shift scored like a real assessment" },
              { href: "/careers", label: "AML careers hub", note: "Role paths, readiness scoring and live openings" },
            ],
          },
          {
            heading: "Scenario practice — where interviews are won",
            body: "Interviewers describe a customer or alert and ask 'what do you do?' These labs train exactly that reflex.",
            links: [
              { href: "/practice?tab=shift", label: "Work a shift", note: "Timed alerts — flag transactions, link parties, choose dispositions" },
              { href: "/sandbox", label: "Alert sandbox", note: "Single-alert triage with full customer context" },
              { href: "/osint-lab", label: "OSINT lab", note: "Adverse-media and namesake judgment calls" },
            ],
          },
          {
            heading: "Certify the knowledge first",
            links: [
              { href: "/cert-mocks", label: "Certification mocks", note: "IIBF, NISM XXIV, CAMS, CGSS — timed practice exams" },
              { href: "/courses", label: "Free courses", note: "The theory every interview question assumes" },
              { href: "/cheatsheets", label: "Cheatsheets", note: "Last-minute revision for every course" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What AML interview questions come up most?",
            a: "Definitions (ML vs predicate offence, CDD vs EDD), scenario judgment ('an alert shows structuring — walk me through your investigation'), typology recognition, SAR filing standards, and role-specific questions about your previous alert queue experience.",
          },
          {
            q: "What SAR interview questions should I prepare for?",
            a: "Interviewers probe the suspicion standard ('when do you file — suspicion or proof?'), the 30-day clock and 60-day no-subject rule, what belongs in the narrative versus the form fields, tipping-off, and whether you can describe a narrative you wrote. Rehearse answers with the Five Ws structure and be ready to defend why your facts met the suspicion bar.",
          },
          {
            q: "How should I answer 'tell me about a suspicious case you handled'?",
            a: "Use the five Ws + how: who the customer was, what pattern you saw, when it happened, where the funds moved, why it was suspicious, and how you dispositioned it. Practice this structure in the shift sim until it's automatic.",
          },
        ]}
        cta={{ label: "Open the question bank", href: "/interview-prep" }}
      />
    </>
  );
}
