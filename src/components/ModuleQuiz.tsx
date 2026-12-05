"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import QuizDebrief from "@/components/QuizDebrief";
import { quizKey } from "@/lib/quiz-key";
import { recordQuizResults, stashGuestQuizSub } from "@/lib/quiz-results";
import type { ModuleQuizQuestion } from "@/lib/module-quizzes";

export interface QuizQuestion extends ModuleQuizQuestion {}

const GAUNTLET_ROUNDS = 3;

export default function ModuleQuiz({
  moduleTitle,
  questions,
  trackId,
  nextHref,
  nextLabel = "Move on",
  gauntlet = false,
}: {
  moduleTitle: string;
  questions: QuizQuestion[];
  trackId?: string;
  nextHref?: string;
  nextLabel?: string;
  /** 3-round mode: every round must be a perfect score to advance; clearing
   *  all three records the module-check pass server-side. */
  gauntlet?: boolean;
}) {
  const [picked, setPicked] = useState<(number | null)[]>(() =>
    questions.map(() => null)
  );
  const [submitted, setSubmitted] = useState(false);
  const [round, setRound] = useState(1);
  const [cleared, setCleared] = useState(false);
  const roundAnswers = useRef<number[][]>([]);

  const score = picked.filter((p, i) => p === questions[i].answer).length;
  const allAnswered = picked.every((p) => p !== null);
  const perfect = score === questions.length;

  const postResults = (answers: (number | null)[]) => {
    recordQuizResults(
      questions.map((item, i) => ({
        key: quizKey(item.q),
        ok: answers[i] === item.answer,
        section: item.section,
        course: trackId?.split("/")[0],
      }))
    );
  };

  const submit = () => {
    if (!allAnswered || submitted) return;
    setSubmitted(true);
    postResults(picked);

    if (!gauntlet) {
      if (trackId) {
        // Server scores the answers and records the module-check pass.
        fetch("/api/quiz/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: trackId, answers: picked }),
        }).catch(() => {});
        stashGuestQuizSub({ key: trackId, answers: picked });
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "quiz", id: trackId }),
        }).catch(() => {});
      }
      return;
    }

    // Gauntlet: a round only counts on a perfect score.
    if (!perfect) return;
    const rounds = [...roundAnswers.current, picked.map((p) => p ?? -1)];
    roundAnswers.current = rounds;
    if (rounds.length >= GAUNTLET_ROUNDS) {
      setCleared(true);
      if (trackId) {
        fetch("/api/quiz/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: trackId, rounds }),
        }).catch(() => {});
        stashGuestQuizSub({ key: trackId, rounds });
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "quiz", id: trackId }),
        }).catch(() => {});
      }
      return;
    }
    // Perfect round — advance to the next round.
    setRound((r) => r + 1);
    setPicked(questions.map(() => null));
    setSubmitted(false);
  };

  const retake = () => {
    setPicked(questions.map(() => null));
    setSubmitted(false);
  };

  const restart = () => {
    roundAnswers.current = [];
    setRound(1);
    setCleared(false);
    retake();
  };

  return (
    <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-5">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-ink">
          Module check — {moduleTitle}
        </h4>
        <div className="flex items-center gap-2">
          {gauntlet && !cleared && (
            <span className="rounded-full bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
              Round {Math.min(round, GAUNTLET_ROUNDS)}/{GAUNTLET_ROUNDS} · perfect to advance
            </span>
          )}
          {gauntlet && cleared && (
            <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
              Cleared
            </span>
          )}
          {!gauntlet && (
            <span className="rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-400">
              {questions.length} questions
            </span>
          )}
        </div>
      </div>
      <p className="mt-1 text-xs text-muted">
        {gauntlet
          ? `Answer all ${questions.length} questions perfectly — ${GAUNTLET_ROUNDS} perfect rounds clear the module and unlock the next one.`
          : `${questions.length}-question knowledge check — answer all, then submit.`}
      </p>

      {/* Round progress dots */}
      {gauntlet && !cleared && (
        <div className="mt-3 flex gap-1.5">
          {Array.from({ length: GAUNTLET_ROUNDS }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i < roundAnswers.current.length
                  ? "bg-emerald-400"
                  : i === round - 1
                    ? "bg-amber-400/70"
                    : "bg-line"
              }`}
            />
          ))}
        </div>
      )}

      {!cleared && (
      <div className="mt-4 space-y-4">
        {questions.map((item, qi) => (
          <div key={qi}>
            <p className="text-sm font-medium text-ink">
              <span className="mr-2 font-mono text-xs text-emerald-400">
                {qi + 1}.
              </span>
              {item.q}
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {item.options.map((opt, oi) => {
                const isPicked = picked[qi] === oi;
                const showResult = submitted;
                const isCorrect = item.answer === oi;
                return (
                  <button
                    key={oi}
                    disabled={submitted}
                    onClick={() =>
                      setPicked((prev) => {
                        const n = [...prev];
                        n[qi] = oi;
                        return n;
                      })
                    }
                    className={`rounded-lg border px-3 py-2 text-left text-xs leading-5 transition-colors ${
                      showResult && isCorrect
                        ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                        : showResult && isPicked && !isCorrect
                          ? "border-red-400/50 bg-red-400/10 text-red-300"
                          : isPicked
                            ? "border-emerald-400/50 bg-emerald-400/10 text-ink"
                            : "border-line bg-surface/60 text-muted hover:border-emerald-400/40 hover:text-ink"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {submitted && item.explain && (
              <div className="mt-2 space-y-1 rounded-lg border border-line/60 bg-surface/40 p-3">
                {item.options.map((opt, oi) => {
                  const isCorrect = item.answer === oi;
                  const note = item.explain![oi];
                  if (!note) return null;
                  return (
                    <p
                      key={oi}
                      className={`text-[11px] leading-5 ${
                        isCorrect ? "text-emerald-300" : "text-muted"
                      }`}
                    >
                      <span className="font-mono font-semibold">
                        {String.fromCharCode(65 + oi)}
                        {isCorrect ? " ✓" : ""}:
                      </span>{" "}
                      {note}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
      )}

      {submitted && !cleared && (
        <QuizDebrief questions={questions as ModuleQuizQuestion[]} picked={picked} />
      )}

      <div className="mt-5 flex items-center gap-4">
        {cleared ? (
          <>
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm font-semibold text-emerald-400"
            >
              Module cleared — {GAUNTLET_ROUNDS} perfect rounds. Next module
              unlocked.
            </motion.span>
            {nextHref && (
              <Link
                href={nextHref}
                className="ml-auto rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
              >
                {nextLabel} →
              </Link>
            )}
            <button
              onClick={restart}
              className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              Retake gauntlet
            </button>
          </>
        ) : !submitted ? (
          <button
            onClick={submit}
            disabled={!allAnswered}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Submit round {Math.min(round, GAUNTLET_ROUNDS)}
          </button>
        ) : (
          <>
            <AnimatePresence>
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-sm font-semibold ${
                  gauntlet && !perfect
                    ? "text-red-400"
                    : perfect
                      ? "text-emerald-400"
                      : score >= questions.length * 0.6
                        ? "text-amber-400"
                        : "text-red-400"
                }`}
              >
                {gauntlet ? (
                  perfect
                    ? `Round ${round} perfect — advancing…`
                    : `Score: ${score}/${questions.length} — perfect score required, review and retry`
                ) : (
                  <>
                    Score: {score}/{questions.length}
                    {score === questions.length
                      ? " — module mastered"
                      : score >= questions.length * 0.6
                        ? " — review the misses and retake"
                        : " — revisit the chapters before continuing"}
                  </>
                )}
              </motion.span>
            </AnimatePresence>
            <button
              onClick={retake}
              className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              {gauntlet ? "Retry this round" : "Retake"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
