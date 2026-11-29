import { NextRequest, NextResponse } from "next/server";
import { hitRateLimit, saveNote } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { getCourse } from "@/lib/content";
import { getChapter, listChapters } from "@/lib/chapters";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
    const rl = await hitRateLimit(`notes:${user.id}`, 60, 60);
    if (!rl.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }
    const { slug, chapter, text } = await req.json();
    if (
      typeof slug !== "string" ||
      typeof chapter !== "string" ||
      typeof text !== "string" ||
      text.length > 8000 ||
      !getCourse(slug) ||
      !getChapter(slug, chapter) ||
      !listChapters(slug).some((c) => c.num === chapter)
    ) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await saveNote(user.id, `${slug}/${chapter}`, text);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
