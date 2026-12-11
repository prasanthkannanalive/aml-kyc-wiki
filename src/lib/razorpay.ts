import crypto from "crypto";

const API = "https://api.razorpay.com/v1";

export function razorpayEnabled(): boolean {
  return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function authHeader(): string {
  return `Basic ${Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  ).toString("base64")}`;
}

export interface RazorpayOrder {
  id: string;
  amount: number; // paise
  currency: string;
  receipt?: string;
  status?: string; // created | attempted | paid
  notes?: Record<string, string>;
}

export async function createOrder(opts: {
  amountInr: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<RazorpayOrder> {
  const res = await fetch(`${API}/orders`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: Math.round(opts.amountInr * 100),
      currency: "INR",
      receipt: opts.receipt.slice(0, 40),
      notes: opts.notes,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.description ?? "Razorpay order creation failed");
  }
  return data as RazorpayOrder;
}

export async function getOrder(orderId: string): Promise<RazorpayOrder | null> {
  const res = await fetch(`${API}/orders/${orderId}`, {
    headers: { Authorization: authHeader() },
  });
  if (!res.ok) return null;
  return (await res.json()) as RazorpayOrder;
}

/** Verify the checkout.js payment signature (order_id|payment_id HMAC). */
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET ?? "")
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqual(expected, signature);
}

/** Verify an incoming webhook body against X-Razorpay-Signature. */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  return safeEqual(expected, signature);
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

/* ------------------------- subscriptions --------------------------- */

export interface RazorpayPlan {
  id: string;
  period?: string;
  interval?: number;
  item?: { name?: string; amount?: number; currency?: string };
}

export interface RazorpaySubscription {
  id: string;
  plan_id?: string;
  status?: string;
  notes?: Record<string, string>;
  /** unix seconds — next charge / period end */
  charge_at?: number;
  current_end?: number;
}

/** Create (or fetch) a recurring plan. Plans are reusable — cache the id. */
export async function createPlan(opts: {
  period: "monthly" | "yearly";
  name: string;
  amountInr: number;
}): Promise<RazorpayPlan> {
  const res = await fetch(`${API}/plans`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      period: opts.period,
      interval: 1,
      item: {
        name: opts.name,
        amount: Math.round(opts.amountInr * 100),
        currency: "INR",
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.description ?? "Razorpay plan creation failed");
  }
  return data as RazorpayPlan;
}

export async function getPlan(planId: string): Promise<RazorpayPlan | null> {
  const res = await fetch(`${API}/plans/${planId}`, {
    headers: { Authorization: authHeader() },
  });
  if (!res.ok) return null;
  return (await res.json()) as RazorpayPlan;
}

export async function createSubscription(opts: {
  planId: string;
  totalCount: number;
  notes: Record<string, string>;
}): Promise<RazorpaySubscription> {
  const res = await fetch(`${API}/subscriptions`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      plan_id: opts.planId,
      total_count: opts.totalCount,
      quantity: 1,
      customer_notify: 1,
      notes: opts.notes,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data?.error?.description ?? "Razorpay subscription creation failed"
    );
  }
  return data as RazorpaySubscription;
}

export async function getSubscription(
  subscriptionId: string
): Promise<RazorpaySubscription | null> {
  const res = await fetch(`${API}/subscriptions/${subscriptionId}`, {
    headers: { Authorization: authHeader() },
  });
  if (!res.ok) return null;
  return (await res.json()) as RazorpaySubscription;
}

/** Verify checkout.js subscription signature (payment_id|subscription_id HMAC). */
export function verifySubscriptionSignature(
  paymentId: string,
  subscriptionId: string,
  signature: string
): boolean {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET ?? "")
    .update(`${paymentId}|${subscriptionId}`)
    .digest("hex");
  return safeEqual(expected, signature);
}

/** Cancel a subscription at the end of the current billing cycle. */
export async function cancelSubscription(subscriptionId: string): Promise<boolean> {
  const res = await fetch(`${API}/subscriptions/${subscriptionId}/cancel`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ cancel_at_cycle_end: 1 }),
  });
  return res.ok;
}
