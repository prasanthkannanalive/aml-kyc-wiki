import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Alert Investigation Training — L2 Review, Disposition & SAR Escalation",
  description:
    "Train the L2 alert-review skill employers hire for: work a TM alert queue, separate false positives from suspicious activity, correlate related alerts and escalate to SAR with a defensible rationale.",
  alternates: { canonical: "/alert-investigation" },
};

export default function AlertInvestigationPage() {
  return (
    <>
      <ViewTracker type="search" id="alert-investigation" />
      <SeoLanding
        eyebrow="Transaction monitoring · Investigation"
        title="Alert investigation training for TM analysts"
        sub="The L2 skill that decides whether an alert becomes a SAR or a false positive — alert queue work, disposition rationale and escalation, practised on real-regime cases."
        intro={
          <>
            <p>
              Transaction-monitoring alerts are only as good as the analyst who
              works them. A wrongly cleared alert is a missed report; a badly
              escalated one burns FIU credibility. Employers hiring for{" "}
              <strong className="text-ink">L2 alert review</strong> roles screen
              for exactly one thing: can you work a queue and defend every
              disposition?
            </p>
            <p>
              These labs reproduce that desk — queue, clock, evidence and
              escalation path included.
            </p>
          </>
        }
        sections={[
          {
            heading: "Work the queue like the ops desk",
            body: "Timed alert dispositions with SLA pressure — the closest thing to a live TM console without a license.",
            links: [
              {
                href: "/tm-console",
                label: "US TM console",
                note: "15 real-regime alerts — FinCEN, POCA, goAML — with SAR clock and AI grading.",
              },
              {
                href: "/sandbox",
                label: "Alert sandbox",
                note: "Free alert-queue triage — dispositions, rationales, instant feedback.",
              },
              {
                href: "/practice?tab=shift",
                label: "Analyst shift sim",
                note: "A full shift: pull statements, flag suspicious activity, link parties, disposition before SLA.",
              },
              {
                href: "/job-simulation",
                label: "Job simulation",
                note: "Live an analyst's shift end-to-end with scored decisions.",
              },
            ],
          },
          {
            heading: "The senior-analyst skills",
            body: "L2 work isn't alert-by-alert — it's seeing the scheme across the queue.",
            links: [
              {
                href: "/tm-console/cases",
                label: "Correlation lab",
                note: "Decide which alerts in the queue are the same underlying scheme.",
              },
              {
                href: "/lookback",
                label: "Lookback review lab",
                note: "Re-review closed alerts like a Big 4 engagement — missed SARs, over-filing, doc gaps.",
              },
              {
                href: "/capstone",
                label: "Capstone case file",
                note: "One case end-to-end — KYC review, alert triage, SAR narrative, examiner Q&A.",
              },
              {
                href: "/examiner",
                label: "Examiner findings lab",
                note: "Find the reportable findings in TM-program evidence — the oversight side.",
              },
            ],
          },
          {
            heading: "From disposition to filing",
            body: "Escalation is where investigations pay off — or fall apart.",
            links: [
              {
                href: "/sar-writing-practice",
                label: "SAR writing practice",
                note: "Turn the escalation rationale into a narrative an FIU can act on.",
              },
              {
                href: "/filing",
                label: "Filing walkthroughs",
                note: "BSA, DAML, goAML, FINTRAC, FIU-IND, STRO — where the report actually goes.",
              },
              {
                href: "/typologies",
                label: "Typologies reference",
                note: "Placement, layering, integration — the patterns alerts are testing for.",
              },
              {
                href: "/playground",
                label: "Playground",
                note: "145 hard scenarios across every typology — judgment reps at scale.",
              },
            ],
          },
        ]}
        faqs={[
          {
            q: "What does an L2 alert reviewer actually do?",
            a: "L2 takes escalated or complex alerts from the L1 queue: reconstructs the transaction timeline, tests the customer explanation against evidence, checks typology red flags, correlates related alerts, then decides — clear with rationale, request information, or escalate to SAR. The deliverable is a defensible documented decision, not just a click.",
          },
          {
            q: "How do I practise alert investigation without a TM system?",
            a: "The TM console and alert sandbox replicate the workflow — alert rationale, customer profile, transaction history, disposition options and SLA clock — on real-regime cases. The correlation lab adds the multi-alert scheme-spotting that separates L2 from L1.",
          },
          {
            q: "What is the difference between a false positive and a non-suspicious alert?",
            a: "A false positive is an alert the rule raised incorrectly (bad data, threshold misfire). Non-suspicious-but-valid means the rule worked and the activity is explained — legitimate income, known counterparties. Both get cleared, but the documented rationale differs, and examiners check that you know which is which.",
          },
          {
            q: "When should an alert be escalated to a SAR?",
            a: "When the facts support suspicion of money laundering or terrorist financing — not proof, suspicion. Escalate when the activity matches a typology without a reasonable innocent explanation, the customer can't explain it credibly, or corroborating evidence (KYC variance, counterparty risk, prior alerts) accumulates. Document what you knew and when.",
          },
          {
            q: "Is there a transaction monitoring analyst certification like CTMA?",
            a: "ACAMS offers the Certified Compliance Specialist (CCS) and the CTMA designation for hands-on TM practitioners; CAMS remains the generalist benchmark. Employers weigh demonstrated queue experience — alerts worked, dispositions written — above the acronym, which is exactly what the labs here build.",
          },
          {
            q: "Is alert investigation experience required for AML jobs?",
            a: "For L1/L2 TM roles, yes — it's the core job. For adjacent roles (KYC, financial intelligence, consulting), demonstrated alert-investigation skill is a strong differentiator even when not mandatory. The labs here are designed to give you that evidence fast.",
          },
        ]}
        cta={{ label: "Open the TM console", href: "/tm-console" }}
      />
    </>
  );
}
