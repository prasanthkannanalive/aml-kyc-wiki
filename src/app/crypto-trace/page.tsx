import type { Metadata } from "next";
import CryptoTraceLab from "@/components/CryptoTraceLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Crypto Trace Lab — Blockchain Investigation & AML Training",
  description:
    "Investigate stolen-crypto cases across Bitcoin, Ethereum, USDT, Litecoin and Bitcoin Cash — UTXO splits, TXID anchoring, clustering heuristics, mixers, chain-hopping and exchange choke points.",
};

export default async function CryptoTracePage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      <ViewTracker type="search" id="crypto-trace" />
      <div className="mx-auto mb-3 flex max-w-6xl items-center justify-between gap-3">
        <Link
          href="/labs"
          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          ← Labs
        </Link>
        <p className="hidden font-mono text-[10px] text-slate-600 sm:block">
          Blockchain investigation · pseudonymous ≠ anonymous
        </p>
      </div>
      <div className="mx-auto w-full max-w-6xl flex-1">
        <CryptoTraceLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Crypto Trace Lab"
              blurb="Stolen crypto is traceable — until it isn't. Work theft cases across five chains: anchor on the TXID, follow every output including change, cluster the thief's addresses, and decide where the trail breaks. Mixers, chain-hops, peel chains, P2P desks and exchange KYC choke points included."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-6xl text-[11px] leading-5 text-slate-600">
        Extends the crypto typologies in{" "}
        <Link href="/courses/virtual-asset-compliance" className="text-emerald-400 hover:underline">
          Crypto Risk &amp; VASPs
        </Link>{" "}
        and the{" "}
        <Link href="/typologies" className="text-emerald-400 hover:underline">
          typologies library
        </Link>
        .
      </p>
    </div>
  );
}
