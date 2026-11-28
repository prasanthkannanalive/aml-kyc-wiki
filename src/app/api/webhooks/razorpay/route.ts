import { NextResponse } from "next/server";
import { getOrder, verifyWebhookSignature } from "@/lib/razorpay";
import { getUserByEmail, setUserPlan } from "@/lib/db";

export const dynamic = "force-dynamic";

interface WebhookPayload {
  event?: string;
  payload?: {
    payment?: { entity?: { order_id?: string; notes?: Record<string, string> } };
    order?: { entity?: { id?: string; notes?: Record<string, string> } };
  };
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

  // Activate Pro on successful payment capture or paid order.
  if (event.event === "payment.captured" || event.event === "order.paid") {
    try {
      const orderId =
        event.payload?.payment?.entity?.order_id ??
        event.payload?.order?.entity?.id;
      let email =
        event.payload?.payment?.entity?.notes?.email ??
        event.payload?.order?.entity?.notes?.email;
      // Payment entities don't always carry order notes — fetch the order.
      if (!email && orderId) {
        const order = await getOrder(orderId);
        email = order?.notes?.email;
      }
      if (email) {
        const user = await getUserByEmail(email);
        if (user) await setUserPlan(user.id, "pro");
      }
    } catch {
      // Never fail the webhook on downstream errors — Razorpay retries.
    }
  }

  return NextResponse.json({ ok: true });
}
