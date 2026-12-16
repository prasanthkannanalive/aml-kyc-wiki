import type { Metadata } from "next";
import Link from "next/link";
import ScreeningLab from "@/components/ScreeningLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Screening Lab — Sanctions, Adverse Media, PEP & TM Patterns",
  description:
    "The four-part analyst workflow in one exercise: disposition sanctions list hits, rate adverse-media relevance, classify PEPs, and find hidden patterns in a dummy transaction ledger — with an analyst readiness score.",
};

export default async function ScreeningLabPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="screening-lab" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Analyst workflow lab
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Screening Lab</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        The four disciplines every AML analyst actually runs — sanctions list
        hits, adverse media, PEP screening and transaction-monitoring patterns —
        in one guided exercise with a dummy dataset. Work all four modules and
        get an analyst readiness score.
      </p>

      <div className="mt-8">
        <ScreeningLab preview={!pro} />
        {!pro && (
          <div className="mt-6">
            <ProGate
              tool="Screening Lab"
              blurb="The full four-part analyst workflow — sanctions hits, adverse media, PEP classification and hidden TM patterns — on a dummy dataset with instant feedback and a readiness score."
            >
              <></>
            </ProGate>
          </div>
        )}
      </div>

      <p className="mt-6 text-xs leading-5 text-faint">
        Deeper drills: the{" "}
        <Link href="/sanctions-lab" className="text-emerald-400 hover:underline">
          Sanctions Lab
        </Link>{" "}
        for fuzzy matching, the{" "}
        <Link href="/osint-lab" className="text-emerald-400 hover:underline">
          OSINT Lab
        </Link>{" "}
        for adverse-media triage, and the{" "}
        <Link href="/tm-console" className="text-emerald-400 hover:underline">
          TM Console
        </Link>{" "}
        for full alert investigations.
      </p>
    </div>
  );
}
