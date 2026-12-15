import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "SAR Writing Guide & Practice — Suspicious Activity Reports | AML/KYC Wiki",
  description:
    "Learn to write SARs/STRs that get filed right: the five Ws + how, narrative structure, filing deadlines across jurisdictions and a graded SAR writer lab.",
};

export default function SarWritingPage() {
  return (
    <>
      <ViewTracker type="course" id="sar-writing" />
      <SeoLanding
        eyebrow="SAR / STR Writing"
        title="SAR writing — what separates a filing from a formality"
        sub="Investigators and prosecutors read your narrative. Learn the structure that makes a SAR actionable, then grade your own drafts."
        intro={
          <p>
            A SAR that just lists transactions gets filed and forgotten. A SAR
            that tells the story — who, what, when, where, why, how — gives the
            investigator a case. This track covers narrative structure, the
            regulatory minimums per jurisdiction, and the common QA rejections.
          </p>
        }
        sections={[
          {
            heading: "Learn the craft",
            links: [
              { href: "/courses/kyc-cdd-tm-analyst/chapters/6.1", label: "SAR/STR fundamentals", note: "Ch. 6.1 — the five Ws + how and what 'suspicious' legally means" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/6.2", label: "Narrative writing", note: "Ch. 6.2 — structure, facts and plain language that survives review" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/6.3", label: "Filing timelines across jurisdictions", note: "Ch. 6.3 — 30-day clocks, continuing-activity rules, FIU-IND specifics" },
              { href: "/filing", label: "Filing guides", note: "Jurisdiction-by-jurisdiction reporting mechanics" },
            ],
          },
          {
            heading: "Practice the draft",
            links: [
              { href: "/sar-writer", label: "SAR writer lab", note: "Draft a filing-quality narrative and get it graded" },
              { href: "/practice?tab=shift", label: "Work a shift", note: "Investigate alerts end-to-end — the SAR is the finale" },
              { href: "/lookback", label: "Lookback review lab", note: "Audit SAR dispositions like an examiner would" },
            ],
          },
          {
            heading: "Avoid the QA rejection",
            body: "The most common SAR defects: conclusions without facts, missing the 'why it's suspicious' link, wrong party roles, and late filing. The SAR writer grades all four.",
          },
        ]}
        faqs={[
          {
            q: "What must a SAR contain?",
            a: "At minimum: who (customer and counterparties), what (the suspicious activity), when (dates and timing), where (accounts and jurisdictions), why (what makes it suspicious vs normal), and how (the mechanism — structuring, layering, TBML). Regulatory forms vary; the narrative standard is universal.",
          },
          {
            q: "How long do I have to file a SAR?",
            a: "In the US, FinCEN requires filing within 30 days of initial detection (60 for ongoing activity with no suspect). FIU-IND and other jurisdictions have their own clocks — chapter 6.3 maps them all.",
          },
        ]}
        cta={{ label: "Write your first SAR draft", href: "/sar-writer" }}
      />
    </>
  );
}
