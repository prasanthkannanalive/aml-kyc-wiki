import { NextRequest, NextResponse } from "next/server";
import { hitRateLimit, recordProgress } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  CHAPTER_QUIZ_PASS_RATIO,
  CHAPTER_QUIZZES,
} from "@/lib/chapter-quizzes";
import { MODULE_QUIZZES } from "@/lib/module-quizzes";
import { SQL_FINAL, SQL_SECTIONS } from "@/lib/sql-track";
import type { ModuleQuizQuestion } from "@/lib/module-quizzes";

// Quiz keys: "<slug>/<chapter-num>" for chapter checks, "<slug>/m<num>" for
// module checks, "sql-track/<id>" for the SQL course-path section checks.
function resolveQuiz(key: string): { questions: ModuleQuizQuestion[]; passKey: string } | null {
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

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rl = await hitRateLimit(`quizsubmit:${ip}`, 30, 60);
    if (!rl.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const { key, answers, rounds } = await req.json();
    if (typeof key !== "string") {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const quiz = resolveQuiz(key);
    if (!quiz) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    const { questions, passKey } = quiz;
    const scoreOf = (a: unknown) =>
      Array.isArray(a)
        ? questions.reduce((n, q, i) => n + (a[i] === q.answer ? 1 : 0), 0)
        : 0;

    // Gauntlet mode: `rounds` holds one answer set per round — every round
    // must be a perfect score for the pass to count.
    if (Array.isArray(rounds) && rounds.length > 0) {
      const allPerfect = rounds.every(
        (r) => scoreOf(r) === questions.length
      );
      if (allPerfect) {
        const user = await getSessionUser();
        if (user) await recordProgress(user.id, passKey);
      }
      return NextResponse.json({
        ok: true,
        score: scoreOf(rounds[rounds.length - 1]),
        total: questions.length,
        needed: questions.length,
        passed: allPerfect,
      });
    }

    if (!Array.isArray(answers)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const score = scoreOf(answers);
    const needed = Math.ceil(questions.length * CHAPTER_QUIZ_PASS_RATIO);
    const passed = score >= needed;

    // Only the server records the pass — clients can't forge unlocks.
    if (passed) {
      const user = await getSessionUser();
      if (user) await recordProgress(user.id, passKey);
    }

    return NextResponse.json({ ok: true, score, total: questions.length, needed, passed });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
