import type { Metadata } from "next";
import CapstoneLab from "@/components/CapstoneLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Capstone Case File — Full AML Investigation Lab",
  description:
    "One customer file taken end-to-end: KYC risk rating, transaction triage, SAR decision and narrative, then examiner Q&A. The complete investigation workflow in a single case.",
};

export default async function CapstonePage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="capstone-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Capstone · KYC → triage → SAR → exam · one case file
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <CapstoneLab preview={!pro} />
        {!pro && (
          <div className="mt-4">
            <ProGate
              tool="Capstone Case File"
              blurb="The full investigation nobody else offers — take 'Meridian Freight Systems' from onboarding file to filed SAR to examiner cross-examination. Four stages, one case, every skill compounding: a missed UBO in stage 1 is what lets the scheme run in stage 3."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Synthesizes the{" "}
        <Link href="/courses/kyc-cdd-tm-analyst" className="text-emerald-400 hover:underline">
          KYC/CDD analyst course
        </Link>
        ,{" "}
        <Link href="/courses/trade-based-laundering" className="text-emerald-400 hover:underline">
          TBML course
        </Link>{" "}
        and examiner practice. Warm up on the{" "}
        <Link href="/structure-lab" className="text-emerald-400 hover:underline">
          UBO Lab
        </Link>{" "}
        and{" "}
        <Link href="/risk-lab" className="text-emerald-400 hover:underline">
          Risk Rating Lab
        </Link>{" "}
        first if stage 1 feels unfamiliar.
      </p>
    </div>
  );
}
