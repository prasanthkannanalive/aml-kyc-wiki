import type { Metadata } from "next";
import ChargebackLab from "@/components/ChargebackLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Chargeback & Disputes Lab — AML/KYC Wiki",
  description:
    "Work the chargeback desk like a disputes analyst — Visa/Mastercard reason codes, representment deadlines and evidence judgment. Know when to fight, when to concede, and when the file needs more.",
};

export default async function ChargebackLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="chargeback-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Disputes · chargebacks · scheme rules & deadlines
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <ChargebackLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Chargeback & Disputes Lab"
              blurb="Chargebacks are won or lost on evidence and deadlines, not gut feel. Call each dispute: represent, accept, or gather more evidence first. Fight the winnable, concede the lost, and never miss a scheme deadline."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        Covers the disputes and card-scheme content in the{" "}
        <Link href="/courses/fraud-prevention" className="text-emerald-400 hover:underline">
          Fraud Prevention course
        </Link>{" "}
        and{" "}
        <Link href="/courses/us-payment-rails" className="text-emerald-400 hover:underline">
          US Payment Rails
        </Link>
        . Reason codes and timelines are simplified teaching examples.
      </p>
    </div>
  );
}
