import type { Metadata } from "next";
import PracticeTabs from "@/components/PracticeTabs";
import ViewTracker from "@/components/ViewTracker";
import { LIFECYCLE_SESSIONS } from "@/lib/sessions";
import { stageById } from "@/lib/lifecycle";
import { getSessionUser } from "@/lib/auth";
import { isProPlan } from "@/components/ProGate";

export const metadata: Metadata = {
  title: "Practice Sessions — Animated AML Transaction Lifecycle",
  description:
    "Watch a transaction move through the AML lifecycle step by step — onboarding, screening, monitoring, investigation, filing — then test yourself in exam mode.",
  alternates: { canonical: "/practice" },
};

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ s?: string; tab?: string }>;
}) {
  const { s, tab } = await searchParams;
  const initial = LIFECYCLE_SESSIONS.some((x) => x.slug === s) ? s : undefined;
  const initialTab = tab === "shift" || tab === "practice" ? tab : undefined;
  const user = await getSessionUser();
  const isPro = isProPlan(user?.plan);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="practice-sessions" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Practice sessions
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Watch the transaction lifecycle, step by step
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        Pick a session, press play, and follow the transaction as it moves through
        customer systems, screening, monitoring, investigation and filing — every
        event inspectable, every step explained. Then switch to{" "}
        <strong className="text-ink">Practice exam</strong> and reconstruct the
        judgement calls yourself.
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {Array.from(new Set(LIFECYCLE_SESSIONS.map((x) => x.stage))).map((id) => {
          const st = stageById(id);
          return (
            <span
              key={id}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${st.chip}`}
            >
              {st.label}
            </span>
          );
        })}
        <span className="rounded-full border border-line bg-surface/50 px-2.5 py-1 font-mono text-[10px] text-faint">
          {LIFECYCLE_SESSIONS.length} sessions · animated · inspectable
        </span>
      </div>

      <div className="mt-8">
        <PracticeTabs initialSlug={initial} initialTab={initialTab} isPro={isPro} />
      </div>
    </div>
  );
}
