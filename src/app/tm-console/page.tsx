import type { Metadata } from "next";
import Link from "next/link";
import TmConsole from "@/components/TmConsole";
import ProGate from "@/components/ProGate";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "US TM Console — Transaction Monitoring Simulator",
  description:
    "Work a FinCEN BSA-regime alert queue like a real US bank analyst — review transaction ledgers, KYC profiles and disposition structuring, velocity, sanctions and TBML alerts under the 30-day SAR clock.",
};

export default function TmConsolePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="tm-console" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Transaction monitoring
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">US TM Console</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        A realistic alert queue in the FinCEN BSA regime — the same workflow a
        US bank TM analyst runs in Actimize or NICE. Each alert walks you
        through a 5-stage investigation playbook — triage the rule, read the
        ledger, interrogate the profile, run the counterparty check, then
        disposition under the 30-day SAR clock. Two alerts are built from a
        real sample transaction sheet — income-mismatch smurfing and
        cash-intensive layering — so you practise the SAR-vs-CTR decision on
        actual statement data. Work all seven and score your shift.
      </p>
      <div className="mt-8">
        <ProGate
          tool="US TM Console"
          blurb="Work a realistic FinCEN BSA-regime alert queue — structuring, velocity, sanctions fuzzy-match, PEP and trade-based alerts — reviewing ledgers and KYC profiles before dispositioning under the SAR clock."
        >
          <TmConsole />
        </ProGate>
      </div>
      <p className="mt-6 text-xs leading-5 text-faint">
        Scenarios are synthetic but model real US typologies: structuring
        below the $10,000 CTR threshold, layering through offshore corridors,
        OFAC SDN fuzzy matches, PEP activity reviews and FATF trade-based
        money laundering. Deepen the theory in the{" "}
        <Link href="/courses/kyc-cdd-tm-analyst" className="text-emerald-400 hover:underline">
          KYC/CDD &amp; Transaction Monitoring course
        </Link>{" "}
        or tune detection rules in the{" "}
        <Link href="/labs" className="text-emerald-400 hover:underline">
          Data Lab
        </Link>
        .
      </p>
    </div>
  );
}
