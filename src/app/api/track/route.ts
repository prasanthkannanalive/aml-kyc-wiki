import { NextRequest, NextResponse } from "next/server";
import { bumpStat, hitRateLimit, recordProgress } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { CHAPTER_QUIZZES } from "@/lib/chapter-quizzes";
import { getCourse } from "@/lib/content";
import { getChapter } from "@/lib/chapters";

const ALLOWED = new Set(["course", "chapter", "interview", "glossary", "search", "complete", "quiz", "quizpass", "exam", "sandbox", "sim", "arcade", "challenge", "subscribe", "checkout", "signup", "paywall", "drill"]);

/** "slug/num" where slug is a course and num a real chapter. */
function validChapterRef(id: string): boolean {
  const [slug, num] = id.split("/");
  return !!slug && !!num && !!getChapter(slug, num);
}

/** Complete targets: a chapter ("slug/num") or a module ("slug/m<num>"). */
function validCompleteRef(id: string): boolean {
  const [slug, num] = id.split("/");
  if (!slug || !num || !getCourse(slug)) return false;
  if (getChapter(slug, num)) return true;
  const m = /^m(\d+)$/.exec(num);
  if (!m) return false;
  const course = getCourse(slug);
  return !!course?.modules.some((mod) => mod.num === Number(m[1]));
}

export async function POST(req: NextRequest) {
  try {
    // Loose per-IP cap — page views are chatty, but scripted stat inflation isn't.
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
    const rl = await hitRateLimit(`track:${ip}`, 300, 60);
    if (!rl.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }
    const { type, id } = await req.json();
    if (typeof type !== "string" || !ALLOWED.has(type) || typeof id !== "string") {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    // Gate progress writes to real targets so signed-in users can't forge unlocks.
    if (type === "quizpass" && !CHAPTER_QUIZZES[id]) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    if (type === "chapter" && !validChapterRef(id)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    if (type === "complete" && !validCompleteRef(id)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    if (type === "exam" && id !== "simulator-mixed" && !getCourse(id)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const key = `${type}:${id}`;
    const count = await bumpStat(key);

    const user = await getSessionUser();
    if (user) {
      if (type === "chapter") await recordProgress(user.id, `chapter:${id}`);
      if (type === "complete") await recordProgress(user.id, `done:${id}`);
      // quizpass progress is recorded only by /api/quiz/submit after server-side scoring.
      if (type === "exam") await recordProgress(user.id, `passed:${id}`);
      // SQL track: the playground only emits these after a lesson's last step
      // or a challenge's verified pass, so they are safe completion signals.
      // sql-tool/ resource quests are Pro-gated like the rest of the track.
      if (type === "quiz" && /^(sql-lesson|sql-challenge|sql-tool)\//.test(id)) {
        const isTool = id.startsWith("sql-tool/");
        if (!isTool || user.plan === "pro" || user.plan === "team") {
          await recordProgress(user.id, `sqlpass:${id}`);
        }
      }
      // Excel lab: emitted only after every task check in an exercise passes.
      if (type === "quiz" && /^excel-lab\//.test(id)) {
        await recordProgress(user.id, `excelpass:${id}`);
      }
    }

    return NextResponse.json({ ok: true, count });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
