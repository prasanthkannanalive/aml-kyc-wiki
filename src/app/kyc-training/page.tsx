import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "KYC Training — CDD, EDD & Onboarding Practice",
  description:
    "Free KYC training: customer due diligence, beneficial ownership, PEP screening, EDD and UBO unwrapping — plus scored onboarding and risk-rating labs.",
};

export default function KycTrainingPage() {
  return (
    <>
      <ViewTracker type="course" id="kyc-training" />
      <SeoLanding
        eyebrow="KYC / CDD / EDD Training"
        title="KYC training for the onboarding desk, not the classroom"
        sub="CDD, EDD, beneficial ownership and PEP screening — learn the rules, then disposition real customer files."
        intro={
          <>
            <p>
              KYC failures rarely come from not knowing the regulation — they
              come from misjudging the file. This track teaches the judgement:
              when CDD is enough, when EDD is required, how to unwrap beneficial
              ownership, and how to disposition a sanctions or PEP hit.
            </p>
            <p>
              The first module of every course and the first case of every lab
              are free — structure unwrapping, risk rating, sanctions
              dispositions and more unlock with Pro.
            </p>
          </>
        }
        sections={[
          {
            heading: "Master customer due diligence",
            links: [
              { href: "/courses/kyc-cdd-tm-analyst/chapters/0.0", label: "KYC/CDD & TM Analyst — start here", note: "The flagship course: identity, entity, monitoring, SAR" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/2.1", label: "Identity verification & document authentication", note: "Ch. 2 — spotting forged and mismatched KYC documents" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/3.1", label: "Entity verification & corporate registry checks", note: "Ch. 3 — KYB, registry checks, shell-company tells" },
              { href: "/courses/sanctions-screening/chapters/1.1", label: "Sanctions screening fundamentals", note: "What a sanction is, UN/OFAC/EU regimes, freezes" },
            ],
          },
          {
            heading: "Practice the onboarding judgment calls",
            body: "These labs reproduce the decisions an onboarding or EDD analyst actually makes.",
            links: [
              { href: "/structure-lab", label: "UBO Structure Lab", note: "Unwrap multi-layer ownership trees, spot nominees and circular structures" },
              { href: "/risk-lab", label: "Risk Rating Lab", note: "Calibrate CDD/EDD banding on real customer profiles" },
              { href: "/sanctions-lab", label: "Sanctions Lab", note: "True match vs namesake vs needs-verification dispositions" },
              { href: "/osint-lab", label: "OSINT & Adverse Media Lab", note: "Triage screening hits — material risk vs noise" },
            ],
          },
          {
            heading: "Go deeper",
            links: [
              { href: "/courses/kyc-cdd-tm-analyst/chapters/4.1", label: "Monitoring systems: rule-based vs behavioural vs ML", note: "Ch. 4 — how TM actually works under the KYC umbrella" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/6.1", label: "SAR/STR fundamentals", note: "Ch. 6 — when onboarding findings become filings" },
              { href: "/courses/virtual-asset-compliance", label: "Virtual Asset Compliance", note: "VASP onboarding, Travel Rule and wallet screening" },
              { href: "/exams", label: "Daily challenge", note: "One KYC/AML decision question every day" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What is the difference between KYC, CDD and EDD?",
            a: "KYC (know your customer) is the umbrella obligation — verify identity and understand the customer. CDD (customer due diligence) is the standard process that delivers it: identification, verification, purpose and ongoing monitoring. EDD (enhanced due diligence) is the deeper version triggered by higher risk — PEPs, complex ownership, high-risk jurisdictions. Think of it as KYC = the requirement, CDD = the baseline process, EDD = the escalated version.",
          },
          {
            q: "What is the difference between CDD and EDD?",
            a: "CDD is the standard customer due diligence every institution performs at onboarding. EDD is enhanced due diligence — deeper verification triggered by higher risk: PEPs, high-risk jurisdictions, complex ownership, or suspicious activity. The course covers the triggers and the evidence each requires.",
          },
          {
            q: "How do I practice KYC decisions, not just read about them?",
            a: "The UBO Structure Lab, Risk Rating Lab, Sanctions Lab and OSINT Lab each present realistic customer files and grade your disposition — the same judgment calls an onboarding analyst makes daily.",
          },
          {
            q: "Is this KYC training relevant for Indian compliance roles?",
            a: "Yes — the course covers FIU-IND and RBI expectations alongside FATF standards, and the cert mocks include IIBF and NISM exam patterns used in India.",
          },
        ]}
        cta={{ label: "Start the KYC/CDD course free", href: "/courses/kyc-cdd-tm-analyst" }}
      />
    </>
  );
}
