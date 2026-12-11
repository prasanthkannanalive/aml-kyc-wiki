import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { hitRateLimit, removePushSubscription, savePushSubscription } from "@/lib/db";
import { pushEnabled } from "@/lib/push";

// POST { endpoint, keys } — register a browser push subscription.
// DELETE { endpoint } — remove it (also used when the browser unsubscribes).

const ENDPOINT_RE = /^https:\/\/[a-z0-9.-]+\//i;

export async function POST(req: NextRequest) {
  try {
    if (!pushEnabled()) {
      return NextResponse.json({ ok: false, error: "push_disabled" }, { status: 503 });
    }
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    }
    const rl = await hitRateLimit(`push:${user.id}`, 20, 3600);
    if (!rl.allowed) {
      return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
    }
    const { endpoint, keys } = (await req.json().catch(() => ({}))) as {
      endpoint?: string;
      keys?: { p256dh?: string; auth?: string };
    };
    if (
      typeof endpoint !== "string" ||
      endpoint.length > 1000 ||
      !ENDPOINT_RE.test(endpoint)
    ) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await savePushSubscription(user.id, {
      endpoint,
      keys:
        keys && typeof keys.p256dh === "string" && typeof keys.auth === "string"
          ? { p256dh: keys.p256dh.slice(0, 200), auth: keys.auth.slice(0, 100) }
          : undefined,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    }
    const { endpoint } = (await req.json().catch(() => ({}))) as {
      endpoint?: string;
    };
    if (typeof endpoint === "string" && endpoint.length <= 1000) {
      await removePushSubscription(endpoint);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
