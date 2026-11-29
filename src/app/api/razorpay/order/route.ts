import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  createPlan,
  createSubscription,
  razorpayEnabled,
} from "@/lib/razorpay";
import { getStoredPlanId, storePlanId, upsertPayment } from "@/lib/db";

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
    // Reuse the cached Razorpay plan for this billing period.
    let planId = await getStoredPlanId(p.period);
    if (!planId) {
      const created = await createPlan({
        period: p.period,
        name: `AML/KYC Wiki Pro ${p.period}`,
        amountInr: p.inr,
      });
      planId = created.id;
      await storePlanId(p.period, planId);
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
      amountInr: p.inr,
      plan,
      status: "created",
      source: "checkout",
      ts: new Date().toISOString(),
    });

    return NextResponse.json({
      subscriptionId: sub.id,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      plan,
      amountInr: p.inr,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Subscription failed." },
      { status: 502 }
    );
  }
}
