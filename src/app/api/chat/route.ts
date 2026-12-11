import { NextRequest, NextResponse } from "next/server";
import {
  addChatMessage,
  getChatMessages,
  hitRateLimit,
  isChatRoom,
} from "@/lib/db";
import { getSessionUser as getUser } from "@/lib/auth";

// Live debrief rooms — near-realtime community chat per topic room.
// GET is public (read); POST requires sign-in + rate limit.

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get("room") ?? "general";
  if (!isChatRoom(room)) {
    return NextResponse.json({ error: "Unknown room." }, { status: 400 });
  }
  const messages = await getChatMessages(room);
  return NextResponse.json(
    { messages },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in to join the room." }, { status: 401 });
    }
    const rl = await hitRateLimit(`chat:${user.id}`, 30, 600);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Slow down — too many messages." }, { status: 429 });
    }
    const { room, text } = await req.json().catch(() => ({}));
    if (typeof room !== "string" || !isChatRoom(room)) {
      return NextResponse.json({ error: "Unknown room." }, { status: 400 });
    }
    if (typeof text !== "string" || !text.trim() || text.length > 500) {
      return NextResponse.json({ error: "Message must be 1-500 characters." }, { status: 400 });
    }
    const msg = await addChatMessage(room, user.id, user.name, text.trim());
    return NextResponse.json({ ok: true, message: msg });
  } catch {
    return NextResponse.json({ error: "Message failed." }, { status: 500 });
  }
}
