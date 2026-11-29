import { NextResponse } from "next/server";
import {
  getOrder,
  getSubscription,
  verifyWebhookSignature,
} from "@/lib/razorpay";
import {
  clearUserPlan,
  getUserByEmail,
  getUserById,
  setUserPlan,
  upsertPayment,
} from "@/lib/db";

export const dynamic = "force-dynamic";

const PLAN_INR: Record<string, number> = { monthly: 999, yearly: 7999 };

interface Entity {
  id?: string;
  order_id?: string;
  subscription_id?: string;
  amount?: number;
  plan_id?: string;
  notes?: Record<string, string>;
}

interface WebhookPayload {
  event?: string;
  payload?: {
    payment?: { entity?: Entity };
    order?: { entity?: Entity };
    subscription?: { entity?: Entity };
  };
}

async function resolveEmailAndPlan(opts: {
  orderId?: string;
  subscriptionId?: string;
  notes?: Record<string, string>;
}): Promise<{ email?: string; plan?: string; userId?: string }> {
  let email = opts.notes?.email;
  let plan = opts.notes?.plan;
  let userId = opts.notes?.userId;
  if ((!email || !plan) && opts.subscriptionId) {
    const sub = await getSubscription(opts.subscriptionId);
    email = email ?? sub?.notes?.email;
    plan = plan ?? sub?.notes?.plan;
    userId = userId ?? sub?.notes?.userId;
  }
  if (!email && opts.orderId) {
    const order = await getOrder(opts.orderId);
    email = email ?? order?.notes?.email;
    plan = plan ?? order?.notes?.plan;
    userId = userId ?? order?.notes?.userId;
  }
  return { email, plan, userId };
}

export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  let event: WebhookPayload;
  try {
    event = JSON.parse(raw) as WebhookPayload;
  } catch {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }

  try {
    const pay = event.payload?.payment?.entity;
    const orderEnt = event.payload?.order?.entity;
    const subEnt = event.payload?.subscription?.entity;
    const now = new Date().toISOString();

    /* ---- subscription lifecycle ---- */
    if (
      event.event === "subscription.activated" ||
      event.event === "subscription.charged"
    ) {
      const subId = subEnt?.id;
      if (!subId) return NextResponse.json({ ok: true });
      const { email, plan, userId } = await resolveEmailAndPlan({
        subscriptionId: subId,
        notes: subEnt?.notes,
      });
      const target =
        (userId ? await getUserById(userId) : null) ??
        (email ? await getUserByEmail(email) : undefined);
      if (target) {
        await setUserPlan(target.id, "pro");
        const planKey = plan ?? "monthly";
        await upsertPayment({
          orderId: pay?.order_id ?? subId,
          paymentId: pay?.id,
          subscriptionId: subId,
          kind: "subscription",
          userId: target.id,
          email: target.email,
          amountInr:
            (pay?.amount ? pay.amount / 100 : 0) || PLAN_INR[planKey] || 999,
          plan: planKey,
          status: "paid",
          source: "webhook",
          ts: now,
          paidAt: now,
        });
      }
      return NextResponse.json({ ok: true });
    }

    if (event.event === "subscription.halted") {
      // Repeated renewal failures — revoke Pro until payment recovers.
      const subId = subEnt?.id;
      if (subId) {
        const { email, userId } = await resolveEmailAndPlan({
          subscriptionId: subId,
          notes: subEnt?.notes,
        });
        const target =
          (userId ? await getUserById(userId) : null) ??
          (email ? await getUserByEmail(email) : undefined);
        if (target) await clearUserPlan(target.id);
      }
      return NextResponse.json({ ok: true });
    }

    // subscription.cancelled / completed / paused — keep Pro for the paid
    // period; Razorpay stops future charges on its own.

    /* ---- payment outcomes ---- */
    if (event.event === "payment.captured" || event.event === "order.paid") {
      const orderId = pay?.order_id ?? orderEnt?.id;
      const subId = pay?.subscription_id;
      const { email, plan, userId } = await resolveEmailAndPlan({
        orderId,
        subscriptionId: subId,
        notes: pay?.notes ?? orderEnt?.notes,
      });
      const target =
        (userId ? await getUserById(userId) : null) ??
        (email ? await getUserByEmail(email) : undefined);
      if (target) {
        await setUserPlan(target.id, "pro");
        const planKey = plan ?? "pro";
        await upsertPayment({
          orderId: orderId ?? subId ?? `wh-${Date.now()}`,
          paymentId: pay?.id,
          subscriptionId: subId,
          kind: subId ? "subscription" : "one_time",
          userId: target.id,
          email: target.email,
          amountInr: pay?.amount ? pay.amount / 100 : PLAN_INR[planKey] ?? 0,
          plan: planKey,
          status: "paid",
          source: "webhook",
          ts: now,
          paidAt: now,
        });
      }
      return NextResponse.json({ ok: true });
    }

    if (event.event === "payment.failed") {
      // Record the failure so it shows in billing history.
      const orderId = pay?.order_id;
      const subId = pay?.subscription_id;
      const { email, plan, userId } = await resolveEmailAndPlan({
        orderId,
        subscriptionId: subId,
        notes: pay?.notes ?? orderEnt?.notes,
      });
      const target =
        (userId ? await getUserById(userId) : null) ??
        (email ? await getUserByEmail(email) : undefined);
      if (target && (orderId || subId)) {
        await upsertPayment({
          orderId: orderId ?? subId!,
          paymentId: pay?.id,
          subscriptionId: subId,
          kind: subId ? "subscription" : "one_time",
          userId: target.id,
          email: target.email,
          amountInr: pay?.amount ? pay.amount / 100 : PLAN_INR[plan ?? ""] ?? 0,
          plan: plan ?? "pro",
          status: "failed",
          source: "webhook",
          ts: now,
        });
      }
      return NextResponse.json({ ok: true });
    }
  } catch {
    // Never fail the webhook on downstream errors — Razorpay retries.
  }

  return NextResponse.json({ ok: true });
}
