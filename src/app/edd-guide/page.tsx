import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";
import BranchingDialogue from "@/components/BranchingDialogue";

export const metadata: Metadata = {
  title: "EDD Guide — Enhanced Due Diligence Explained",
  description:
    "Free EDD guide: when enhanced due diligence is required, source of funds vs wealth, high-risk customers and jurisdictions, and the evidence EDD demands.",
};

export default function EddGuidePage() {
  return (
    <>
      <ViewTracker type="course" id="edd-guide" />
      <SeoLanding
        eyebrow="EDD Guide"
        title="Enhanced due diligence — when CDD stops being enough"
        sub="The triggers, the evidence and the documentation that make EDD defensible when a regulator asks."
        intro={
          <p>
            EDD is where onboarding judgment gets tested. Do it too lightly and
            you&rsquo;re exposed; do it as a checkbox and you&rsquo;ve wasted the control.
            This guide maps the triggers — high-risk customers, jurisdictions,
            products and activity — to the evidence each one actually requires.
          </p>
        }
        sections={[
          {
            heading: "When EDD is required",
            links: [
              { href: "/courses/kyc-cdd-tm-analyst/chapters/1.3", label: "CDD, SDD & EDD: matching controls to risk", note: "Ch. 1.3 — the framework for deciding which control applies" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/1.6", label: "Customer risk rating in practice", note: "Ch. 1.6 — tiers, triggers and overrides that escalate a file to EDD" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/2.5", label: "Source of wealth vs source of funds", note: "Ch. 2.5 — the two evidences EDD most often demands" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/3.5", label: "Entity EDD", note: "Ch. 3.5 — enhanced checks for complex ownership structures" },
            ],
          },
          {
            heading: "Practice the risk calls",
            links: [
              { href: "/risk-lab", label: "Risk Rating Lab", note: "Band real customer profiles — PEPs, RCAs, high-risk jurisdictions, VASPs" },
              { href: "/structure-lab", label: "UBO Structure Lab", note: "The ownership unwrapping EDD depends on" },
              { href: "/rfi-lab", label: "RFI Lab", note: "Draft the information requests EDD produces" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What triggers enhanced due diligence?",
            a: "High-risk customers (PEPs, RCAs, adverse media), high-risk jurisdictions, complex ownership, unusual products or activity, and transaction patterns that don't match the declared profile. Chapter 1.6 maps each trigger to the control it requires.",
          },
          {
            q: "What evidence does EDD actually require?",
            a: "Typically: source of funds and source of wealth documentation, senior management approval, enhanced ongoing monitoring, and for entities — full beneficial-ownership unwrapping. The difference between defensible EDD and a checkbox is whether each item is evidenced, not just collected.",
          },
        ]}
        cta={{ label: "Read the EDD chapters free", href: "/courses/kyc-cdd-tm-analyst" }}
      />
      <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          Try it — branching EDD interview
        </p>
        <BranchingDialogue />
      </div>
    </>
  );
}
