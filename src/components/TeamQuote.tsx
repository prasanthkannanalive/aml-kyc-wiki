"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const PER_SEAT_INR = 4999;
const MIN_SEATS = 5;
const MAX_SEATS = 500;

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

export default function TeamQuote() {
  const router = useRouter();
  const [seats, setSeats] = useState(10);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const n = Math.max(seats, MIN_SEATS);
  const total = n * PER_SEAT_INR;

  const pay = async () => {
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "team", seats: n }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setMsg("Sign in first — team plans attach to your account.");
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
        description: `Team plan — ${n} seats/year`,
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
            setMsg("Payment successful — Team plan activated!");
            router.refresh();
          } else {
            setMsg(vj?.error ?? "Payment received but activation failed — contact support.");
          }
          setBusy(false);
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
    <div
      id="team-pricing"
      className="mt-4 scroll-mt-24 rounded-xl border border-line bg-surface/60 p-4"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        Team / cohort pricing
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-muted">
          Seats
          <input
            type="number"
            min={MIN_SEATS}
            max={MAX_SEATS}
            value={seats}
            onChange={(e) =>
              setSeats(Math.max(MIN_SEATS, Math.min(MAX_SEATS, Number(e.target.value) || MIN_SEATS)))
            }
            className="w-20 rounded-lg border border-line bg-background/60 px-2 py-1.5 text-center font-mono text-sm text-ink"
          />
        </label>
        <span className="text-sm text-muted">
          × ₹{PER_SEAT_INR.toLocaleString("en-IN")}/seat/yr ={" "}
          <span className="font-bold text-emerald-300">
            ₹{total.toLocaleString("en-IN")}/yr
          </span>
        </span>
      </div>
      <p className="mt-2 text-[11px] text-faint">
        Min {MIN_SEATS} seats · includes cohort dashboard, custom SOP scenarios &
        priority onboarding. Annual billing, UPI/cards/netbanking via Razorpay.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          onClick={pay}
          disabled={busy}
          className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
        >
          {busy ? "Opening checkout…" : `Pay ₹${total.toLocaleString("en-IN")} for ${n} seats →`}
        </button>
        <Link
          href={`/contact?topic=team-demo&seats=${n}`}
          className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
        >
          or request a custom quote →
        </Link>
      </div>
      {msg && (
        <p className={`mt-2 text-xs ${msg.includes("success") ? "text-emerald-300" : "text-red-400"}`}>
          {msg}
        </p>
      )}
    </div>
  );
}
