import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { updateUserName } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name, plan: user.plan ?? null },
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { name } = (await req.json().catch(() => ({}))) as { name?: string };
  const updated = await updateUserName(user.id, name ?? "");
  if (!updated) {
    return NextResponse.json({ error: "Name is required (max 60 chars)." }, { status: 400 });
  }
  return NextResponse.json({
    user: { id: updated.id, email: updated.email, name: updated.name, plan: updated.plan ?? null },
  });
}
