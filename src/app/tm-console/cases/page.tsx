import type { Metadata } from "next";
import CorrelationLab from "@/components/CorrelationLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Correlation Lab — Multi-Alert Case Files",
  description:
    "Senior-analyst exercise: which alerts in the queue are the same underlying scheme? Link structuring, layering and front-company alerts across customers — scored on exact case linkage.",
};

export default async function CorrelationPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="tm-correlation" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/tm-console"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← TM Console
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Multi-alert correlation · FinCEN BSA regime · synthetic data
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <CorrelationLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Correlation Lab"
              blurb="Case-file mode for the alert queue — decide which alerts are the same underlying scheme across customers, corridors and typologies. The senior-analyst skill the queue view can't test."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Correlation is where alert queues become cases — the same funnel scheme fires on
        different customers, and the disposition changes when you see the whole picture.{" "}
        <Link href="/tm-console" className="text-emerald-400 hover:underline">
          Back to the queue →
        </Link>
      </p>
    </div>
  );
}
