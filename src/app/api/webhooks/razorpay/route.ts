import { NextResponse } from "next/server";
import {
  getOrder,
  getSubscription,
  verifyWebhookSignature,
} from "@/lib/razorpay";
import {
  clearUserDiscount,
  clearUserPlan,
  findPaymentByPaymentId,
  getUserByEmail,
  getUserById,
  revokeUserAccess,
  setMockUntil,
  setProUntil,
  setTeamPurchase,
  setUserPlan,
  upsertPayment,
} from "@/lib/db";

export const dynamic = "force-dynamic";

const PLAN_INR: Record<string, number> = {
  monthly: 999,
  yearly: 7999,
  sprint30: 599,
  mockpass30: 299,
};

/** Best-guess access end for a subscription: charge_at/current_end, else +1 period. */
function subPeriodEnd(sub: Entity | undefined, planKey: string, from = Date.now()): string {
  const ts = sub?.charge_at ?? sub?.current_end;
  if (ts) return new Date(ts * 1000).toISOString();
  const days = planKey === "yearly" ? 365 : 30;
  return new Date(from + days * 864e5).toISOString();
}

interface Entity {
  id?: string;
  order_id?: string;
  subscription_id?: string;
  payment_id?: string;
  amount?: number;
  plan_id?: string;
  notes?: Record<string, string>;
  /** unix seconds — next charge / period end for subscriptions */
  charge_at?: number;
  current_end?: number;
}

interface WebhookPayload {
  event?: string;
  payload?: {
    payment?: { entity?: Entity };
    order?: { entity?: Entity };
    subscription?: { entity?: Entity };
    refund?: { entity?: Entity };
    dispute?: { entity?: { payment_id?: string; amount?: number } };
  };
}

async function resolveEmailAndPlan(opts: {
  orderId?: string;
  subscriptionId?: string;
  notes?: Record<string, string>;
}): Promise<{ email?: string; plan?: string; userId?: string; seats?: string }> {
  let email = opts.notes?.email;
  let plan = opts.notes?.plan;
  let userId = opts.notes?.userId;
  let seats = opts.notes?.seats;
  if ((!email || !plan) && opts.subscriptionId) {
    const sub = await getSubscription(opts.subscriptionId);
    email = email ?? sub?.notes?.email;
    plan = plan ?? sub?.notes?.plan;
    userId = userId ?? sub?.notes?.userId;
    seats = seats ?? sub?.notes?.seats;
  }
  if (!email && opts.orderId) {
    const order = await getOrder(opts.orderId);
    email = email ?? order?.notes?.email;
    plan = plan ?? order?.notes?.plan;
    userId = userId ?? order?.notes?.userId;
    seats = seats ?? order?.notes?.seats;
  }
  return { email, plan, userId, seats };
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
        const planKey = plan ?? "monthly";
        await setProUntil(target.id, subPeriodEnd(subEnt, planKey));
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

    if (
      event.event === "subscription.cancelled" ||
      event.event === "subscription.completed" ||
      event.event === "subscription.paused"
    ) {
      // Access continues until the paid period ends, then expires automatically.
      const subId = subEnt?.id;
      if (subId) {
        const { email, plan, userId } = await resolveEmailAndPlan({
          subscriptionId: subId,
          notes: subEnt?.notes,
        });
        const target =
          (userId ? await getUserById(userId) : null) ??
          (email ? await getUserByEmail(email) : undefined);
        if (target) {
          await setProUntil(target.id, subPeriodEnd(subEnt, plan ?? "monthly"));
          // First-cycle-only discount codes end with the subscription —
          // clear the account discount so the next sub is full price.
          if (subEnt?.notes?.discountCode) {
            await clearUserDiscount(target.id);
          }
        }
      }
      return NextResponse.json({ ok: true });
    }

    /* ---- payment outcomes ---- */
    if (event.event === "payment.captured" || event.event === "order.paid") {
      const orderId = pay?.order_id ?? orderEnt?.id;
      const subId = pay?.subscription_id;
      const { email, plan, userId, seats } = await resolveEmailAndPlan({
        orderId,
        subscriptionId: subId,
        notes: pay?.notes ?? orderEnt?.notes,
      });
      const target =
        (userId ? await getUserById(userId) : null) ??
        (email ? await getUserByEmail(email) : undefined);
      if (target) {
        if (plan === "team") {
          await setTeamPurchase(
            target.id,
            Math.max(1, Math.floor(Number(seats) || 5))
          );
        } else if (plan === "sprint30") {
          await setProUntil(
            target.id,
            new Date(Date.now() + 30 * 864e5).toISOString()
          );
        } else if (plan === "mockpass30") {
          await setMockUntil(
            target.id,
            new Date(Date.now() + 30 * 864e5).toISOString()
          );
        } else {
          await setUserPlan(target.id, "pro");
        }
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

    /* ---- refunds & chargebacks: revoke access ---- */
    if (event.event === "refund.processed") {
      const refund = event.payload?.refund?.entity;
      const paymentId = refund?.payment_id;
      if (paymentId) {
        const rec = await findPaymentByPaymentId(paymentId);
        // Only a full refund revokes — partial refunds keep access.
        const isFull =
          !rec ||
          !refund?.amount ||
          refund.amount >= Math.round(rec.amountInr * 100);
        if (rec?.userId && isFull) {
          await revokeUserAccess(rec.userId);
          await upsertPayment({ ...rec, status: "refunded" });
        } else if (rec) {
          await upsertPayment({ ...rec, status: "refunded" });
        }
      }
      return NextResponse.json({ ok: true });
    }

    if (event.event === "payment.dispute.lost") {
      const paymentId =
        event.payload?.dispute?.entity?.payment_id ?? pay?.id;
      if (paymentId) {
        const rec = await findPaymentByPaymentId(paymentId);
        if (rec?.userId) {
          await revokeUserAccess(rec.userId);
          await upsertPayment({ ...rec, status: "refunded" });
        }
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
