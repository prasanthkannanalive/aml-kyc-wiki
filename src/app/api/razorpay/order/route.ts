import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  createPlan,
  createSubscription,
  razorpayEnabled,
} from "@/lib/razorpay";
import { getStoredPlanId, storePlanId, upsertPayment } from "@/lib/db";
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
  const { plan } = (await req.json().catch(() => ({}))) as { plan?: string };
  const p = plan ? PLANS[plan] : undefined;
  if (!plan || !p) {
    return NextResponse.json({ error: "Unknown plan." }, { status: 400 });
  }
  try {
    // Best available discount: 50% milestone vs. account promo code.
    const pct = await getCoveragePct(user.id);
    const milestone = pct >= DISCOUNT_THRESHOLD_PCT ? 50 : 0;
    const discountPct = Math.max(milestone, user.discountPct ?? 0);
    const discounted = discountPct > 0;
    const amountInr = discounted ? p.inr * (1 - discountPct / 100) : p.inr;
    const planKey = discounted ? `${p.period}-d${discountPct}` : p.period;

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
      totalCount: p.totalCount,
      notes: { email: user.email, plan, userId: user.id },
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
