import { NextRequest, NextResponse } from "next/server";
import { hitRateLimit, saveNote, getProgress } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { getCourse } from "@/lib/content";
import { getChapter, listChapters } from "@/lib/chapters";

// Notes are stored in the user's progress doc under `note:<key>`.
// Chapter pages use {slug, chapter}; every other page uses {page: "/path"}.

function pageKey(page: unknown): string | null {
  return typeof page === "string" && page.startsWith("/") && page.length < 200
    ? `page:${page}`
    : null;
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const page = pageKey(req.nextUrl.searchParams.get("page"));
  if (!page) return NextResponse.json({ ok: false }, { status: 400 });
  const progress = await getProgress(user.id);
  return NextResponse.json({ ok: true, text: progress[`note:${page}`] ?? "" });
}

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
    const { slug, chapter, text, page } = await req.json();
    if (typeof text !== "string" || text.length > 8000) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const pk = pageKey(page);
    if (pk) {
      await saveNote(user.id, pk, text);
      return NextResponse.json({ ok: true });
    }

    if (
      typeof slug !== "string" ||
      typeof chapter !== "string" ||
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
