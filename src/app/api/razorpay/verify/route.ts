import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getOrder,
  getPlan,
  getSubscription,
  verifyPaymentSignature,
  verifySubscriptionSignature,
} from "@/lib/razorpay";
import { setMockUntil, setProUntil, setTeamPurchase, setUserPlan, upsertPayment } from "@/lib/db";

const PLAN_INR: Record<string, number> = { monthly: 999, yearly: 7999, sprint30: 599, mockpass30: 299 };

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to subscribe." }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    razorpay_subscription_id?: string;
  };
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    razorpay_subscription_id,
  } = body;
  if (!razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
  }

  const now = new Date().toISOString();

  if (razorpay_subscription_id) {
    // Subscription checkout — signature covers payment_id|subscription_id.
    if (
      !verifySubscriptionSignature(
        razorpay_payment_id,
        razorpay_subscription_id,
        razorpay_signature
      )
    ) {
      return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    }
    const sub = await getSubscription(razorpay_subscription_id);
    // Never grant on a failed fetch — the webhook will activate the plan
    // once Razorpay confirms state. A valid signature alone isn't enough
    // if we can't confirm the subscription's status/ownership.
    if (!sub) {
      return NextResponse.json(
        { error: "Could not verify subscription — try again." },
        { status: 502 }
      );
    }
    if (["halted", "cancelled", "completed", "expired"].includes(sub.status ?? "")) {
      return NextResponse.json(
        { error: "Subscription is not active." },
        { status: 400 }
      );
    }
    if (sub.notes?.email && sub.notes.email.toLowerCase() !== user.email.toLowerCase()) {
      return NextResponse.json({ error: "Subscription mismatch." }, { status: 403 });
    }
    if (sub.notes?.userId && sub.notes.userId !== user.id) {
      return NextResponse.json({ error: "Subscription mismatch." }, { status: 403 });
    }
    const planKey = sub?.notes?.plan ?? "monthly";
    const untilTs = sub?.charge_at ?? sub?.current_end;
    const until = untilTs
      ? new Date(untilTs * 1000).toISOString()
      : new Date(Date.now() + (planKey === "yearly" ? 365 : 30) * 864e5).toISOString();
    await setProUntil(user.id, until);
    // Record the actual charged amount (may be milestone-discounted).
    const plan = sub?.plan_id ? await getPlan(sub.plan_id) : null;
    const chargedInr = plan?.item?.amount ? plan.item.amount / 100 : (PLAN_INR[planKey] ?? 999);
    await upsertPayment({
      orderId: razorpay_subscription_id,
      paymentId: razorpay_payment_id,
      subscriptionId: razorpay_subscription_id,
      kind: "subscription",
      userId: user.id,
      email: user.email,
      amountInr: chargedInr,
      plan: planKey,
      status: "paid",
      source: "checkout",
      discount:
        chargedInr < (PLAN_INR[planKey] ?? 999)
          ? `discount-${Math.round((1 - chargedInr / (PLAN_INR[planKey] ?? 999)) * 100)}`
          : undefined,
      ts: now,
      paidAt: now,
    });
    return NextResponse.json({ ok: true });
  }

  // One-time order checkout — signature covers order_id|payment_id.
  if (!razorpay_order_id) {
    return NextResponse.json({ error: "Missing order details." }, { status: 400 });
  }
  if (
    !verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    )
  ) {
    return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
  }
  // Confirm the order belongs to this user before activating Pro.
  const order = await getOrder(razorpay_order_id);
  if (!order) {
    return NextResponse.json(
      { error: "Could not verify order — try again." },
      { status: 502 }
    );
  }
  if (order.status !== "paid") {
    return NextResponse.json({ error: "Order is not paid." }, { status: 400 });
  }
  if (order.notes?.email && order.notes.email.toLowerCase() !== user.email.toLowerCase()) {
    return NextResponse.json({ error: "Order mismatch." }, { status: 403 });
  }
  if (order.notes?.userId && order.notes.userId !== user.id) {
    return NextResponse.json({ error: "Order mismatch." }, { status: 403 });
  }
  const orderPlan = order?.notes?.plan ?? "pro";
  if (orderPlan === "team") {
    const seats = Math.max(1, Math.floor(Number(order?.notes?.seats) || 5));
    await setTeamPurchase(user.id, seats);
  } else if (orderPlan === "sprint30") {
    await setProUntil(user.id, new Date(Date.now() + 30 * 864e5).toISOString());
  } else if (orderPlan === "mockpass30") {
    await setMockUntil(user.id, new Date(Date.now() + 30 * 864e5).toISOString());
  } else {
    await setUserPlan(user.id, "pro");
  }
  await upsertPayment({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    userId: user.id,
    email: user.email,
    amountInr: order?.amount ? order.amount / 100 : 0,
    plan: orderPlan === "team" ? `team-${order?.notes?.seats ?? "?"}seats` : orderPlan,
    kind: "one_time",
    status: "paid",
    source: "checkout",
    ts: now,
    paidAt: now,
  });
  return NextResponse.json({ ok: true });
}
