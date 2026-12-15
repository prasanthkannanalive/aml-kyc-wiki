import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "PEP Screening Guide — Domestic, Foreign & RCAs | AML/KYC Wiki",
  description:
    "Free PEP screening training: domestic vs foreign PEPs, relatives and close associates, EDD workflows and ongoing monitoring — with scored screening labs.",
};

export default function PepScreeningPage() {
  return (
    <>
      <ViewTracker type="course" id="pep-screening" />
      <SeoLanding
        eyebrow="PEP Screening"
        title="PEP screening — classification, EDD and the judgment calls"
        sub="Politically exposed persons aren't a blocklist — they're a risk rating. Learn who counts, what EDD requires, and how to disposition borderline cases."
        intro={
          <p>
            PEP screening produces mostly false positives and occasional career-
            defining catches. The skill is classification: domestic vs foreign,
            the customer vs their relatives and close associates, and when
            standard CDD stops being enough.
          </p>
        }
        sections={[
          {
            heading: "Learn the PEP framework",
            links: [
              { href: "/courses/kyc-cdd-tm-analyst/chapters/2.3", label: "Domestic vs foreign PEPs", note: "Ch. 2.3 — classification and why the distinction drives the risk rating" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/2.4", label: "RCAs: relatives & close associates", note: "Ch. 2.4 — family members, business partners and the association test" },
              { href: "/courses/kyc-cdd-tm-analyst/chapters/2.6", label: "PEP EDD workflow", note: "Ch. 2.6 — senior management approval, source of wealth, ongoing monitoring" },
              { href: "/courses/sanctions-screening/chapters/5.1", label: "Lists, sources & currency", note: "Sanctions course ch. 5.1 — where PEP and sanctions data actually comes from" },
            ],
          },
          {
            heading: "Practice the dispositions",
            links: [
              { href: "/sanctions-lab", label: "Sanctions Lab", note: "True match vs namesake vs needs-verification — the PEP-adjacent judgment call" },
              { href: "/risk-lab", label: "Risk Rating Lab", note: "Calibrate the banding a PEP hit should trigger" },
              { href: "/osint-lab", label: "OSINT lab", note: "Adverse media and public-record checks on flagged individuals" },
            ],
          },
        ]}
        faqs={[
          {
            q: "Is every PEP prohibited from banking?",
            a: "No — a PEP status triggers enhanced due diligence, not prohibition. Domestic PEPs and foreign PEPs carry different risk weights; the obligation is documented EDD and senior approval, not refusal.",
          },
          {
            q: "Do PEP rules apply to the customer's family?",
            a: "Yes — relatives and close associates (RCAs) are treated as PEPs for EDD purposes. Chapter 2.4 covers who counts as an RCA and how far the association reaches.",
          },
        ]}
        cta={{ label: "Start the KYC course free", href: "/courses/kyc-cdd-tm-analyst" }}
      />
    </>
  );
}
