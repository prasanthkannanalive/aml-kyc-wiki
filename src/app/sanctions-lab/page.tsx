import type { Metadata } from "next";
import SanctionsLab from "@/components/SanctionsLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sanctions Screening Lab — AML/KYC Wiki",
  description:
    "Disposition fuzzy sanctions-list hits like a screening analyst — true match, false positive or needs-verification. Namesakes, aliases, transliteration traps and the strict-liability stakes of a missed designation.",
};

export default async function SanctionsLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="sanctions-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Screening · sanctions lists · match vs namesake
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <SanctionsLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Sanctions Screening Lab"
              blurb="Sanctions screening generates mostly fuzzy hits — your job is deciding which are real. Call each hit a true match, false positive or needs-verification. Miss a designation and it's a strict-liability breach; clear one carelessly and it's an audit finding."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Covers the sanctions-screening and list-matching modules of the{" "}
        <Link href="/courses/kyc-cdd-tm-analyst" className="text-emerald-400 hover:underline">
          KYC/CDD analyst course
        </Link>{" "}
        and{" "}
        <Link href="/courses/sanctions-screening" className="text-emerald-400 hover:underline">
          sanctions screening practice
        </Link>
        . All list entries are fictionalised teaching examples.
      </p>
    </div>
  );
}
