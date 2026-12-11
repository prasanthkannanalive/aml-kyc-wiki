import type { Metadata } from "next";
import Link from "next/link";
import RailSpotter from "@/components/RailSpotter";

export const metadata: Metadata = {
  title: "Payment Rail Spotter — US Rails TM Drill",
  description:
    "Disposition real-world-style alerts across ACH, RTP, FedNow, card push and wire rails — tag the typologies (velocity/mule, structuring, push-payment fraud, return abuse, layering) and pick close/escalate/SAR. Rail-aware transaction monitoring practice.",
};

export default function RailLabPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Rail lab
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Payment Rail Spotter
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Every alert sits on a rail — ACH, RTP, FedNow, card push or wire — and
        the rail determines the timing, finality, data and fraud mechanics.
        Each dossier below is a real-pattern alert; tag the typologies that
        apply and pick the disposition. Closing a mule loop or filing on a
        payroll run are both failures — the score weights both equally.
      </p>

      <div className="mt-8">
        <RailSpotter />
      </div>

      <div className="mt-10 rounded-2xl border border-line bg-surface/60 p-6">
        <h2 className="text-lg font-bold text-ink">Go deeper</h2>
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <Link href="/courses/us-payment-rails" className="rounded-lg border border-line px-4 py-3 text-muted transition-colors hover:border-emerald-400/40 hover:text-ink">
            <span className="font-medium text-emerald-400">US Payment Rails course</span>
            <span className="mt-0.5 block text-[13px]">— ACH/NACHA mechanics, RTP & FedNow, sponsor-bank model</span>
          </Link>
          <Link href="/labs" className="rounded-lg border border-line px-4 py-3 text-muted transition-colors hover:border-emerald-400/40 hover:text-ink">
            <span className="font-medium text-emerald-400">Transaction Data Lab</span>
            <span className="mt-0.5 block text-[13px]">— tune detection rules on the synthetic ledger</span>
          </Link>
          <Link href="/tm-console" className="rounded-lg border border-line px-4 py-3 text-muted transition-colors hover:border-emerald-400/40 hover:text-ink">
            <span className="font-medium text-emerald-400">US TM Console</span>
            <span className="mt-0.5 block text-[13px]">— disposition real FinCEN-regime alerts</span>
          </Link>
          <Link href="/typologies" className="rounded-lg border border-line px-4 py-3 text-muted transition-colors hover:border-emerald-400/40 hover:text-ink">
            <span className="font-medium text-emerald-400">Typologies reference</span>
            <span className="mt-0.5 block text-[13px]">— structuring, layering, mule accounts, APP fraud</span>
          </Link>
        </div>
      </div>

      <p className="mt-6 text-xs leading-5 text-faint">
        Case patterns distilled from public FinCEN advisories, NACHA rules and
        RTP/FedNow operating documentation. Educational drill — real
        dispositions depend on your institution&apos;s risk appetite and
        procedures.
      </p>
    </div>
  );
}
