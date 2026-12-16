import type { Metadata } from "next";
import Link from "next/link";
import SeoLanding from "@/components/SeoLanding";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "How AML/KYC Wiki Compares — vs ACAMS, IIBF, Sumsub & PDFs | AML/KYC Wiki",
  description:
    "Honest comparison: AML/KYC Wiki vs ACAMS, IIBF/NISM prep, Sumsub Academy and free PDFs — who each is best for and where practical simulation wins.",
};

const COMPARISONS = [
  {
    name: "vs ACAMS (CAMS certification)",
    best: "ACAMS is the global gold standard for AML credentials — psychometrically validated, employer-recognized worldwide.",
    ours: "CAMS is expensive and theory-heavy. We don't replace the credential — we prepare you for the judgment it assumes. Free chapters + scored labs + a CAMS-format mock get you exam-ready at a fraction of the cost.",
    verdict: "Take CAMS for the credential; train here for the competence.",
  },
  {
    name: "vs IIBF / NISM exam prep",
    best: "IIBF and NISM are the Indian market standard — employers and regulators recognize them.",
    ours: "We offer IIBF AML/KYC, NISM XXIV, CAMS and CGSS mocks in exam format with per-option explanations — plus the practical labs those exams don't test but jobs require.",
    verdict: "Mock here, sit the real exam there.",
  },
  {
    name: "vs Sumsub Academy & vendor academies",
    best: "Vendor academies (Sumsub, ComplyAdvantage) are genuinely free and CPD-accredited — excellent for vendor-product knowledge.",
    ours: "They're vendor-owned: great for their tools, narrow elsewhere. We're independent — AML across all vendors, plus job simulations, SAR writing and career tools they don't offer.",
    verdict: "Use both — vendor academy for their stack, us for the job.",
  },
  {
    name: "vs free PDFs & YouTube",
    best: "Free PDFs cost nothing and cover theory adequately.",
    ours: "PDFs can't grade you. Our edge is the 145 scenarios, shift sim, SAR writer and crypto lab — the difference between reading about structuring and spotting it in an alert.",
    verdict: "PDFs for reference; this for readiness.",
  },
];

export default function ComparePage() {
  return (
    <>
      <ViewTracker type="course" id="compare" />
      <SeoLanding
        eyebrow="Compare"
        title="How AML/KYC Wiki compares — honestly"
        sub="We're not the credential body. We're the practice layer that makes you pass theirs — and do the job after."
        intro={
          <p>
            Every AML learner faces the same question: certification or
            practical training? The honest answer is both — but they solve
            different problems. Here&rsquo;s where each option wins.
          </p>
        }
        sections={[
          {
            heading: "Side-by-side",
            body: "Who each option is genuinely best for — no trashing competitors.",
          },
        ]}
        faqs={[]}
        cta={{ label: "Try the free tier", href: "/courses" }}
      />
      <div className="mx-auto max-w-4xl px-4 pb-14 sm:px-6">
        <div className="space-y-4">
          {COMPARISONS.map((c) => (
            <div key={c.name} className="rounded-2xl border border-line bg-surface/60 p-6">
              <h2 className="text-lg font-bold text-ink">{c.name}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-400">They do best</p>
                  <p className="mt-1 text-sm leading-6 text-muted">{c.best}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-sky-400">We do best</p>
                  <p className="mt-1 text-sm leading-6 text-muted">{c.ours}</p>
                </div>
              </div>
              <p className="mt-4 rounded-lg bg-ink/5 px-3 py-2 text-sm font-semibold text-ink">
                {c.verdict}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted">
          Still deciding?{" "}
          <Link href="/paths" className="text-emerald-400 hover:underline">See the learning paths</Link>{" "}
          or{" "}
          <Link href="/pricing" className="text-emerald-400 hover:underline">compare plans</Link>.
        </p>
      </div>
    </>
  );
}
