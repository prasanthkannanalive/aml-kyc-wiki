import { NextResponse } from "next/server";
import { getOrder, verifyWebhookSignature } from "@/lib/razorpay";
import { getUserByEmail, setUserPlan, upsertPayment } from "@/lib/db";

export const dynamic = "force-dynamic";

interface WebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        notes?: Record<string, string>;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount?: number;
        notes?: Record<string, string>;
      };
    };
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
      const payEntity = event.payload?.payment?.entity;
      const orderEntity = event.payload?.order?.entity;
      const orderId = payEntity?.order_id ?? orderEntity?.id;
      let email =
        payEntity?.notes?.email ?? orderEntity?.notes?.email;
      // Payment entities don't always carry order notes — fetch the order.
      let order = null;
      if (orderId) {
        order = await getOrder(orderId);
        email = email ?? order?.notes?.email;
      }
      if (email) {
        const user = await getUserByEmail(email);
        if (user) {
          await setUserPlan(user.id, "pro");
          const amountPaise =
            payEntity?.amount ?? orderEntity?.amount ?? order?.amount ?? 0;
          await upsertPayment({
            orderId: orderId ?? `wh-${Date.now()}`,
            paymentId: payEntity?.id,
            userId: user.id,
            email: user.email,
            amountInr: amountPaise / 100,
            plan:
              order?.notes?.plan ?? orderEntity?.notes?.plan ?? "pro",
            status: "paid",
            source: "webhook",
            ts: new Date().toISOString(),
            paidAt: new Date().toISOString(),
          });
        }
      }
    } catch {
      // Never fail the webhook on downstream errors — Razorpay retries.
    }
  }

  return NextResponse.json({ ok: true });
}
