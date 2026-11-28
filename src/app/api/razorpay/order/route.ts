import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createOrder, razorpayEnabled } from "@/lib/razorpay";

const PLANS: Record<string, { inr: number; label: string }> = {
  monthly: { inr: 999, label: "Pro monthly" },
  yearly: { inr: 7999, label: "Pro yearly" },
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
    const order = await createOrder({
      amountInr: p.inr,
      receipt: `pro-${plan}-${user.id.slice(0, 8)}`,
      notes: { email: user.email, plan, userId: user.id },
    });
    return NextResponse.json({
      orderId: order.id,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      plan,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Order failed." },
      { status: 502 }
    );
  }
}
