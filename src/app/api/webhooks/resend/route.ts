import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { removeSubscribers } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Resend webhook — Svix-signed events. Handles list hygiene:
 * bounced/complained addresses are removed from the subscriber store so
 * the daily digest never mails dead mailboxes (protects sender reputation).
 * Requires RESEND_WEBHOOK_SECRET (whsec_...) from the Resend dashboard.
 */

interface ResendEvent {
  type?: string;
  data?: {
    to?: string[] | string;
    email?: string;
  };
}

export async function POST(req: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const raw = await req.text();
  const headers = {
    "svix-id": req.headers.get("svix-id") ?? "",
    "svix-timestamp": req.headers.get("svix-timestamp") ?? "",
    "svix-signature": req.headers.get("svix-signature") ?? "",
  };

  let event: ResendEvent;
  try {
    event = new Webhook(secret).verify(raw, headers) as unknown as ResendEvent;
  } catch {
    return NextResponse.json({ error: "bad_signature" }, { status: 400 });
  }

  try {
    if (event.type === "email.bounced" || event.type === "email.complained") {
      const to = event.data?.to;
      const emails = Array.isArray(to) ? to : to ? [to] : [];
      const extra = event.data?.email ? [event.data.email] : [];
      const removed = await removeSubscribers([...emails, ...extra]);
      return NextResponse.json({ ok: true, removed });
    }
    // delivered / opened / clicked / delivery_delayed — acknowledged, no action
    return NextResponse.json({ ok: true });
  } catch {
    // 200 anyway — Resend retries on non-2xx and we don't want loops
    return NextResponse.json({ ok: true });
  }
}
