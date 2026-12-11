import * as webpush from "web-push";
import {
  getPushSubscriptions,
  removePushSubscription,
} from "@/lib/db";

/**
 * Web Push sender — VAPID keys from env, no-ops when unconfigured.
 * NEXT_PUBLIC_VAPID_PUBLIC_KEY is exposed to the browser for subscribe;
 * VAPID_PRIVATE_KEY + VAPID_SUBJECT stay server-side.
 */

let configured = false;

export function pushEnabled(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
  );
}

function ensureVapid() {
  if (configured) return;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:admin@amlkyc.wiki",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
  configured = true;
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

/** Send to every stored subscription; prunes dead endpoints (404/410). */
export async function sendPushToAll(
  payload: PushPayload,
  limit = 1000
): Promise<{ sent: number; pruned: number }> {
  if (!pushEnabled()) return { sent: 0, pruned: 0 };
  ensureVapid();
  const subs = (await getPushSubscriptions())
    .filter((s) => s.keys?.p256dh && s.keys?.auth)
    .slice(0, limit);
  const body = JSON.stringify(payload);
  let sent = 0;
  let pruned = 0;
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: s.endpoint,
            keys: { p256dh: s.keys!.p256dh!, auth: s.keys!.auth! },
          },
          body,
          { TTL: 60 * 60 * 12 }
        );
        sent += 1;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await removePushSubscription(s.endpoint);
          pruned += 1;
        }
      }
    })
  );
  return { sent, pruned };
}
