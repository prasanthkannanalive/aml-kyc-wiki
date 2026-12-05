"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import QuizDebrief from "@/components/QuizDebrief";
import { quizKey } from "@/lib/quiz-key";
import { recordQuizResults, stashGuestQuizSub } from "@/lib/quiz-results";
import {
  CHAPTER_QUIZ_PASS_RATIO,
  chapterQuizKey,
} from "@/lib/chapter-quizzes";
import type { ModuleQuizQuestion } from "@/lib/module-quizzes";

export default function ChapterQuiz({
  slug,
  num,
  title,
  questions,
  alreadyPassed = false,
  lockedNext = false,
}: {
  slug: string;
  num: string;
  title: string;
  questions: ModuleQuizQuestion[];
  alreadyPassed?: boolean;
  lockedNext?: boolean;
}) {
  const [picked, setPicked] = useState<(number | null)[]>(() =>
    questions.map(() => null)
  );
  const [submitted, setSubmitted] = useState(alreadyPassed);

  const score = picked.filter((p, i) => p === questions[i].answer).length;
  const allAnswered = picked.every((p) => p !== null);
  const needed = Math.ceil(questions.length * CHAPTER_QUIZ_PASS_RATIO);
  const passed = score >= needed;

  const submit = () => {
    if (!allAnswered || submitted) return;
    setSubmitted(true);
    // Server scores the answers and records the pass — the client can't forge it.
    fetch("/api/quiz/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: chapterQuizKey(slug, num),
        answers: picked,
      }),
    }).catch(() => {});
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "quiz", id: `${slug}/${num}` }),
    }).catch(() => {});
    recordQuizResults(
      questions.map((item, i) => ({
        key: quizKey(item.q),
        ok: picked[i] === item.answer,
        section: item.section,
        course: slug,
      }))
    );
    // Guests: stash answers locally — /api/auth/sync replays & verifies them
    // at signup so the pass survives account creation.
    stashGuestQuizSub({
      key: chapterQuizKey(slug, num),
      answers: picked,
    });
  };

  return (
    <div className="mt-10 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-5">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-ink">
          Chapter check — {title}
        </h4>
        <span className="rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-400">
          {questions.length} questions
        </span>
      </div>
      <p className="mt-1 text-xs text-muted">
        Score {needed}/{questions.length} or more to clear this chapter
        {lockedNext ? " and unlock the next one" : ""}.
      </p>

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

      {submitted && (
        <QuizDebrief questions={questions} picked={picked} />
      )}

      <div className="mt-5 flex items-center gap-4">
        {!submitted ? (
          <button
            onClick={submit}
            disabled={!allAnswered}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Submit check
          </button>
        ) : (
          <AnimatePresence>
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-sm font-semibold ${
                passed
                  ? "text-emerald-400"
                  : "text-amber-400"
              }`}
            >
              Score: {score}/{questions.length}
              {passed
                ? lockedNext
                  ? " — passed, next chapter unlocked"
                  : " — chapter cleared"
                : ` — need ${needed} to pass, review and retake`}
            </motion.span>
          </AnimatePresence>
        )}
        {submitted && (
          <button
            onClick={() => {
              setPicked(questions.map(() => null));
              setSubmitted(false);
            }}
            className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
          >
            Retake
          </button>
        )}
      </div>
    </div>
  );
}
