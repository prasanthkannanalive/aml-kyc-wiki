import { NextRequest, NextResponse } from "next/server";
import {
  addForumPost,
  getForumPosts,
  hitRateLimit,
  isChatRoom,
} from "@/lib/db";
import { getSessionUser as getUser } from "@/lib/auth";

// Forum threads — persistent posts per live room. GET is public;
// POST requires sign-in + rate limit.

export async function GET() {
  const posts = await getForumPosts();
  return NextResponse.json(
    { posts },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in to post." }, { status: 401 });
    }
    const rl = await hitRateLimit(`forumpost:${user.id}`, 10, 3600);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Slow down — too many posts." }, { status: 429 });
    }
    const { room, title, body } = await req.json().catch(() => ({}));
    if (typeof room !== "string" || !isChatRoom(room)) {
      return NextResponse.json({ error: "Unknown channel." }, { status: 400 });
    }
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 140 ||
      typeof body !== "string" ||
      !body.trim() ||
      body.length > 4000
    ) {
      return NextResponse.json(
        { error: "Title (≤140 chars) and body (≤4000 chars) are required." },
        { status: 400 }
      );
    }
    const post = await addForumPost(
      room,
      user.id,
      user.name || user.email.split("@")[0],
      title.trim(),
      body.trim()
    );
    return NextResponse.json({ ok: true, post });
  } catch {
    return NextResponse.json({ error: "Post failed." }, { status: 500 });
  }
}
