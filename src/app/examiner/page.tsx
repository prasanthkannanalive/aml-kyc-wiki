import type { Metadata } from "next";
import ExaminerLab from "@/components/ExaminerLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Examiner Findings Lab — TM Program Review",
  description:
    "Bank-examiner and regulatory practice: given workpaper evidence about a transaction-monitoring program, identify the reportable findings — and reject the plausible-sounding decoys.",
};

export default async function ExaminerPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="examiner-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/filing"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Filing guides
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Exam workpapers · SAR/CTR/BSA findings · synthetic evidence
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <ExaminerLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Examiner Findings Lab"
              blurb="See the TM program the way an OCC/Fed/FinCEN examiner does — evidence on the table, candidate findings in front of you. The skill: report what the evidence supports, nothing more, nothing less."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Every finding must trace to evidence — the difference between an exam finding and a
        suspicion. Decoys here mirror real exam traps: true-but-irrelevant observations and
        unsupported inferences.{" "}
        <Link href="/doc-studio" className="text-emerald-400 hover:underline">
          Study the underlying rules →
        </Link>
      </p>
    </div>
  );
}
