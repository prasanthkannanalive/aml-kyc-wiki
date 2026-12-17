import type { Metadata } from "next";
import Link from "next/link";
import { CERT_MOCKS } from "@/lib/cert-mocks";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML Certification Mock Exams Compared — IIBF, NISM, CAMS, CGSS",
  description:
    "Compare AML/KYC certification practice tests side by side — IIBF AML/KYC, NISM XXIV, ACAMS CAMS and CGSS mocks with real exam format, timing and pass marks. Free to try.",
  alternates: { canonical: "/cert-mocks/compare" },
};

const PICK_GUIDE = [
  {
    exam: "IIBF Certificate in AML/KYC",
    pick: "India-focused roles — banking ops, KYC desks, domestic compliance hiring.",
    mock: "/cert-mocks/iibf-aml-kyc",
  },
  {
    exam: "NISM Series XXIV (AML/CFT)",
    pick: "SEBI-regulated entities and capital-market compliance roles in India.",
    mock: "/cert-mocks/nism-xxiv",
  },
  {
    exam: "ACAMS CAMS",
    pick: "Global financial-crime careers — the credential employers worldwide recognise.",
    mock: "/cert-mocks/cams",
  },
  {
    exam: "CGSS (Central Government Security Services)",
    pick: "Government and PSU security/financial-crime vetting roles.",
    mock: "/cert-mocks/cgss",
  },
  {
    exam: "Operations & Tooling readiness",
    pick: "Job interviews — Actimize, Verafin, Quantexa, Chainalysis and SAR workflows.",
    mock: "/cert-mocks/ops-tooling",
  },
];

export default function CertMocksComparePage() {
  return (
    <>
      <ViewTracker type="search" id="cert-mocks-compare" />
      <SeoLanding
        eyebrow="Certification prep"
        title="AML certification mock exams, compared"
        sub="Which practice test should you sit first? Every major AML/KYC credential mapped to its real exam format — question count, duration and pass mark."
        intro={
          <p>
            Candidates searching for a{" "}
            <strong className="text-ink">CAMS mock test</strong>,{" "}
            <strong className="text-ink">IIBF AML practice paper</strong> or{" "}
            <strong className="text-ink">NISM XXIV sample questions</strong> usually
            need the same thing: a timed paper that matches the real exam. Here is
            how each credential compares — and which mock to start with.
          </p>
        }
        sections={[
          {
            heading: "The mocks at a glance",
            body: "Real question counts, real durations, real pass marks — plus per-option explanations on review so every miss teaches.",
            links: CERT_MOCKS.map((m) => ({
              href: `/cert-mocks/${m.id}`,
              label: m.cert,
              note: `${m.body} · ${m.format} · ${m.fee}`,
            })),
          },
          {
            heading: "Which mock should you take first?",
            body: "Match the credential to the role you're targeting — then use the shorter course-level papers in /exams for daily reps.",
            links: PICK_GUIDE.map((p) => ({
              href: p.mock,
              label: p.exam,
              note: p.pick,
            })),
          },
          {
            heading: "Beyond the mocks",
            body: "Certs test knowledge; jobs test judgment. Pair your mock with the labs that build the skills examiners and hiring managers probe.",
            links: [
              {
                href: "/sar-writer",
                label: "SAR narrative writing",
                note: "The most-judged skill in AML work — draft and get rubric-scored",
              },
              {
                href: "/tm-console",
                label: "TM console drills",
                note: "Disposition real-regime alerts on a SAR clock",
              },
              {
                href: "/sandbox",
                label: "Alert sandbox",
                note: "Free alert-queue triage — no account needed to preview",
              },
              {
                href: "/paths",
                label: "Certification learning paths",
                note: "Structured routes from zero to exam-ready",
              },
            ],
          },
        ]}
        faqs={[
          {
            q: "Are these mocks affiliated with IIBF, NISM or ACAMS?",
            a: "No. AML/KYC Wiki is an independent practice platform — mocks replicate the published exam format (question count, duration, pass mark) but issue no credential and are not endorsed by any certification body.",
          },
          {
            q: "Are the certification mocks free?",
            a: "The operations & tooling readiness mock is free. Certification-length mocks (IIBF, NISM, CAMS, CGSS) are part of Pro or the ₹299 Mock Pass, which unlocks all of them for 30 days.",
          },
          {
            q: "How is this different from paid question banks like Tigertest or CAMS Prep?",
            a: "Those are question banks. We pair exam-format mocks with scored practical labs — SAR writing, alert disposition, crypto tracing — the judgment skills the written exam assumes but doesn't test.",
          },
          {
            q: "Which AML certification should I get first?",
            a: "For India roles: IIBF AML/KYC or NISM XXIV. For global/remote roles: CAMS. For government vetting: CGSS. Take the matching mock here first — it's the cheapest readiness check.",
          },
        ]}
        cta={{ label: "Start with a free mock", href: "/cert-mocks/ops-tooling" }}
      />
      <div className="mx-auto max-w-4xl px-4 pb-14 sm:px-6">
        <p className="text-center text-sm text-muted">
          Comparing study resources instead?{" "}
          <Link href="/compare" className="text-emerald-400 hover:underline">
            See how AML/KYC Wiki compares to ACAMS, Sumsub and free PDFs
          </Link>
          .
        </p>
      </div>
    </>
  );
}
