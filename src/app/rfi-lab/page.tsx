import type { Metadata } from "next";
import RfiLab from "@/components/RfiLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "RFI & Production-Order Lab — AML/KYC Wiki",
  description:
    "Draft information requests and law-enforcement responses that actually get answered — scored on coverage of the legal and operational elements that make a request sufficient.",
};

export default async function RfiLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="rfi-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Investigation · RFIs · subpoenas · FIU requests
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <RfiLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="RFI & Production-Order Lab"
              blurb="The investigation-writing skill nobody teaches — draft RFIs to correspondents, respond to grand-jury subpoenas, send EDD requests and answer FIU inquiries. Graded on element coverage: legal basis, specific asks, deadlines, SAR confidentiality and preservation."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Covers the investigation-workflow and law-enforcement modules of the{" "}
        <Link href="/courses/kyc-cdd-tm-analyst" className="text-emerald-400 hover:underline">
          KYC/CDD analyst course
        </Link>{" "}
        and{" "}
        <Link href="/courses/financial-crime-technology" className="text-emerald-400 hover:underline">
          Financial Crime Technology
        </Link>
        . For SAR narratives specifically, use the{" "}
        <Link href="/sar-writer" className="text-emerald-400 hover:underline">
          SAR Writer
        </Link>{" "}
        with AI grading.
      </p>
    </div>
  );
}
