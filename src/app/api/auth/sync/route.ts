import { NextRequest, NextResponse } from "next/server";
import { mergeSyncMeta, recordProgress, type SyncMeta } from "@/lib/db";
import { resolveQuiz, submissionPassed } from "@/lib/quiz-bank";
import { getSessionUser } from "@/lib/auth";

// Merge guest (localStorage) achievement signals into the signed-in account
// so progress follows the user across devices — "one roof".

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const body = (await req.json()) as Partial<SyncMeta> & {
      chapters?: unknown;
      quizSubs?: unknown;
    };
    const incoming: SyncMeta = {
      exam: body.exam === true ? true : undefined,
      sims:
        body.sims && typeof body.sims === "object"
          ? Object.fromEntries(
              Object.entries(body.sims)
                .filter(([, v]) => typeof v === "number" && isFinite(v))
                .map(([k, v]) => [String(k).slice(0, 60), Math.max(0, Math.min(100, v as number))])
            )
          : undefined,
      arcade:
        body.arcade && typeof body.arcade === "object"
          ? {
              streak: Math.max(0, Math.min(3650, Math.floor(body.arcade.streak ?? 0))),
              games: Math.max(0, Math.min(5, Math.floor(body.arcade.games ?? 0))),
            }
          : undefined,
    };
    const merged = await mergeSyncMeta(user.id, incoming);
    // Guest chapter reads (localStorage) → account progress, so "200 free
    // chapters" actually converts into saved progress after signup.
    const chapters = Array.isArray(body.chapters)
      ? body.chapters
          .filter((c): c is string => typeof c === "string" && c.length <= 120)
          .slice(0, 500)
      : [];
    await Promise.all(
      chapters.map((c) => recordProgress(user.id, `chapter:${c}`))
    );
    // Guest quiz submissions — replayed and re-scored server-side, so only
    // genuinely-passed quizzes become progress (clients can't forge unlocks).
    const subs = Array.isArray(body.quizSubs) ? body.quizSubs.slice(0, 100) : [];
    await Promise.all(
      subs.map(async (s) => {
        if (!s || typeof s !== "object") return;
        const { key, answers, rounds } = s as {
          key?: unknown;
          answers?: unknown;
          rounds?: unknown;
        };
        if (typeof key !== "string" || key.length > 120) return;
        const quiz = resolveQuiz(key);
        if (!quiz) return;
        if (submissionPassed(quiz, { answers, rounds })) {
          await recordProgress(user.id, quiz.passKey);
        }
      })
    );
    return NextResponse.json({ ok: true, meta: merged });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
