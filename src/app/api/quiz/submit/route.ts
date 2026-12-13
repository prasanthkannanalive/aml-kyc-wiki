import { NextRequest, NextResponse } from "next/server";
import { hitRateLimit, recordProgress } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { CHAPTER_QUIZ_PASS_RATIO } from "@/lib/chapter-quizzes";
import { resolveQuiz, scoreAnswers } from "@/lib/quiz-bank";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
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

    const { questions, passKey, passRatio } = quiz;
    const scoreOf = (a: unknown) => scoreAnswers(questions, a);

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
    const needed = Math.ceil(
      questions.length * (passRatio ?? CHAPTER_QUIZ_PASS_RATIO)
    );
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
