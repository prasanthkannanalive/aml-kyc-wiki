"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import QuizDebrief from "@/components/QuizDebrief";
import { quizKey } from "@/lib/quiz-key";
import { recordQuizResults } from "@/lib/quiz-results";
import type { ModuleQuizQuestion } from "@/lib/module-quizzes";

export interface QuizQuestion extends ModuleQuizQuestion {}

export default function ModuleQuiz({
  moduleTitle,
  questions,
  trackId,
  nextHref,
  nextLabel = "Move on",
}: {
  moduleTitle: string;
  questions: QuizQuestion[];
  trackId?: string;
  nextHref?: string;
  nextLabel?: string;
}) {
  const [picked, setPicked] = useState<(number | null)[]>(
    () => questions.map(() => null)
  );
  const [submitted, setSubmitted] = useState(false);

  const submit = () => {
    if (!allAnswered || submitted) return;
    setSubmitted(true);
    if (trackId) {
      // Server scores the answers and records the module-check pass.
      fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: trackId, answers: picked }),
      }).catch(() => {});
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "quiz", id: trackId }),
      }).catch(() => {});
    }
    recordQuizResults(
      questions.map((item, i) => ({
        key: quizKey(item.q),
        ok: picked[i] === item.answer,
        section: item.section,
        course: trackId?.split("/")[0],
      }))
    );
  };

  const score = picked.filter((p, i) => p === questions[i].answer).length;
  const allAnswered = picked.every((p) => p !== null);

  return (
    <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-5">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-ink">
          Module check — {moduleTitle}
        </h4>
        <span className="rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-400">
          {questions.length} questions
        </span>
      </div>
      <p className="mt-1 text-xs text-muted">
        {questions.length}-question knowledge check — answer all, then submit.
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
        <QuizDebrief questions={questions as ModuleQuizQuestion[]} picked={picked} />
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
                score === questions.length
                  ? "text-emerald-400"
                  : score >= questions.length * 0.6
                    ? "text-amber-400"
                    : "text-red-400"
              }`}
            >
              Score: {score}/{questions.length}
              {score === questions.length
                ? " — module mastered"
                : score >= questions.length * 0.6
                  ? " — review the misses and retake"
                  : " — revisit the chapters before continuing"}
            </motion.span>
          </AnimatePresence>
        )}
        {submitted && score >= questions.length * 0.6 && nextHref && (
          <Link
            href={nextHref}
            className="ml-auto rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            {nextLabel} →
          </Link>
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
