import type { Metadata } from "next";
import Link from "next/link";
import GoAmlLab from "@/components/GoAmlLab";
import ProGate from "@/components/ProGate";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "goAML Filing Lab — File a Mock STR (India/UAE)",
  description:
    "Practice filing a suspicious transaction report in the goAML format used by FIU-IND and goAML UAE — complete the STR fields, write the narrative, and get scored against an FIU analyst's rubric.",
};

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
        <ProGate
          tool="goAML STR Filing Lab"
          blurb="File a mock suspicious transaction report in the goAML format — complete the STR fields, write the narrative and get scored against an FIU analyst's rubric with a model answer."
        >
          <GoAmlLab />
        </ProGate>
      </div>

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
