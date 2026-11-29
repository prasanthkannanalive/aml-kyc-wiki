import { NextRequest, NextResponse } from "next/server";
import { hitRateLimit, recordProgress } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  CHAPTER_QUIZ_PASS_RATIO,
  CHAPTER_QUIZZES,
} from "@/lib/chapter-quizzes";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rl = await hitRateLimit(`quizsubmit:${ip}`, 30, 60);
    if (!rl.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const { key, answers } = await req.json();
    if (typeof key !== "string" || !CHAPTER_QUIZZES[key]) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }
    if (!Array.isArray(answers)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const questions = CHAPTER_QUIZZES[key];
    const score = questions.reduce(
      (n, q, i) => n + (answers[i] === q.answer ? 1 : 0),
      0
    );
    const needed = Math.ceil(questions.length * CHAPTER_QUIZ_PASS_RATIO);
    const passed = score >= needed;

    // Only the server records the pass — clients can't forge unlocks.
    if (passed) {
      const user = await getSessionUser();
      if (user) await recordProgress(user.id, `quizpass:${key}`);
    }

    return NextResponse.json({ ok: true, score, total: questions.length, needed, passed });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
