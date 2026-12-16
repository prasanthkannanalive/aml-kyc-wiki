import type { Metadata } from "next";
import FraudLab from "@/components/FraudLab";
import { ProWall } from "@/components/ProWall";
import { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Fraud Alert Lab — AML/KYC Wiki",
  description:
    "Disposition fraud alerts like a fraud-ops analyst — APP scams, account takeover, carding, money mules and insider fraud. Block, allow or step-up verify, with the reasoning that survives QA.",
};

export default async function FraudLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  const progress = user ? await getProgress(user.id) : {};
  // First case is free for everyone; the wall appears once the learner has
  // passed a module check (same trigger as every other Pro tool).
  const showWall =
    !pro &&
    Object.keys(progress).some((k) => k.startsWith("mquizpass:"));
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="fraud-lab" />
      <div className="mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Fraud ops · alert disposition · scam vs fraudster
        </p>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1">
        <FraudLab preview={!pro} />
        {showWall && (
          <div className="mt-6">
            <ProWall
              tool="Fraud Alert Lab"
              blurb="Fraud alerts aren't AML alerts — the question is whether the customer is being defrauded or is the fraud. Disposition each case: block, allow or step-up verify. Over-block and legitimate customers churn; under-block and scam losses land on your P&L."
            />
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-4xl text-[11px] leading-5 text-slate-600">
        {pro
          ? "Full queue unlocked — "
          : "First alert free — "}
        covers the fraud typologies in the{" "}
        <Link href="/courses/fraud-prevention" className="text-emerald-400 hover:underline">
          Fraud Prevention course
        </Link>{" "}
        and the payment-rail context in{" "}
        <Link href="/courses/us-payment-rails" className="text-emerald-400 hover:underline">
          US Payment Rails
        </Link>
        . All cases are fictionalised teaching examples.
      </p>
    </div>
  );
}
