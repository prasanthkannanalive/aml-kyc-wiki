import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: string;
      source?: string;
    };
    const email = (body.email ?? "").trim();
    const source = (body.source ?? "site").slice(0, 60);
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
    }
    const result = await addSubscriber(email, source);
    return NextResponse.json({ ok: true, result });
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
