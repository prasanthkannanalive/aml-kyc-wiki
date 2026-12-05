"use client";

import { useState } from "react";
import Link from "next/link";
import EmailCapture from "@/components/EmailCapture";

// One real disposition call — same style as the daily challenge, embedded
// on the homepage as a try-before-signup hook.
const SCENARIO = {
  q: "Alert queue — customer makes 14 cash deposits of $9,600 across 3 days at different branches",
  options: ["False positive", "Escalate to L2", "File SAR", "Request ID refresh"],
  answer: "File SAR",
  why: "Classic structuring — sub-threshold deposits clustered in time and geography. The pattern itself is the evidence.",
};

export default function HomeTriage() {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const correct = answered && SCENARIO.options[picked] === SCENARIO.answer;

  return (
    <div className="rounded-2xl border border-line bg-surface/50 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          Try it — 30-second alert triage
        </p>
        <Link href="/challenge" className="text-[11px] font-medium text-muted hover:text-ink">
          Daily challenge →
        </Link>
      </div>

      <p className="mt-3 text-sm font-semibold leading-6 text-ink">{SCENARIO.q}</p>
      <p className="mt-1 text-[11px] text-faint">What does the analyst disposition?</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {SCENARIO.options.map((o, i) => {
          const isAnswer = o === SCENARIO.answer;
          const isPicked = picked === i;
          return (
            <button
              key={o}
              disabled={answered}
              onClick={() => setPicked(i)}
              className={`rounded-lg border px-3.5 py-2.5 text-left text-[12.5px] font-medium transition-colors ${
                !answered
                  ? "border-line text-body hover:border-emerald-400/50 hover:text-ink"
                  : isAnswer
                    ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                    : isPicked
                      ? "border-red-400/60 bg-red-400/10 text-red-300"
                      : "border-line/50 text-faint"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-4 space-y-3">
          <p
            className={`rounded-lg border px-3.5 py-2.5 text-sm font-semibold ${
              correct
                ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                : "border-amber-400/40 bg-amber-400/10 text-amber-300"
            }`}
          >
            {correct ? "Correct — sharp eye." : `The call was "${SCENARIO.answer}".`}{" "}
            <span className="font-normal opacity-90">{SCENARIO.why}</span>
          </p>
          <div className="rounded-xl border border-line/70 bg-surface/60 p-4">
            <p className="text-[12px] font-semibold text-ink">
              Get this kind of case every morning — free
            </p>
            <p className="mt-0.5 text-[11px] text-muted">
              One real alert disposition in your inbox daily, plus the 5-question
              challenge and weekly sprint leaderboard.
            </p>
            <div className="mt-2.5">
              <EmailCapture source="home-triage" compact />
            </div>
          </div>
          <p className="text-[11px] text-faint">
            Or jump straight in:{" "}
            <Link href="/challenge" className="font-medium text-emerald-400 hover:underline">daily challenge</Link>
            {" · "}
            <Link href="/sprint" className="font-medium text-emerald-400 hover:underline">weekly sprint</Link>
            {" · "}
            <Link href="/sandbox" className="font-medium text-emerald-400 hover:underline">free sandbox scenario</Link>
          </p>
        </div>
      )}
    </div>
  );
}
