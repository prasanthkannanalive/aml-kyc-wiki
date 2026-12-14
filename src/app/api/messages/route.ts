import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getSiteMessages, markMessageRead, messageTargetsUser } from "@/lib/db";

export const dynamic = "force-dynamic";

/** GET /api/messages — site messages targeted at the signed-in user. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const all = await getSiteMessages();
  const mine = all
    .filter((m) => messageTargetsUser(m, user))
    .map((m) => ({
      id: m.id,
      subject: m.subject,
      body: m.body,
      link: m.link,
      ts: m.ts,
      unread: !m.readBy.includes(user.id),
    }));
  return NextResponse.json({ ok: true, messages: mine });
}

/** POST /api/messages { id } — mark a message read for this user. */
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || !id) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  await markMessageRead(id, user.id);
  return NextResponse.json({ ok: true });
}
