import { NextRequest, NextResponse } from "next/server";
import { hitRateLimit, recordProgress } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  CHAPTER_QUIZ_PASS_RATIO,
  CHAPTER_QUIZZES,
} from "@/lib/chapter-quizzes";
import { MODULE_QUIZZES } from "@/lib/module-quizzes";
import type { ModuleQuizQuestion } from "@/lib/module-quizzes";

// Quiz keys: "<slug>/<chapter-num>" for chapter checks, "<slug>/m<num>" for module checks.
function resolveQuiz(key: string): { questions: ModuleQuizQuestion[]; passKey: string } | null {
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

    const { key, answers } = await req.json();
    if (typeof key !== "string") {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const quiz = resolveQuiz(key);
    if (!quiz) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }
    if (!Array.isArray(answers)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const { questions, passKey } = quiz;
    const score = questions.reduce(
      (n, q, i) => n + (answers[i] === q.answer ? 1 : 0),
      0
    );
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
