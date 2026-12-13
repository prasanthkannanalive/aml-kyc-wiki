import type { Metadata } from "next";
import Link from "next/link";
import CaseFiles from "@/components/CaseFiles";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Fintech Case Files — Real AML Enforcement Cases as Interactive Labs",
  description:
    "Learn AML/KYC by living it: interactive decision exercises built from real enforcement cases — Danske Bank's €200bn laundering scandal, Westpac's 31 million unmonitored transactions, Wirecard's phantom billions and the 1MDB kleptocracy.",
};

export default function CaseFilesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="case-files" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Real-world lab
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Fintech Case Files</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        The failures that cost real institutions billions, rebuilt as interactive
        decision exercises. Each case replays the exact judgement calls where
        compliance teams — or their absence — decided the outcome. This is the
        work fintech and banking compliance teams actually do, trained on the
        cases that made headlines.
      </p>

      <div className="mt-8">
        <CaseFiles />
      </div>

      <p className="mt-6 text-xs leading-5 text-faint">
        Want the theory behind the judgement calls? The{" "}
        <Link href="/cases" className="text-emerald-400 hover:underline">
          case library
        </Link>{" "}
        covers typologies in depth, and the{" "}
        <Link href="/quick-start" className="text-emerald-400 hover:underline">
          Quick Start path
        </Link>{" "}
        gets you to a certificate in about 90 minutes.
      </p>
    </div>
  );
}
