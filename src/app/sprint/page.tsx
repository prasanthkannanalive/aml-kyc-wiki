import type { Metadata } from "next";
import Link from "next/link";
import SprintRun from "@/components/SprintRun";
import { sprintWeekKey, sprintQuestions } from "@/lib/sprint";

export const metadata: Metadata = {
  title: "Weekly Triage Sprint — AML/KYC Wiki",
  description:
    "Ten alert, typology, and regulatory calls every ISO week under a shared leaderboard. Same questions for everyone — prove your disposition speed.",
};

export default function SprintPage() {
  const weekKey = sprintWeekKey();
  const questions = sprintQuestions(weekKey);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
        Weekly Triage Sprint
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
        Ten calls. Ten minutes. One board.
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
        Every ISO week everyone gets the same 10-question sprint — alert
        dispositions, typology spot-checks, and regulatory dates pulled from
        the daily challenge banks. Submit your score to the weekly leaderboard
        and share the result.
      </p>

      <div className="mt-6 flex flex-wrap gap-3 text-xs">
        <Link
          href="/challenge"
          className="rounded-lg border border-line px-3 py-1.5 text-muted transition-colors hover:border-emerald-400/50 hover:text-ink"
        >
          ← Daily 5-question challenge
        </Link>
        <Link
          href="/portfolio"
          className="rounded-lg border border-line px-3 py-1.5 text-muted transition-colors hover:border-emerald-400/50 hover:text-ink"
        >
          Your portfolio →
        </Link>
      </div>

      <div className="mt-6">
        <SprintRun weekKey={weekKey} questions={questions} />
      </div>

      <div className="mt-8 rounded-xl border border-line bg-surface/40 p-5 text-sm leading-6 text-muted">
        <p className="font-semibold text-ink">How scoring works</p>
        <p className="mt-1">
          Each question is a single best-answer call — no partial credit. The
          board ranks by correct answers; ties break by submission order. Your
          score posts under your display name (or account name when signed
          in) and stays on the board for the week.
        </p>
      </div>
    </div>
  );
}
