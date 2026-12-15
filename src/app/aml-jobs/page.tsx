import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML Jobs & Careers — Analyst Roles, Salaries & Hiring | AML/KYC Wiki",
  description:
    "AML analyst careers: KYC, TM, fraud and sanctions roles — readiness scoring, JD gap analysis, live job openings and interview preparation.",
};

export default function AmlJobsPage() {
  return (
    <>
      <ViewTracker type="course" id="aml-jobs" />
      <SeoLanding
        eyebrow="AML Careers"
        title="AML jobs — from first alert queue to MLRO"
        sub="Know which role fits you, measure your readiness against real job descriptions, and walk into interviews with scored reps."
        intro={
          <p>
            AML careers split into distinct tracks — onboarding/KYC, transaction
            monitoring, fraud investigation, sanctions and financial
            intelligence. Each rewards different skills. The career tools here
            map your actual activity to the roles employers hire for.
          </p>
        }
        sections={[
          {
            heading: "Find your track",
            links: [
              { href: "/careers", label: "Careers hub", note: "Role paths from analyst to MLRO, readiness scoring, live openings" },
              { href: "/courses", label: "Skill-matched courses", note: "Each course lists the roles it prepares you for" },
              { href: "/disciplines", label: "Disciplines", note: "AML, KYC, TM, fraud, sanctions — pick your specialty" },
            ],
          },
          {
            heading: "Prove readiness to employers",
            body: "Hiring managers want evidence, not claims. These tools produce it.",
            links: [
              { href: "/jd-gap", label: "JD gap analyzer", note: "Paste a real job description — see exactly what to fix" },
              { href: "/portfolio", label: "Portfolio", note: "Your scored labs and completed investigations, shareable" },
              { href: "/interview-prep", label: "Interview prep", note: "Question banks and per-JD mock decks" },
            ],
          },
          {
            heading: "Get interview-ready",
            links: [
              { href: "/job-simulation", label: "Job simulation", note: "A scored analyst shift — the closest thing to a work trial" },
              { href: "/aml-interview-questions", label: "AML interview questions", note: "The questions interviewers actually ask" },
              { href: "/cert-mocks", label: "Cert mocks", note: "IIBF/NISM/CAMS credentials employers recognize" },
            ],
          },
        ]}
        faqs={[
          {
            q: "What AML jobs exist?",
            a: "KYC/CDD analyst, TM analyst, fraud investigator, sanctions screener, SAR writer, financial intelligence analyst, and governance roles up to MLRO. Fintechs also hire crypto/VASP compliance analysts — covered by the virtual-asset course.",
          },
          {
            q: "Do I need a certification to get an AML job?",
            a: "Not always — practical judgment matters more. But IIBF, NISM and CAMS credentials are common requirements in India and enterprise roles. The cert mocks prepare you for all of them.",
          },
        ]}
        cta={{ label: "Check your career readiness", href: "/careers" }}
      />
    </>
  );
}
