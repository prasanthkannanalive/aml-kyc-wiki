import type { Metadata } from "next";
import ProgramAudit from "@/components/ProgramAudit";
import ViewTracker from "@/components/ViewTracker";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Free AML Program Health Check — 15-Question Audit | AML/KYC Wiki",
  description:
    "Free AML program self-assessment: 15 questions across governance, risk, CDD/EDD, transaction monitoring, sanctions, SAR, training and recordkeeping — instant maturity score and gap remediation plan.",
};

export default function AuditPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <ViewTracker type="course" id="aml-program-audit" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Free assessment
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        AML Program Health Check
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Fifteen questions across the eight control areas an examiner tests.
        Answer honestly — you get a maturity score, a per-domain breakdown, and
        a remediation plan pointing at the exact chapters and labs that close
        each gap. Free, no account needed.
      </p>
      <p className="mt-3 text-sm text-muted">
        Built for MLROs, compliance managers and teams preparing for audit —
        and for analysts who want to know what &quot;good&quot; looks like before
        they sit for a role. For the team version with dashboards, see{" "}
        <Link href="/teams" className="text-emerald-400 hover:underline">Team plans</Link>.
      </p>
      <div className="mt-10">
        <ProgramAudit />
      </div>
      <p className="mt-8 text-center text-xs text-faint">
        Educational self-assessment — not a regulatory audit or legal advice.
        Regulatory requirements vary by jurisdiction; consult the text of the law.
      </p>
    </div>
  );
}
