import { NextRequest, NextResponse } from "next/server";
import { addSubscriber, hitRateLimit } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: NextRequest) {
  try {
    // Per-IP cap — this is a public write endpoint, so scripted signups
    // (list bombing / competitor scraping) need a ceiling.
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const rl = await hitRateLimit(`subscribe:${ip}`, 5, 3600);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "rate_limited" },
        { status: 429 }
      );
    }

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
