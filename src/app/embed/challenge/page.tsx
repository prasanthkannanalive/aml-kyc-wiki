import type { Metadata } from "next";
import { challengeDay } from "@/lib/challenge";
import DailyChallenge from "@/components/DailyChallenge";
import HideChrome from "@/components/HideChrome";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daily AML Challenge — embed",
  robots: { index: false, follow: false },
};

export default function EmbedChallengePage() {
  const { day, questions } = challengeDay();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <HideChrome />
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
        Daily challenge
      </p>
      <h1 className="mt-1 text-xl font-bold text-ink">
        Five calls. One board.
      </h1>
      <p className="mt-1 text-xs leading-5 text-muted">
        Same five AML scenarios for everyone today — answer and submit your
        score. Free, no signup needed.
      </p>
      <div className="mt-4 rounded-2xl border border-line bg-surface/40 p-5">
        <DailyChallenge day={day} questions={questions} />
      </div>
      <p className="mt-3 text-center text-[11px] text-faint">
        <a
          href="/challenge"
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 hover:underline"
        >
          Open full challenge + leaderboard →
        </a>
      </p>
    </div>
  );
}
