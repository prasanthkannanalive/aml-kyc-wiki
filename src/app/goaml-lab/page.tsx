import type { Metadata } from "next";
import Link from "next/link";
import GoAmlLab from "@/components/GoAmlLab";
import ViewTracker from "@/components/ViewTracker";
import { jsonLdScript } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "goAML Reporting Format — File a Mock STR (India/UAE)",
  description:
    "Practice the goAML reporting format used by FIU-IND and goAML UAE: complete the STR fields, write the narrative and get scored against an FIU analyst's rubric. Learn SAR vs STR differences and filing deadlines.",
  alternates: { canonical: "/goaml-lab" },
};

const GOAML_FAQS = [
  {
    q: "What is the goAML reporting format?",
    a: "goAML is the XML-based reporting format used by FIU-IND (India) and adopted by goAML UAE and several other FIUs. Reports are filed as STRs (suspicious transaction reports) or CTRs through the goAML portal, with structured fields for the reporting entity, transacting parties, transaction details and the narrative of suspicion.",
  },
  {
    q: "What is the difference between a SAR and an STR?",
    a: "They are the same instrument under different names — SAR (suspicious activity report) is the US FinCEN term, STR (suspicious transaction report) is the UK, EU, India (goAML) and UAE term. The suspicion standard, narrative requirements and confidentiality rules are equivalent across regimes.",
  },
  {
    q: "How long do I have to file a goAML STR?",
    a: "Deadlines vary by jurisdiction — typically 15 days in India (FIU-IND) once suspicion is formed, with shorter windows for terrorism financing. Always confirm against your regulator's current rules; the filing walkthroughs at /filing list each deadline side by side.",
  },
];

export default function GoAmlLabPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="goaml-lab" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Filing simulation
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        goAML STR Filing Lab
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Knowing a SAR/STR is required is half the job — filing it correctly is
        the other. Work a live scenario, complete the goAML fields the way
        FIU-IND and goAML UAE analysts expect, and get scored on completeness
        and narrative quality against a model filing.
      </p>

      <div className="mt-8">
        <GoAmlLab />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: GOAML_FAQS.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />

      <section className="mt-12">
        <h2 className="text-xl font-bold tracking-tight">goAML filing — quick answers</h2>
        <dl className="mt-4 space-y-4">
          {GOAML_FAQS.map((f) => (
            <div key={f.q} className="rounded-lg border border-line bg-surface/60 p-4">
              <dt className="text-sm font-semibold text-ink">{f.q}</dt>
              <dd className="mt-1 text-sm leading-6 text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-6 text-xs leading-5 text-faint">
        Theory first? The{" "}
        <Link href="/filing" className="text-emerald-400 hover:underline">
          jurisdiction filing walkthroughs
        </Link>{" "}
        cover deadlines, channels and form fields for India, UAE, US, UK and
        the EU. Deeper narrative craft lives in the{" "}
        <Link
          href="/courses/kyc-cdd-tm-analyst/chapters/6.1"
          className="text-emerald-400 hover:underline"
        >
          SAR/STR fundamentals chapter
        </Link>
        .
      </p>
    </div>
  );
}
