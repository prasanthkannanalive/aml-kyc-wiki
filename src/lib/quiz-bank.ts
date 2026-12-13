import {
  CHAPTER_QUIZZES,
  CHAPTER_QUIZ_PASS_RATIO,
} from "@/lib/chapter-quizzes";
import { MODULE_QUIZZES } from "@/lib/module-quizzes";
import { SQL_FINAL, SQL_SECTIONS } from "@/lib/sql-track";
import { QUICK_START_QUIZ, QUICK_START_QUIZ_KEY } from "@/lib/quick-start";
import type { ModuleQuizQuestion } from "@/lib/module-quizzes";

// Quiz keys: "<slug>/<chapter-num>" for chapter checks, "<slug>/m<num>" for
// module checks, "sql-track/<id>" for the SQL course-path section checks.
export function resolveQuiz(
  key: string
): { questions: ModuleQuizQuestion[]; passKey: string; passRatio?: number } | null {
  const st = key.match(/^sql-track\/(.+)$/);
  if (st) {
    const qs =
      st[1] === "final"
        ? SQL_FINAL
        : SQL_SECTIONS.find((s) => s.id === st[1])?.questions;
    if (qs?.length) {
      return { questions: qs, passKey: `sqlpass:sql-track/${st[1]}` };
    }
    return null;
  }
  if (key === QUICK_START_QUIZ_KEY) {
    return {
      questions: QUICK_START_QUIZ,
      passKey: "passed:quick-start",
      passRatio: 0.7,
    };
  }
  const chapter = CHAPTER_QUIZZES[key];
  if (chapter) return { questions: chapter, passKey: `quizpass:${key}` };
  const m = key.match(/^([^/]+)\/m(\d+)$/);
  if (m) {
    const questions = MODULE_QUIZZES[m[1]]?.[Number(m[2])];
    if (questions?.length) {
      return { questions, passKey: `mquizpass:${m[1]}/${m[2]}` };
    }
  }
  return null;
}

export function scoreAnswers(
  questions: ModuleQuizQuestion[],
  answers: unknown
): number {
  return Array.isArray(answers)
    ? questions.reduce(
        (n, q, i) => n + (answers[i] === q.answer ? 1 : 0),
        0
      )
    : 0;
}

/** Server-side verification of a quiz submission — used by /api/quiz/submit
 *  and by /api/auth/sync when replaying guest passes after signup. */
export function submissionPassed(
  quiz: { questions: ModuleQuizQuestion[]; passKey: string; passRatio?: number },
  body: { answers?: unknown; rounds?: unknown }
): boolean {
  const { questions } = quiz;
  if (Array.isArray(body.rounds) && body.rounds.length > 0) {
    return body.rounds.every(
      (r) => scoreAnswers(questions, r) === questions.length
    );
  }
  if (!Array.isArray(body.answers)) return false;
  const ratio = quiz.passRatio ?? CHAPTER_QUIZ_PASS_RATIO;
  return scoreAnswers(questions, body.answers) >= Math.ceil(questions.length * ratio);
}
