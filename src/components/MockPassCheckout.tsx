"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

function loadCheckout(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load Razorpay checkout."));
    document.head.appendChild(s);
  });
}

/** One-time ₹299 / 30-day unlock for all certification mocks. */
export default function MockPassCheckout() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const pay = async () => {
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "mockpass30" }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setMsg("Sign in first to buy the Mock Pass.");
        return;
      }
      if (!res.ok || !j?.orderId) {
        setMsg(j?.error ?? "Checkout isn't available right now.");
        return;
      }
      await loadCheckout();
      const rzp = new window.Razorpay!({
        key: j.keyId,
        order_id: j.orderId,
        name: "AML/KYC Wiki",
        description: "Mock Pass — all cert mocks, 30 days, one-time",
        theme: { color: "#34d399" },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const v = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          const vj = await v.json().catch(() => ({}));
          if (v.ok && vj?.ok) {
            setMsg("Payment successful — Mock Pass activated for 30 days!");
            router.refresh();
          } else {
            setMsg(vj?.error ?? "Payment received but activation failed — contact support.");
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.open();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Checkout failed.");
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-ink">Mock Pass — ₹299</p>
          <p className="mt-0.5 text-xs text-muted">
            All certification mocks for 30 days. One-time, no auto-renewal.
          </p>
        </div>
        <button
          onClick={pay}
          disabled={busy}
          className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
        >
          {busy ? "Opening checkout…" : "Unlock mocks — ₹299"}
        </button>
      </div>
      {msg && <p className="mt-2 text-xs text-muted">{msg}</p>}
    </div>
  );
}
