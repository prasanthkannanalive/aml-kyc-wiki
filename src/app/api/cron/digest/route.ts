import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { challengeDay } from "@/lib/challenge";
import { emailConfigured } from "@/lib/email";
import {
  addDiscountCodes,
  addStat,
  bumpStat,
  getDiscountByCode,
  getStat,
  getSubscribers,
} from "@/lib/db";
import { pushEnabled, sendPushToAll } from "@/lib/push";

export const dynamic = "force-dynamic";

const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";

/**
 * Daily digest cron — emails subscribers today's challenge teaser.
 * Netlify invokes GET /api/cron/digest once per day via the scheduled
 * function in netlify/functions/digest.ts.
 * No-ops safely when RESEND_API_KEY is absent so the schedule can ship
 * before the sending domain is verified.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  // Fail closed: an unset secret must never expose the mailer to the public.
  if (!secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const { day, questions } = challengeDay();
  const flag = `cron:digest:${day}`;
  if ((await getStat(flag)) > 0) {
    return NextResponse.json({ ok: true, skipped: "already_sent", day });
  }

  // Web push — same daily alert to subscribed devices. Runs even when
  // Resend isn't configured, guarded by its own once-per-day flag.
  const pushFlag = `cron:push:${day}`;
  let pushSent = 0;
  if (pushEnabled() && (await getStat(pushFlag)) === 0) {
    const q0 = questions[0];
    const r = await sendPushToAll({
      title: "Today's AML alert",
      body: q0.q.slice(0, 140),
      url: "/challenge",
      tag: `digest-${day}`,
    });
    pushSent = r.sent;
    await bumpStat(pushFlag);
  }

  if (!emailConfigured()) {
    return NextResponse.json({ ok: true, skipped: "no_resend_key", day });
  }

  const subs = await getSubscribers();
  if (subs.length === 0) {
    await bumpStat(flag);
    return NextResponse.json({ ok: true, skipped: "no_subscribers", day });
  }

  // Resend free tier ≈100 emails/day shared with transactional mail —
  // cap the digest+drip batch and leave headroom. Counter persists per day.
  const EMAIL_DAILY_CAP = 90;
  const emailDayKey = `email:sent:${new Date().toISOString().slice(0, 10)}`;
  const budget = Math.max(
    0,
    EMAIL_DAILY_CAP - (await getStat(emailDayKey))
  );
  if (budget === 0) {
    return NextResponse.json({ ok: true, skipped: "email_cap", day, pushSent });
  }

  const from =
    process.env.EMAIL_FROM ??
    "AML/KYC Wiki <alerts@amlkyc.wiki>";
  const outbox: { to: string[]; subject: string; html: string }[] = [];

  /* ---- daily digest: today's challenge teaser for every subscriber ---- */
  const q = questions[0];
  const digestHtml = `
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
  for (const s of subs.slice(0, 500)) {
    if (outbox.length >= budget) break;
    outbox.push({ to: [s.email], subject: `Today's AML alert — ${day}`, html: digestHtml });
  }

  /* ---- onboarding drip: Day-3 value email + Day-7 upgrade offer ----
     Subscriber age comes from the `ts` stored at subscribe time; each send
     is flagged per-email-hash so a subscriber can never get it twice. */
  const dripFlags: string[] = [];
  const now = Date.now();
  let promoCode: string | null = null;

  for (const s of subs) {
    const ageDays = (now - Date.parse(s.ts)) / 864e5;
    if (!Number.isFinite(ageDays)) continue;
    const h = createHash("sha256").update(s.email).digest("hex").slice(0, 16);

    if (ageDays >= 2 && ageDays < 3) {
      const f = `drip:d2:${h}`;
      if ((await getStat(f)) === 0 && outbox.length < budget) {
        dripFlags.push(f);
        outbox.push({
          to: [s.email],
          subject: "Day 2 — disposition is a skill, not a gut call",
          html: `
            <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#18181b">
              <p style="font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:#059669;font-weight:700">AML/KYC Wiki — day 2</p>
              <h1 style="font-size:20px;margin:8px 0 12px">Suspicious, legitimate — or unclear?</h1>
              <p style="font-size:14px;line-height:1.6;color:#3f3f46">Real alert queues are full of cases that aren't clean yes/no. The <strong>unclear</strong> disposition — step-up verify, request information, monitor 24–72h — is where junior analysts lose marks and senior analysts save them. Precision beats volume: over-escalation burns investigation capacity; under-escalation misses the layer.</p>
              <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin-top:12px">Drill it: the <a href="${SITE}/drills" style="color:#059669">Drill Bank</a> has 200 disposition cases leveled Novice → Hero across ten typologies — first drills are free.</p>
              <p style="margin:20px 0">
                <a href="${SITE}/drills" style="display:inline-block;background:#10b981;color:#052e1b;font-weight:700;font-size:14px;padding:10px 20px;border-radius:8px;text-decoration:none">Start drilling →</a>
              </p>
              <p style="font-size:11px;color:#a1a1aa">You're receiving this because you subscribed at ${SITE}. Reply to unsubscribe.</p>
            </div>`,
        });
      }
    }

    if (ageDays >= 3 && ageDays < 4) {
      const f = `drip:d3:${h}`;
      if ((await getStat(f)) === 0 && outbox.length < budget) {
        dripFlags.push(f);
        outbox.push({
          to: [s.email],
          subject: "Day 3 — the screening check most analysts miss",
          html: `
            <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#18181b">
              <p style="font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:#059669;font-weight:700">AML/KYC Wiki — day 3</p>
              <h1 style="font-size:20px;margin:8px 0 12px">The 50% rule, in one line</h1>
              <p style="font-size:14px;line-height:1.6;color:#3f3f46">An entity that is <strong>≥50% owned by a sanctioned person is itself sanctioned</strong> — even though its name never appears on any list. This is the single most-missed check in name-screening reviews, and it's why ownership look-through matters more than the name match.</p>
              <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin-top:12px">Quick drill: open today's <a href="${SITE}/challenge" style="color:#059669">daily challenge</a> and disposition the alert before you read the explanation — then compare your call to the expert reasoning.</p>
              <p style="margin:20px 0">
                <a href="${SITE}/sandbox" style="display:inline-block;background:#10b981;color:#052e1b;font-weight:700;font-size:14px;padding:10px 20px;border-radius:8px;text-decoration:none">Try the alert sandbox →</a>
              </p>
              <p style="font-size:11px;color:#a1a1aa">You're receiving this because you subscribed at ${SITE}. Reply to unsubscribe.</p>
            </div>`,
        });
      }
    }

    if (ageDays >= 7 && ageDays < 8) {
      const f = `drip:d7:${h}`;
      if ((await getStat(f)) === 0) {
        if (promoCode === null) {
          promoCode = (await getDiscountByCode("DRIP20"))?.code ?? null;
          if (!promoCode) {
            const created = await addDiscountCodes({
              count: 1,
              pct: 20,
              fixedCode: "DRIP20",
              firstCycleOnly: true,
              note: "Day-7 digest drip — 20% off first Pro cycle",
            });
            promoCode = created[0]?.code ?? null;
          }
        }
        if (promoCode && outbox.length < budget) {
          dripFlags.push(f);
          outbox.push({
            to: [s.email],
            subject: "Day 7 — 20% off Pro, because you showed up",
            html: `
              <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#18181b">
                <p style="font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:#059669;font-weight:700">AML/KYC Wiki — day 7</p>
                <h1 style="font-size:20px;margin:8px 0 12px">One week in — go deeper</h1>
                <p style="font-size:14px;line-height:1.6;color:#3f3f46">You've had a week of daily alerts. Pro unlocks the hands-on layer: the <strong>SAR writer</strong>, scored <strong>job simulations</strong>, the full <strong>SQL IDE</strong> with 15 real AML scenarios, and cert mocks.</p>
                <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin-top:12px">Use code <strong style="font-family:monospace;background:#f4f4f5;padding:2px 6px;border-radius:4px">${promoCode}</strong> at checkout for <strong>20% off your first Pro cycle</strong>.</p>
                <p style="margin:20px 0">
                  <a href="${SITE}/pricing" style="display:inline-block;background:#10b981;color:#052e1b;font-weight:700;font-size:14px;padding:10px 20px;border-radius:8px;text-decoration:none">See Pro →</a>
                </p>
                <p style="font-size:11px;color:#a1a1aa">You're receiving this because you subscribed at ${SITE}. Reply to unsubscribe.</p>
              </div>`,
          });
        }
      }
    }
  }

  if (outbox.length === 0) {
    await bumpStat(flag);
    return NextResponse.json({ ok: true, day, sent: 0 });
  }

  // Resend batch endpoint — chunked at 90 per request (free tier: 100/day)
  let sent = 0;
  for (let i = 0; i < outbox.length; i += 90) {
    const chunk = outbox.slice(i, i + 90);
    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(chunk.map((m) => ({ from, ...m }))),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json(
        { ok: false, error: "resend_failed", status: res.status, detail: text.slice(0, 200), sent },
        { status: 502 }
      );
    }
    sent += chunk.length;
  }

  await addStat(emailDayKey, sent);
  await bumpStat(flag);
  for (const f of dripFlags) await bumpStat(f);
  return NextResponse.json({ ok: true, day, sent, pushSent });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
