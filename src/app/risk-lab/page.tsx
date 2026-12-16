import type { Metadata } from "next";
import RiskRatingLab from "@/components/RiskRatingLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Customer Risk Rating Lab — AML/KYC Wiki",
  description:
    "Practice the risk-based approach: read customer profiles — PEPs, high-risk jurisdictions, cash-intensive businesses, VASPs, vulnerable customers — and assign the correct inherent-risk band and control tier.",
};

export default async function RiskLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="risk-rating-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          RBA · CDD/EDD calibration · PEP & RCA tiers · synthetic profiles
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <RiskRatingLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Customer Risk Rating Lab"
              blurb="The calibration drill examiners use on your risk methodology — band customer profiles Low/Medium/High and learn which driver set the rating and which control (SDD/CDD/EDD) is proportionate. Over-rating burns EDD capacity; under-rating is a finding."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Covers the risk-based-approach modules in the{" "}
        <Link href="/courses/kyc-cdd-tm-analyst" className="text-emerald-400 hover:underline">
          KYC/CDD analyst course
        </Link>{" "}
        and the PEP chapter of the{" "}
        <Link href="/courses/sanctions-screening" className="text-emerald-400 hover:underline">
          sanctions screening course
        </Link>
        . Once bands are instinctive, test them on real alerts in the{" "}
        <Link href="/tm-console" className="text-emerald-400 hover:underline">
          TM Console
        </Link>
        .
      </p>
    </div>
  );
}
