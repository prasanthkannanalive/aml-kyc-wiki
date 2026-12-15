import type { Metadata } from "next";
import { courses } from "@/lib/content";

export const metadata: Metadata = {
  title: "About AML/KYC Wiki — Editorial Standards",
  description:
    "About AML/KYC Wiki — who builds the courses and labs, how content is sourced and reviewed, and the editorial standards behind every guide.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">About</h1>
      <div className="mt-6 space-y-5 leading-8 text-muted">
        <p>
          AML/KYC Wiki is a knowledge base for the people who do
          anti-money-laundering, know-your-customer and financial-crime
          operations work — analysts, compliance officers, fraud teams and the
          students training to join them.
        </p>
        <p>
          The content is built from professional certification study guides:
          Fraud Prevention, Sanctions Screening, Counter-Terrorist Financing,
          Financial Intelligence Against Human Trafficking and the Certified
          KYC/CDD & Transaction Monitoring Analyst programme —{" "}
          {courses.length} courses, each broken into modules and chapters so
          you can browse by discipline rather than by page number.
        </p>
        <p>
          The guides teach principles and mechanisms first — but they do not
          shy away from the numbers that matter: ownership thresholds,
          reporting deadlines and filing mechanics are taught with their
          jurisdictional sources. Where rules change fast, each chapter notes
          when it was last reviewed and points to the regulator or source to
          verify.
        </p>
        <p className="text-sm text-muted">
          This site is educational material. It is not legal advice and does not
          state what the law requires of any particular organisation — always
          rely on the text of the law, regulator guidance and professional
          advice.
        </p>
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight">The people behind it</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface/60 p-5">
            <p className="text-lg font-bold text-ink">Prasanth Kannan</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
              Founder &amp; Editor-in-Chief
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              Builds the platform and edits every course for accuracy against
              FATF, FIU-IND, FinCEN and OFAC source material. Background in
              fraud analytics and financial-crime operations.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-surface/60 p-5">
            <p className="text-lg font-bold text-ink">Contributing analysts</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
              Scenario &amp; lab review
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              Working AML/KYC professionals review alert scenarios, lab cases
              and exam questions for realism — dispositions, red flags and
              language are checked against what a real queue looks like.
            </p>
          </div>
        </div>
      </section>

      <section id="editorial-standards" className="mt-14 scroll-mt-20">
        <h2 className="text-2xl font-bold tracking-tight">
          Editorial standards
        </h2>
        <div className="mt-5 space-y-5 leading-8 text-muted">
          <p>
            <strong className="text-ink">Who writes this.</strong> Content is
            produced by the AML/KYC Wiki editorial desk, led by founder
            Prasanth Kannan, with scenario and lab review by working
            AML/KYC professionals — writing for analysts, compliance
            officers and students entering the field.
          </p>
          <p>
            <strong className="text-ink">How it is sourced.</strong> Courses
            are built from professional certification study guides and
            primary regulatory sources — FATF recommendations, FinCEN
            advisories and form instructions, RBI and FIU-IND directions,
            EU AML Directives, the UK MLRs and OFAC sanctions programmes.
            Every course page lists its sources under “Sources &amp; further
            reading”.
          </p>
          <p>
            <strong className="text-ink">How it stays current.</strong> Each
            chapter carries a “last reviewed” date. Where rules change
            quickly — sanctions programmes, reporting thresholds, AI
            regulation — the text names the regulator or source to verify
            rather than stating rules as permanent fact.
          </p>
          <p>
            <strong className="text-ink">How we correct errors.</strong> Spot
            something wrong or out of date? Use the{" "}
            <a href="/contact" className="text-emerald-400 hover:underline">
              contact page
            </a>{" "}
            — corrections are prioritized and the reviewing date is updated
            when a chapter is revised.
          </p>
        </div>
      </section>
    </div>
  );
}
