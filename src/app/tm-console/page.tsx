import type { Metadata } from "next";
import TmConsole from "@/components/TmConsole";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "US TM Console — Transaction Monitoring IDE",
  description:
    "Work a multi-regime transaction-monitoring queue like a real analyst — US FinCEN BSA, UK POCA/NCA and EU goAML alerts with guided investigation playbooks, queryable ledgers, AI-graded notes and SAR drafting under the SAR clock.",
};

export default async function TmConsolePage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="tm-console" />
      {/* slim top bar */}
      <div className="mx-auto mb-3 flex max-w-[1700px] items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs">
          <Link
            href="/labs"
            className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            ← Labs
          </Link>
          <span className="hidden font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400 sm:inline">
            Transaction Monitoring IDE
          </span>
        </div>
        <p className="hidden font-mono text-[10px] text-slate-600 md:block">
          Multi-regime TM IDE — US FinCEN BSA, UK POCA/NCA and EU goAML queues in one console.
        </p>
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-[1700px] flex-1 flex-col">
        <TmConsole preview={!pro} />
        {!pro && (
          <div className="mt-4">
            <ProGate
              tool="US TM Console"
              blurb="Work a realistic FinCEN BSA-regime alert queue — guided investigation playbooks, queryable ledgers and KYC profiles — then disposition structuring, velocity, sanctions, PEP and TBML alerts under the SAR clock."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>

      <p className="mx-auto mt-3 max-w-[1700px] text-[11px] leading-5 text-slate-600">
        Two alerts are built from a real sample transaction sheet — income-mismatch smurfing
        and cash-intensive layering — so you practise the SAR-vs-CTR decision on actual
        statement data.{" "}
        <a
          href="/downloads/sample-transaction-sheet.xlsx"
          download
          className="text-emerald-400 hover:underline"
        >
          Download the sample sheet (.xlsx) →
        </a>{" "}
        Deepen the theory in the{" "}
        <Link href="/courses/kyc-cdd-tm-analyst" className="text-emerald-400 hover:underline">
          KYC/CDD &amp; TM course
        </Link>{" "}
        or tune detection rules in the{" "}
        <Link href="/labs" className="text-emerald-400 hover:underline">
          Data Lab
        </Link>
        . Ready for the senior layer?{" "}
        <Link href="/tm-console/cases" className="text-emerald-400 hover:underline">
          Correlation Lab — link alerts into case files →
        </Link>
      </p>
    </div>
  );
}
