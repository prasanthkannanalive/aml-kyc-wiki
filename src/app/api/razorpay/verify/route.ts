import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getOrder, verifyPaymentSignature } from "@/lib/razorpay";
import { setUserPlan, upsertPayment } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to subscribe." }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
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
  if (order?.notes?.email && order.notes.email.toLowerCase() !== user.email.toLowerCase()) {
    return NextResponse.json({ error: "Order mismatch." }, { status: 403 });
  }
  await setUserPlan(user.id, "pro");
  await upsertPayment({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    userId: user.id,
    email: user.email,
    amountInr: order?.amount ? order.amount / 100 : 0,
    plan: order?.notes?.plan ?? "pro",
    status: "paid",
    source: "checkout",
    ts: new Date().toISOString(),
    paidAt: new Date().toISOString(),
  });
  return NextResponse.json({ ok: true });
}
