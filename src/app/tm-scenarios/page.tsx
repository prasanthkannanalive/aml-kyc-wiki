import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "TM Scenarios — Transaction Monitoring Practice Cases | AML/KYC Wiki",
  description:
    "Practice transaction-monitoring scenarios: alert triage, structuring, TBML, mule accounts and crypto flows — graded dispositions with expert explanations.",
};

export default function TmScenariosPage() {
  return (
    <>
      <ViewTracker type="course" id="tm-scenarios" />
      <SeoLanding
        eyebrow="TM Scenarios"
        title="Transaction monitoring scenarios — graded like a real queue"
        sub="Alert triage, structuring, TBML, mule accounts, funnel accounts and crypto off-ramps — every disposition explained."
        intro={
          <p>
            Reading about typologies is easy; spotting them in a live alert is
            the job. These scenarios put a customer file, a transaction history
            and an alert in front of you — you make the call, then see what an
            experienced analyst would flag and why.
          </p>
        }
        sections={[
          {
            heading: "Scenario practice",
            links: [
              { href: "/sandbox", label: "Alert sandbox", note: "TM alert triage with full customer and transaction context" },
              { href: "/practice?tab=shift", label: "Work a shift", note: "Multiple timed alerts — the full analyst desk" },
              { href: "/playground", label: "Playground", note: "145 decision scenarios across 18 domains" },
              { href: "/challenge", label: "Daily challenge", note: "One scenario a day — free, no account needed" },
            ],
          },
          {
            heading: "The typologies these scenarios cover",
            links: [
              { href: "/typologies", label: "Typologies library", note: "Structuring, layering, TBML, funnel accounts, mule flows" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/4.4", label: "Rapid movement & funnel accounts", note: "Ch. 4.4 — pass-through patterns that dominate alert queues" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/4.5", label: "TBML red flags", note: "Ch. 4.5 — invoice, pricing and routing mismatches" },
              { href: "/crypto-trace", label: "Crypto trace lab", note: "On-chain scenarios — mixers, chain-hops, exchange choke points" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What's the difference between an alert and a scenario here?",
            a: "An alert is a single TM notification you disposition; a scenario is a full case with customer context, transaction history and a narrative — closer to what an investigator sees.",
          },
          {
            q: "Are the scenarios realistic?",
            a: "They're modeled on real typologies — structuring just under thresholds, TBML invoice mismatches, mule account flows, crypto off-ramps — with FIU-grade SAR-quality answer keys.",
          },
        ]}
        cta={{ label: "Try a scenario free", href: "/challenge" }}
      />
    </>
  );
}
