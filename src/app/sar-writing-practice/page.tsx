import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "SAR Writing Practice — Draft Suspicious Activity Narratives Free",
  description:
    "Practice writing SAR/STR narratives from real case briefs. Learn the Five Ws structure, avoid common FIU deficiencies, and get rubric-scored feedback on every draft.",
  alternates: { canonical: "/sar-writing-practice" },
};

export default function SarWritingPracticePage() {
  return (
    <>
      <ViewTracker type="search" id="sar-writing-practice" />
      <SeoLanding
        eyebrow="Field craft · Filing"
        title="SAR writing practice for AML analysts"
        sub="The narrative is the most-judged part of a suspicious activity report. Learn the structure FIU reviewers expect, then drill it on real case briefs."
        intro={
          <>
            <p>
              Every SAR/STR lives or dies on its narrative — the structured
              fields get it filed, but the{" "}
              <strong className="text-ink">Part V narrative</strong> is what law
              enforcement actually reads. FinCEN&apos;s own guidance flags the
              same recurring deficiencies: too vague, too brief, missing the
              &quot;why,&quot; and conclusory instead of factual.
            </p>
            <p>
              This page is the practice path: understand what a filing-grade
              narrative looks like, then write your own and get scored.
            </p>
          </>
        }
        sections={[
          {
            heading: "What a strong SAR narrative covers",
            body: "The Five Ws framework every FIU reviewer applies — plus the details that separate a fileable narrative from a bounced one.",
            links: [
              {
                href: "/sar-writer",
                label: "SAR narrative writing lab",
                note: "Draft from a case brief → rubric score + model answer. Start here.",
              },
              {
                href: "/filing",
                label: "Filing walkthroughs by jurisdiction",
                note: "US BSA, UK DAML, goAML, FINTRAC, FIU-IND, STRO — how each FIU wants it filed.",
              },
              {
                href: "/cheatsheets",
                label: "SAR/STR cheat sheets",
                note: "Quick-reference structures and red-flag lists for drafting under time pressure.",
              },
              {
                href: "/tm-console",
                label: "TM console with SAR clock",
                note: "Disposition alerts under deadline pressure, then escalate the ones that need a narrative.",
              },
            ],
          },
          {
            heading: "The Five Ws — and what reviewers penalise",
            body: "WHO: every subject — account holder, beneficiaries, counterparties, entities. WHAT: specific transactions — type, amount, instrument, account, date. WHEN: exact dates and timeframes, not 'recently'. WHERE: branches, jurisdictions, institutions. WHY: the suspicion rationale — facts that made it suspicious, not a conclusion. HOW: source of funds, layering pattern, nexus to the typology. The most common rejection reasons are vagueness ('unusual activity'), missing totals, internal jargon (alert codes, case IDs the reader can't see), and stating conclusions instead of facts.",
          },
          {
            heading: "A practice path that works",
            body: "1) Read a filing walkthrough for your jurisdiction so you know the destination format. 2) Work alert dispositions in the TM console until escalation triggers feel automatic. 3) Write narratives in the SAR lab — the rubric scores Five Ws coverage, objective tone, figures and KYC variance, and every exercise ships a model FIU-quality answer to compare against. 4) For interviews, the same skill is tested verbally — /interview-prep has SAR-narrative questions.",
            links: [
              {
                href: "/interview-prep",
                label: "SAR interview questions",
                note: "How to explain a filing decision out loud — the verbal version of this skill.",
              },
              {
                href: "/rfi-lab",
                label: "RFI & production-order lab",
                note: "The follow-on skill — regulator and LE requests after the SAR lands.",
              },
              {
                href: "/capstone",
                label: "Capstone case file",
                note: "One case end-to-end: KYC review, alert triage, SAR narrative, examiner Q&A.",
              },
            ],
          },
        ]}
        faqs={[
          {
            q: "How do I practise writing SAR narratives for free?",
            a: "The SAR Writing lab gives you a case brief and scores your draft across Five Ws coverage, objectivity, figures and KYC variance — with a model answer to compare. Certification-length access is part of Pro; the underlying skill drills are free to preview.",
          },
          {
            q: "What is the correct SAR narrative structure?",
            a: "Subject identification first, then a plain-language summary of the suspicious activity, then chronological detail: who did what, when, where, amounts and instruments, why it is suspicious, and what remains unknown. Facts only — no conclusions, no internal codes.",
          },
          {
            q: "How long should a SAR narrative be?",
            a: "As long as it needs to be and no longer — typically one to three pages. Completeness beats brevity, but padding and repetition are penalised. Every sentence should carry a fact the investigator needs.",
          },
          {
            q: "Is there a SAR narrative template or example I can follow?",
            a: "Yes — the structure above is the template: subject block, plain-language summary, then chronological Five Ws detail ending with what remains unknown. Inside the SAR writing lab every exercise ships a model FIU-quality narrative so you can compare your draft against a real example, sentence by sentence.",
          },
          {
            q: "Is SAR writing different from STR writing?",
            a: "The skill is identical — STR (suspicious transaction report) is the UK/EU term, SAR (suspicious activity report) is the US term. The narrative craft, Five Ws structure and FIU expectations are the same.",
          },
          {
            q: "Can AI write my SAR for me?",
            a: "AI can help draft, but filings carry personal accountability — regulators expect the filing institution's own analysis. Use AI for structure and phrasing practice, always verify facts against the case file, and never paste real customer data into public AI tools.",
          },
        ]}
        cta={{ label: "Open the SAR writing lab", href: "/sar-writer" }}
      />
    </>
  );
}
