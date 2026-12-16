import type { Metadata } from "next";
import LookbackLab from "@/components/LookbackLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Lookback Review Lab — Retrospective Alert Audit",
  description:
    "The Big 4 / regulatory consulting skill: re-review alerts a previous analyst already closed and opine whether each disposition was supportable — missed SARs, over-filing and documentation gaps.",
};

export default async function LookbackPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="lookback-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/tm-console"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← TM Console
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Retrospective review · SAR lookback scope · synthetic case files
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <LookbackLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Lookback Review Lab"
              blurb="Work a lookback sample the way a Big 4 engagement team does — closed alerts on your desk, prior dispositions under review. Identify missed SARs, unsupported filings and documentation gaps before the examiners do."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Lookback reviews are the core deliverable of BSA/AML consulting — banks hire firms to
        find the SARs that should have been filed and didn&apos;t.{" "}
        <Link href="/job-simulation" className="text-emerald-400 hover:underline">
          Practice the forward-looking side →
        </Link>
      </p>
    </div>
  );
}
