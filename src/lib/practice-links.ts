// Contextual "put it into practice" links shown at the foot of every chapter.
// Maps course slug → hands-on labs that reinforce the material, for internal
// linking and learner progression.
export interface PracticeLink {
  href: string;
  label: string;
  blurb: string;
}

const MAP: Record<string, PracticeLink[]> = {
  "fraud-prevention": [
    { href: "/sandbox", label: "Alert Sandbox", blurb: "Disposition mock fraud alerts" },
    { href: "/doc-spotter", label: "Document Red-Flag Spotter", blurb: "Spot doctored and mismatched KYC docs" },
    { href: "/challenge", label: "Daily Challenge", blurb: "One fraud typology a day" },
  ],
  "sanctions-screening": [
    { href: "/osint-lab", label: "OSINT & Adverse Media Lab", blurb: "Screen names against open sources" },
    { href: "/filing", label: "Filing Guides", blurb: "Sanctions-reporting rules by jurisdiction" },
    { href: "/sandbox", label: "Alert Sandbox", blurb: "Work screening-hit dispositions" },
  ],
  "counter-terrorist-financing": [
    { href: "/tm-console", label: "US TM Console", blurb: "Triage CTF-pattern alerts" },
    { href: "/tm-console/cases", label: "Alert Correlation Lab", blurb: "Link structuring cells across accounts" },
    { href: "/challenge", label: "Daily Challenge", blurb: "CTF typology drills" },
  ],
  "financial-intelligence-trafficking": [
    { href: "/lookback", label: "Lookback Review Lab", blurb: "Audit a past alert population" },
    { href: "/rfi-lab", label: "RFI & Production-Order Lab", blurb: "Handle law-enforcement information requests" },
    { href: "/examiner", label: "Examiner Findings Lab", blurb: "Write findings a regulator would accept" },
  ],
  "kyc-cdd-tm-analyst": [
    { href: "/risk-lab", label: "Risk Rating Lab", blurb: "Score customer risk like an onboarding desk" },
    { href: "/structure-lab", label: "UBO Structure Lab", blurb: "Unpick beneficial ownership chains" },
    { href: "/sar-writer", label: "SAR Writer", blurb: "Draft a filing-quality suspicious activity report" },
    { href: "/walkthrough", label: "Site Walkthrough", blurb: "Tour every tool and course in order" },
  ],
  "virtual-asset-compliance": [
    { href: "/crypto-risk", label: "Crypto Risk Categories", blurb: "Travel-rule and VASP risk reference" },
    { href: "/crypto-trace", label: "Crypto Trace Lab", blurb: "Follow stolen funds across 100 on-chain scenarios" },
    { href: "/osint-lab", label: "OSINT & Adverse Media Lab", blurb: "Investigate wallet and entity exposure" },
    { href: "/sandbox", label: "Alert Sandbox", blurb: "On-chain monitoring alert practice" },
  ],
  "trade-based-laundering": [
    { href: "/doc-spotter", label: "Document Red-Flag Spotter", blurb: "Spot invoice and B/L manipulation" },
    { href: "/filing", label: "Filing Guides", blurb: "TBML reporting by jurisdiction" },
    { href: "/rfi-lab", label: "RFI & Production-Order Lab", blurb: "Trade-document production requests" },
  ],
  "financial-crime-technology": [
    { href: "/pipeline-lab", label: "Pipeline Spot-the-Bug Lab", blurb: "Debug a detection pipeline" },
    { href: "/sql/ide", label: "SQL IDE", blurb: "Query transaction data directly" },
    { href: "/tm-console", label: "US TM Console", blurb: "See the rules you just studied in action" },
  ],
  "data-privacy-ai-horizon": [
    { href: "/examiner", label: "Examiner Findings Lab", blurb: "Third-party and model-risk findings" },
    { href: "/rfi-lab", label: "RFI & Production-Order Lab", blurb: "Data-subject and regulator requests" },
    { href: "/challenge", label: "Daily Challenge", blurb: "Emerging-risk typology drills" },
  ],
  "us-payment-rails": [
    { href: "/rail-lab", label: "Payment Rail Spotter", blurb: "Tag typologies on rail-tagged alerts" },
    { href: "/tm-console", label: "US TM Console", blurb: "ACH, RTP and wire alert queue" },
    { href: "/sandbox", label: "Alert Sandbox", blurb: "Cross-rail layering scenarios" },
  ],
  "mis-excel-reporting": [
    { href: "/excel-lab", label: "Excel Practice Lab", blurb: "Build MIS packs on a real in-browser spreadsheet" },
    { href: "/challenge", label: "Daily Challenge", blurb: "One reporting/QA drill a day" },
    { href: "/review", label: "Daily Review", blurb: "Spaced repetition across the course banks" },
  ],
};

export function practiceLinksFor(courseSlug: string): PracticeLink[] {
  return MAP[courseSlug] ?? [];
}
