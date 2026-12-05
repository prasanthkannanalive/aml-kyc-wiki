import type { Metadata } from "next";
import Link from "next/link";
import ResumeChecker from "@/components/ResumeChecker";

export const metadata: Metadata = {
  title: "ATS Resume Checker — AML/KYC Wiki",
  description:
    "Free compliance-ATS resume check: keyword coverage, quantified-impact bullets, section structure — plus optional target-JD matching. Runs in your browser.",
};

export default function ResumeCheckPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
        Free tool
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
        ATS resume checker for compliance roles
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Compliance ATS screens look for specific vocabulary — SAR/STR, CDD/EDD,
        sanctions lists, alert volumes. Paste your resume, get a score, see
        exactly which keywords and bullet patterns are missing. Optionally paste
        the JD you&apos;re targeting for a skill-area match.
      </p>

      <div className="mt-4 flex flex-wrap gap-3 text-xs">
        <Link href="/careers" className="rounded-lg border border-line px-3 py-1.5 text-muted transition-colors hover:border-emerald-400/50 hover:text-ink">
          ← Live job feed
        </Link>
        <Link href="/jd-gap" className="rounded-lg border border-line px-3 py-1.5 text-muted transition-colors hover:border-emerald-400/50 hover:text-ink">
          JD skill-gap analyzer →
        </Link>
        <Link href="/portfolio" className="rounded-lg border border-line px-3 py-1.5 text-muted transition-colors hover:border-emerald-400/50 hover:text-ink">
          Proof-of-work portfolio →
        </Link>
      </div>

      <div className="mt-6">
        <ResumeChecker />
      </div>
    </div>
  );
}
