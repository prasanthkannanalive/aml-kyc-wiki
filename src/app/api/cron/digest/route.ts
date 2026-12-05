import { NextRequest, NextResponse } from "next/server";
import { challengeDay } from "@/lib/challenge";
import { emailConfigured } from "@/lib/email";
import { getSubscribers, getStat, bumpStat } from "@/lib/db";

export const dynamic = "force-dynamic";

const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://aml-kyc-wiki.vercel.app";

/**
 * Daily digest cron — emails subscribers today's challenge teaser.
 * Vercel invokes GET /api/cron/digest once per day (see vercel.json).
 * No-ops safely when RESEND_API_KEY is absent so the schedule can ship
 * before the sending domain is verified.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
  }

  const { day, questions } = challengeDay();
  const flag = `cron:digest:${day}`;
  if ((await getStat(flag)) > 0) {
    return NextResponse.json({ ok: true, skipped: "already_sent", day });
  }

  if (!emailConfigured()) {
    return NextResponse.json({ ok: true, skipped: "no_resend_key", day });
  }

  const subs = await getSubscribers();
  if (subs.length === 0) {
    await bumpStat(flag);
    return NextResponse.json({ ok: true, skipped: "no_subscribers", day });
  }

  const q = questions[0];
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#18181b">
      <p style="font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:#059669;font-weight:700">AML/KYC Wiki — daily alert</p>
      <h1 style="font-size:22px;margin:8px 0 4px">Today's disposition call</h1>
      <p style="color:#52525b;font-size:14px">One alert. Four calls. Thirty seconds. Same question for everyone on Earth.</p>
      <div style="border:1px solid #e4e4e7;border-radius:12px;padding:16px;margin:16px 0;background:#fafafa">
        <p style="font-size:14px;font-weight:600;margin:0 0 12px">${escapeHtml(q.q)}</p>
        ${q.options.map((o) => `<p style="font-size:13px;color:#3f3f46;margin:4px 0">• ${escapeHtml(o)}</p>`).join("")}
      </div>
      <p style="font-size:13px;color:#52525b">What would you disposition — and why? Answer all five on the daily challenge, or test yourself on the weekly sprint board.</p>
      <p style="margin:20px 0">
        <a href="${SITE}/challenge" style="display:inline-block;background:#10b981;color:#052e1b;font-weight:700;font-size:14px;padding:10px 20px;border-radius:8px;text-decoration:none">Answer today's 5 →</a>
        &nbsp;
        <a href="${SITE}/sprint" style="display:inline-block;border:1px solid #10b981;color:#059669;font-weight:600;font-size:14px;padding:10px 20px;border-radius:8px;text-decoration:none">Weekly sprint →</a>
      </p>
      <p style="font-size:11px;color:#a1a1aa">You're receiving this because you subscribed at ${SITE}. <a href="${SITE}/challenge" style="color:#a1a1aa">Unsubscribe</a> by replying to this email.</p>
    </div>`;

  // Resend batch endpoint — one request for all subscribers (free tier: 100/day)
  const batch = subs.slice(0, 90).map((s) => ({
    from:
      process.env.EMAIL_FROM ??
      "AML/KYC Wiki <alerts@aml-kyc-wiki.vercel.app>",
    to: [s.email],
    subject: `Today's AML alert — ${day}`,
    html,
  }));

  const res = await fetch("https://api.resend.com/emails/batch", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(batch),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return NextResponse.json(
      { ok: false, error: "resend_failed", status: res.status, detail: text.slice(0, 200) },
      { status: 502 }
    );
  }

  await bumpStat(flag);
  return NextResponse.json({ ok: true, day, sent: batch.length });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
