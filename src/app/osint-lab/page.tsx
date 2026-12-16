import type { Metadata } from "next";
import OsintLab from "@/components/OsintLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "OSINT & Adverse Media Lab — AML/KYC Wiki",
  description:
    "Triage adverse-media screening hits like an investigator — decide material risk vs namesake noise vs needs-verification. The hardest skill in financial-crime investigations.",
};

export default async function OsintLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="osint-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Investigation · adverse media · signal vs noise
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <OsintLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="OSINT & Adverse Media Lab"
              blurb="Screening systems produce mostly noise — your job is finding the signal. Classify each adverse-media hit as material risk, irrelevant namesake, or needs-verification. Miss a real hit and a sanctioned actor banks with you; over-flag and the team stops reading alerts."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Covers the OSINT and adverse-media modules of the{" "}
        <Link href="/courses/kyc-cdd-tm-analyst" className="text-emerald-400 hover:underline">
          KYC/CDD analyst course
        </Link>{" "}
        and the human-trafficking indicators in{" "}
        <Link href="/courses/financial-intelligence-trafficking" className="text-emerald-400 hover:underline">
          Financial Intelligence
        </Link>
        .
      </p>
    </div>
  );
}
