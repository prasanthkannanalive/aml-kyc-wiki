import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createOrder, createPlan, createSubscription, razorpayEnabled } from "@/lib/razorpay";
import {
  foundingDiscountPct,
  getDiscountByCode,
  getStoredPlanId,
  storePlanId,
  upsertPayment,
} from "@/lib/db";
import { getCoveragePct } from "@/lib/coverage";

/** Coverage % at which the milestone discount unlocks. */
const DISCOUNT_THRESHOLD_PCT = 10;

const PLANS: Record<
  string,
  { inr: number; label: string; period: "monthly" | "yearly"; totalCount: number }
> = {
  monthly: { inr: 999, label: "Pro monthly", period: "monthly", totalCount: 120 },
  yearly: { inr: 7999, label: "Pro yearly", period: "yearly", totalCount: 10 },
};

const TEAM_SEAT_INR = 4999;
const TEAM_MIN_SEATS = 5;
const TEAM_MAX_SEATS = 500;
const SPRINT_INR = 599;
const SPRINT_DAYS = 30;
const MOCKPASS_INR = 299;
const MOCKPASS_DAYS = 30;

export async function POST(req: Request) {
  if (!razorpayEnabled()) {
    return NextResponse.json(
      { error: "Card payments aren't configured yet." },
      { status: 503 }
    );
  }
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to subscribe." }, { status: 401 });
  }
  const { plan, seats } = (await req.json().catch(() => ({}))) as {
    plan?: string;
    seats?: number;
  };

  /* ---- Sprint pass: one-time 30-day Pro, fixed price ---- */
  if (plan === "sprint30") {
    try {
      const order = await createOrder({
        amountInr: SPRINT_INR,
        receipt: `sprint-${user.id.slice(0, 8)}-${Date.now()}`,
        notes: {
          email: user.email,
          plan: "sprint30",
          userId: user.id,
        },
      });
      await upsertPayment({
        orderId: order.id,
        kind: "one_time",
        userId: user.id,
        email: user.email,
        amountInr: SPRINT_INR,
        plan: "sprint30",
        status: "created",
        source: "checkout",
        ts: new Date().toISOString(),
      });
      return NextResponse.json({
        orderId: order.id,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        plan: "sprint30",
        amountInr: SPRINT_INR,
        days: SPRINT_DAYS,
      });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Order failed." },
        { status: 502 }
      );
    }
  }

  /* ---- Mock Pass: one-time 30-day cert-mock unlock ---- */
  if (plan === "mockpass30") {
    try {
      const order = await createOrder({
        amountInr: MOCKPASS_INR,
        receipt: `mockpass-${user.id.slice(0, 8)}-${Date.now()}`,
        notes: {
          email: user.email,
          plan: "mockpass30",
          userId: user.id,
        },
      });
      await upsertPayment({
        orderId: order.id,
        kind: "one_time",
        userId: user.id,
        email: user.email,
        amountInr: MOCKPASS_INR,
        plan: "mockpass30",
        status: "created",
        source: "checkout",
        ts: new Date().toISOString(),
      });
      return NextResponse.json({
        orderId: order.id,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        plan: "mockpass30",
        amountInr: MOCKPASS_INR,
        days: MOCKPASS_DAYS,
      });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Order failed." },
        { status: 502 }
      );
    }
  }

  /* ---- Team checkout: one-time annual order, per-seat pricing ---- */
  if (plan === "team") {
    const n = Math.min(
      TEAM_MAX_SEATS,
      Math.max(TEAM_MIN_SEATS, Math.floor(seats ?? TEAM_MIN_SEATS))
    );
    const amountInr = TEAM_SEAT_INR * n;
    try {
      const order = await createOrder({
        amountInr,
        receipt: `team-${user.id.slice(0, 8)}-${Date.now()}`,
        notes: {
          email: user.email,
          plan: "team",
          seats: String(n),
          userId: user.id,
        },
      });
      await upsertPayment({
        orderId: order.id,
        kind: "one_time",
        userId: user.id,
        email: user.email,
        amountInr,
        plan: `team-${n}seats`,
        status: "created",
        source: "checkout",
        ts: new Date().toISOString(),
      });
      return NextResponse.json({
        orderId: order.id,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        plan: "team",
        seats: n,
        amountInr,
      });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Order failed." },
        { status: 502 }
      );
    }
  }

  const p = plan ? PLANS[plan] : undefined;
  if (!plan || !p) {
    return NextResponse.json({ error: "Unknown plan." }, { status: 400 });
  }
  try {
    // Best available discount: milestone vs. account promo vs. founding-member.
    const pct = await getCoveragePct(user.id);
    const milestone = pct >= DISCOUNT_THRESHOLD_PCT ? 50 : 0;
    const founding = await foundingDiscountPct(user.id);
    const discountPct = Math.max(milestone, user.discountPct ?? 0, founding);
    const discounted = discountPct > 0;
    const amountInr = discounted ? p.inr * (1 - discountPct / 100) : p.inr;
    const planKey = discounted ? `${p.period}-d${discountPct}` : p.period;

    // First-cycle-only codes: single-charge subscription that completes
    // after one period; the discount is cleared when it completes.
    const codeRec = user.discountCode
      ? await getDiscountByCode(user.discountCode)
      : null;
    const codeWins = !!codeRec && (user.discountPct ?? 0) > milestone;
    const firstCycleOnly = !!(codeWins && codeRec?.firstCycleOnly);
    const totalCount = firstCycleOnly ? 1 : p.totalCount;

    // Reuse the cached Razorpay plan for this billing period + discount tier.
    let planId = await getStoredPlanId(planKey);
    if (!planId) {
      const created = await createPlan({
        period: p.period,
        name: `AML/KYC Wiki Pro ${p.period}${discounted ? ` (${discountPct}% off)` : ""}`,
        amountInr,
      });
      planId = created.id;
      await storePlanId(planKey, planId);
    }

    const sub = await createSubscription({
      planId,
      totalCount,
      notes: {
        email: user.email,
        plan,
        userId: user.id,
        ...(firstCycleOnly ? { discountCode: user.discountCode ?? "" } : {}),
      },
    });

    await upsertPayment({
      orderId: sub.id,
      subscriptionId: sub.id,
      kind: "subscription",
      userId: user.id,
      email: user.email,
      amountInr,
      plan,
      status: "created",
      source: "checkout",
      discount: discounted ? (user.discountCode ?? `milestone-${discountPct}`) : undefined,
      ts: new Date().toISOString(),
    });

    return NextResponse.json({
      subscriptionId: sub.id,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      plan,
      amountInr,
      discountPct,
      coveragePct: pct,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Subscription failed." },
      { status: 502 }
    );
  }
}
