import type { Metadata } from "next";
import StructureLab from "@/components/StructureLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Corporate Structure & UBO Lab — AML/KYC Wiki",
  description:
    "Practice beneficial-ownership unwrapping: walk multi-layered ownership trees, apply UBO thresholds, compute indirect stakes, and spot nominees, trusts, circular structures and OFAC 50%-rule aggregation.",
};

export default async function StructureLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="structure-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          KYB · FATF R.10 · OFAC 50% rule · synthetic ownership trees
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <StructureLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Corporate Structure & UBO Lab"
              blurb="The KYB analyst's core drill — unwrap layered ownership trees, find the natural persons behind entities, trusts and nominees, compute indirect stakes, and apply the sanctions 50% aggregation rule. Every missed UBO is a regulatory finding."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Covers the KYB chapters in the{" "}
        <Link href="/courses/kyc-cdd-tm-analyst" className="text-emerald-400 hover:underline">
          KYC/CDD analyst course
        </Link>{" "}
        and the ownership module of the{" "}
        <Link href="/courses/sanctions-screening" className="text-emerald-400 hover:underline">
          sanctions screening course
        </Link>
        . Prefer the raw mechanics? The{" "}
        <Link href="/tools" className="text-emerald-400 hover:underline">
          UBO threshold calculator
        </Link>{" "}
        runs the same math on your own structures.
      </p>
    </div>
  );
}
