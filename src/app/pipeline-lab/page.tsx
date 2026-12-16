import type { Metadata } from "next";
import PipelineLab from "@/components/PipelineLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pipeline Spot-the-Bug Lab — AML/KYC Wiki",
  description:
    "Review AML data pipelines, SQL, cloud configs and AI components — tick the real defects among plausible nitpicks. Precision/recall scoring like a staff-engineer review.",
};

export default async function PipelineLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="pipeline-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Fincrime tech · code review · Python/SQL/cloud/AI
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <PipelineLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Pipeline Spot-the-Bug Lab"
              blurb="The financial-crime-technology skill — read AML pipeline artifacts and separate real defects (PII in logs, silent NaN coercion, unvalidated models) from plausible nitpicks. Scored on precision and recall, because false positives burn reviewer credibility."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Covers the engineering modules of the{" "}
        <Link href="/courses/financial-crime-technology" className="text-emerald-400 hover:underline">
          Financial Crime Technology course
        </Link>
        . Ready to write the queries yourself? The{" "}
        <Link href="/sql/ide" className="text-emerald-400 hover:underline">
          SQL IDE
        </Link>{" "}
        now includes vessel-AIS and hawala remittance datasets.
      </p>
    </div>
  );
}
