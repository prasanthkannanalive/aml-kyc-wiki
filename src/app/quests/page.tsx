import type { Metadata } from "next";
import Link from "next/link";
import QuestsClient from "@/components/QuestsClient";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Quest Matrix — Earn XP Building the Commons",
  description:
    "Five growth quests for AML/KYC Wiki members: Product Hunt boost, social amplification, community seeding, backlink building and referral multipliers. Submit proof, earn XP, help the commons grow.",
};

export default function QuestsPage() {
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="quest-matrix" />
      <div className="mx-auto mb-4 flex max-w-5xl items-center justify-between gap-3">
        <Link
          href="/community"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Community
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          5 quests · 1,700 XP available
        </p>
      </div>
      <div className="mx-auto w-full max-w-5xl flex-1">
        <QuestsClient />
      </div>
    </div>
  );
}
