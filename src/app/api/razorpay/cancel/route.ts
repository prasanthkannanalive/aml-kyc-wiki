import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { cancelSubscription, razorpayEnabled } from "@/lib/razorpay";
import { getPayments } from "@/lib/db";

export async function POST() {
  if (!razorpayEnabled()) {
    return NextResponse.json({ error: "Payments not configured." }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  const payments = await getPayments(user.id);
  const sub = payments.find(
    (p) => p.kind === "subscription" && p.status === "paid" && p.subscriptionId
  );
  if (!sub?.subscriptionId) {
    return NextResponse.json({ error: "No active subscription found." }, { status: 404 });
  }
  const ok = await cancelSubscription(sub.subscriptionId);
  if (!ok) {
    return NextResponse.json({ error: "Cancel failed — try again or contact support." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
