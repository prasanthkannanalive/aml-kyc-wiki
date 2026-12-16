import { NextRequest, NextResponse } from "next/server";
import {
  addForumReply,
  getForumReplies,
  getForumReplyCounts,
  hitRateLimit,
} from "@/lib/db";
import { getSessionUser as getUser } from "@/lib/auth";

// Thread replies — GET is public (read, no-store); POST requires sign-in.
// GET without ?post returns reply counts per post for card badges.

export async function GET(req: NextRequest) {
  try {
    const postId = req.nextUrl.searchParams.get("post");
    if (!postId) {
      const counts = await getForumReplyCounts();
      return NextResponse.json(
        { counts },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    const replies = await getForumReplies(postId);
    return NextResponse.json(
      { replies },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in to reply." }, { status: 401 });
    }
    const rl = await hitRateLimit(`forumreply:${user.id}`, 30, 3600);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Slow down — too many replies." }, { status: 429 });
    }
    const { postId, body } = await req.json().catch(() => ({}));
    if (typeof postId !== "string" || !postId) {
      return NextResponse.json({ error: "Missing thread." }, { status: 400 });
    }
    if (typeof body !== "string" || !body.trim() || body.length > 2000) {
      return NextResponse.json(
        { error: "Reply must be 1-2000 characters." },
        { status: 400 }
      );
    }
    const reply = await addForumReply(
      postId,
      user.id,
      user.name || user.email.split("@")[0],
      body.trim()
    );
    if (!reply) {
      return NextResponse.json({ error: "Thread not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, reply });
  } catch {
    return NextResponse.json({ error: "Reply failed." }, { status: 500 });
  }
}
