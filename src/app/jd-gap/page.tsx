import type { Metadata } from "next";
import Link from "next/link";
import JdGapAnalyzer from "@/components/JdGapAnalyzer";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "JD Skill-Gap Analyzer — AML/KYC Wiki",
  description:
    "Paste any AML/KYC job description and instantly see which skills it screens for — mapped to the exact course, lab or mock that covers each gap.",
};

export default function JdGapPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="jd-gap" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Free tool
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">JD skill-gap analyzer</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Every compliance JD screens for a known set of skills — SQL, SAR
        narratives, sanctions screening, typologies, Travel Rule. Paste the
        posting and get an instant checklist of what to close before you
        apply, with a direct link to the drill for each one.
      </p>

      <div className="mt-8">
        <JdGapAnalyzer />
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { href: "/careers", label: "Live openings feed", note: "25+ verified reqs with prep links" },
          { href: "/interview-prep", label: "Interview question bank", note: "200+ Q&A + per-JD mock decks" },
          { href: "/cert-mocks", label: "Certification mocks", note: "IIBF · NISM · CAMS formats" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-xl border border-line bg-surface/50 p-4 transition-colors hover:border-emerald-400/40"
          >
            <p className="text-sm font-bold text-ink">{l.label}</p>
            <p className="mt-1 text-[11px] leading-4 text-muted">{l.note}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
