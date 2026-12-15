import type { Metadata } from "next";
import DataLab from "@/components/DataLab";
import StructuringSpotter from "@/components/StructuringSpotter";
import SmurfHunter from "@/components/SmurfHunter";
import SarSprint from "@/components/SarSprint";
import ProGate from "@/components/ProGate";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML/KYC Labs — Transaction Monitoring & Alert Practice",
  description:
    "Hands-on AML labs: tune detection rules on a synthetic ledger, disposition TM alerts, unwrap UBO structures, write SARs and drill payment-rail typologies — all in your browser.",
};

export default function LabsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="labs" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Data lab
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Transaction Data Lab</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        A synthetic ledger with planted typologies — structuring bursts,
        velocity spikes, round-amount layering and new counterparties. Tune the
        detection rules on the left, run the monitor, and see exactly which
        transactions fire and why. This is the alert-tuning loop analysts run
        against real TMS data.
      </p>
      <a
        href="/tm-console?alert=TM-7004"
        className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-emerald-400/40 bg-gradient-to-r from-emerald-400/10 via-transparent to-transparent p-5 transition-colors hover:border-emerald-400/60"
      >
        <div>
          <p className="text-sm font-bold text-ink">
            🧭 Flagship investigation — the money-mule funnel
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            Work alert TM-7004 end to end: context tabs, investigation
            playbook, disposition and an AI-graded SAR narrative — the full
            analyst workflow in one case.
          </p>
        </div>
        <span className="shrink-0 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-emerald-950">
          Open the case →
        </span>
      </a>
      <p className="mt-3 text-xs text-faint">
        Practising offline?{" "}
        <a
          href="/downloads/sample-transaction-sheet.xlsx"
          download
          className="text-emerald-400 hover:underline"
        >
          Download the sample transaction sheet (.xlsx)
        </a>{" "}
        — the statement data behind two of the TM Console alerts.
      </p>
      <div className="mt-8">
        <ProGate
          tool="Transaction Data Lab"
          blurb="Tune detection rules against a synthetic ledger with planted typologies — structuring bursts, velocity spikes, layering — and watch exactly which transactions fire. The alert-tuning loop analysts run on real TMS data."
        >
          <DataLab />
        </ProGate>
      </div>

      {/* Free interactive widgets — no sign-in needed */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <SmurfHunter />
        <StructuringSpotter />
        <SarSprint />
      </div>

      <p className="mt-6 text-xs leading-5 text-faint">
        All data is generated client-side — nothing leaves your browser. Rule
        logic mirrors real TM concepts: sliding-window aggregation, threshold
        checks and first-seen counterparty detection. Ready to work the other
        side of the desk? Try the{" "}
        <a href="/tm-console" className="text-emerald-400 hover:underline">
          US TM Console
        </a>{" "}
        — disposition real FinCEN-regime alerts under the SAR clock.{" "}
        Once you can work the queue, try the{" "}
        <a href="/tm-console/cases" className="text-emerald-400 hover:underline">
          Correlation Lab
        </a>{" "}
        — decide which alerts are the same underlying scheme. Retrospective side of the
        desk? The{" "}
        <a href="/lookback" className="text-emerald-400 hover:underline">
          Lookback Review Lab
        </a>{" "}
        re-works closed alerts the way a Big 4 engagement does, and the{" "}
        <a href="/examiner" className="text-emerald-400 hover:underline">
          Examiner Findings Lab
        </a>{" "}
        trains you to spot reportable findings in TM-program evidence. On the
        onboarding side, the{" "}
        <a href="/structure-lab" className="text-emerald-400 hover:underline">
          UBO Lab
        </a>{" "}
        drills ownership-tree unwrapping and the{" "}
        <a href="/risk-lab" className="text-emerald-400 hover:underline">
          Risk Rating Lab
        </a>{" "}
        calibrates CDD/EDD banding on real-world customer profiles. Beyond the
        queue: the{" "}
        <a href="/osint-lab" className="text-emerald-400 hover:underline">
          OSINT Lab
        </a>{" "}
        triages adverse-media hits, the{" "}
        <a href="/crypto-trace" className="text-emerald-400 hover:underline">
          Crypto Trace Lab
        </a>{" "}
        follows stolen funds across 100 blockchain scenarios and five chains, the{" "}
        <a href="/sanctions-lab" className="text-emerald-400 hover:underline">
          Sanctions Lab
        </a>{" "}
        dispositions fuzzy list hits — true match vs namesake vs
        needs-verification — the{" "}
        <a href="/fraud-lab" className="text-emerald-400 hover:underline">
          Fraud Lab
        </a>{" "}
        dispositions fraud-ops alerts — APP scams, account takeover, carding
        and mules — where the question flips from "dirty money" to "is the
        customer the fraud or the victim," the{" "}
        <a href="/chargeback-lab" className="text-emerald-400 hover:underline">
          Chargeback Lab
        </a>{" "}
        works the disputes desk — scheme reason codes, representment
        deadlines and the evidence judgment that wins or concedes a
        chargeback, the{" "}
        <a href="/rfi-lab" className="text-emerald-400 hover:underline">
          RFI Lab
        </a>{" "}
        drills investigation writing, the{" "}
        <a href="/pipeline-lab" className="text-emerald-400 hover:underline">
          Pipeline Lab
        </a>{" "}
        reviews fincrime code, the{" "}
        <a href="/rail-lab" className="text-emerald-400 hover:underline">
          Rail Spotter
        </a>{" "}
        drills rail-aware alert disposition across ACH/RTP/FedNow/cards, the{" "}
        <a href="/case-files" className="text-emerald-400 hover:underline">
          Case Files
        </a>{" "}
        replays real enforcement scandals — Danske, Westpac, Wirecard, 1MDB — as
        interactive decisions, the{" "}
        <a href="/goaml-lab" className="text-emerald-400 hover:underline">
          goAML Lab
        </a>{" "}
        has you file a mock STR in the goAML format used by FIU-IND and goAML
        UAE — scored against an analyst&apos;s rubric — the{" "}
        <a href="/screening-lab" className="text-emerald-400 hover:underline">
          Screening Lab
        </a>{" "}
        runs the four-part workflow — sanctions hits, adverse media, PEPs and
        hidden ledger patterns — and the{" "}
        <a href="/capstone" className="text-emerald-400 hover:underline">
          Capstone Case File
        </a>{" "}
        runs one investigation end-to-end.
      </p>
    </div>
  );
}
