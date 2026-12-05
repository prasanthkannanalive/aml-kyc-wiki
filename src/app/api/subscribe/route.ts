import { NextRequest, NextResponse } from "next/server";
import { addSubscriber, hitRateLimit } from "@/lib/db";
import { sendEmail } from "@/lib/email";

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
    // Welcome case study — only on first subscribe (result.subscribed),
    // fire-and-forget; no-op until RESEND_API_KEY is configured.
    if (result === "added") {
      sendEmail({
        to: email,
        subject: "Your first AML case study — inside",
        html: `<div style="font-family:system-ui,sans-serif;max-width:520px">
          <h2 style="margin:0 0 12px">You're on the list 📬</h2>
          <p>Every morning you'll get <strong>one real AML/sanctions alert case study</strong> — the transaction pattern, the red flags, and how an analyst should disposition it.</p>
          <p style="margin:24px 0"><a href="https://aml-kyc-wiki.vercel.app/challenge" style="background:#10b981;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Try today's alert challenge →</a></p>
          <p style="font-size:12px;color:#888">200+ free chapters, interactive sandbox and daily drills await. Unsubscribe anytime.</p>
        </div>`,
      }).catch(() => {});
    }
    return NextResponse.json({ ok: true, result });
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
