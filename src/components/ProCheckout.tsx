"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Set to the owner's UPI ID (e.g. name@okhdfcbank) to enable India payments.
const UPI_ID = "";
const UPI_MONTHLY_INR = 999;
const UPI_YEARLY_INR = 7999;

function upiLink(amountInr: number) {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: "AML/KYC Wiki Pro",
    am: String(amountInr),
    cu: "INR",
    tn: `Pro ${amountInr === UPI_MONTHLY_INR ? "monthly" : "yearly"}`,
  });
  return `upi://pay?${params.toString()}`;
}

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

function inr(n: number): string {
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export default function ProCheckout({
  discountEligible = false,
  coveragePct = 0,
  accountDiscountPct = 0,
}: {
  discountEligible?: boolean;
  coveragePct?: number;
  accountDiscountPct?: number;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [state, setState] = useState<
    "idle" | "busy" | "done" | "error" | "auth"
  >("idle");
  const [msg, setMsg] = useState("");
  const [payBusy, setPayBusy] = useState<string | null>(null);
  const [payMsg, setPayMsg] = useState("");
  const [dcode, setDcode] = useState("");
  const [dState, setDState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [dMsg, setDMsg] = useState("");
  const [paidOk, setPaidOk] = useState(false);

  const effPct = Math.max(discountEligible ? 50 : 0, accountDiscountPct);
  const price = (base: number) => inr(base * (1 - effPct / 100));

  const redeemDiscount = async () => {
    if (!dcode.trim() || dState === "busy") return;
    setDState("busy");
    setDMsg("");
    try {
      const res = await fetch("/api/discount/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: dcode }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setDState("error");
        setDMsg("Sign in first to apply a discount code.");
        return;
      }
      if (!j?.ok) {
        setDState("error");
        setDMsg(j?.error ?? "Invalid or expired code.");
        return;
      }
      setDState("done");
      setDMsg(`${j.pct}% discount applied — prices updated below.`);
      router.refresh();
    } catch {
      setDState("error");
      setDMsg("Network error — try again.");
    }
  };

  const redeem = async () => {
    if (!code.trim() || state === "busy") return;
    setState("busy");
    setMsg("");
    try {
      const res = await fetch("/api/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const j = await res.json();
      if (res.status === 401) {
        setState("auth");
        setMsg("Sign in first — codes attach to your account.");
        return;
      }
      if (!j?.ok) {
        setState("error");
        setMsg(j?.error ?? "Redemption failed — check the code.");
        return;
      }
      setState("done");
      setMsg("Pro activated — welcome aboard.");
      router.refresh();
    } catch {
      setState("error");
      setMsg("Network error — try again.");
    }
  };

  const trackCheckout = (plan: string) => {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "checkout", id: plan }),
    }).catch(() => {});
  };

  const paySprint = async () => {
    if (payBusy) return;
    trackCheckout("sprint30");
    setPayBusy("sprint30");
    setPayMsg("");
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "sprint30" }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setPayMsg("Sign in first to buy the sprint pass.");
        return;
      }
      if (!res.ok || !j?.orderId) {
        setPayMsg(j?.error ?? "Checkout isn't available right now.");
        return;
      }
      await loadCheckout();
      const rzp = new window.Razorpay!({
        key: j.keyId,
        order_id: j.orderId,
        name: "AML/KYC Wiki",
        description: "30-Day Interview Sprint — one-time, no auto-renewal",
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
            setPaidOk(true);
            setPayMsg("Payment successful — 30 days of Pro activated!");
            router.refresh();
          } else {
            setPayMsg(vj?.error ?? "Payment received but activation failed — contact support.");
          }
        },
        modal: { ondismiss: () => setPayBusy(null) },
      });
      rzp.open();
    } catch (e) {
      setPayMsg(e instanceof Error ? e.message : "Checkout failed.");
      setPayBusy(null);
    }
  };

  const pay = async (plan: "monthly" | "yearly") => {
    trackCheckout(plan);
    if (payBusy) return;
    setPayBusy(plan);
    setPayMsg("");
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setPayMsg("Sign in first to subscribe.");
        return;
      }
      if (!res.ok || !j?.subscriptionId) {
        setPayMsg(j?.error ?? "Checkout isn't available right now.");
        return;
      }
      await loadCheckout();
      const rzp = new window.Razorpay!({
        key: j.keyId,
        subscription_id: j.subscriptionId,
        name: "AML/KYC Wiki",
        description: `Pro ${plan} — auto-renews`,
        theme: { color: "#34d399" },
        handler: async (resp: {
          razorpay_payment_id: string;
          razorpay_subscription_id: string;
          razorpay_signature: string;
        }) => {
          const v = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          const vj = await v.json().catch(() => ({}));
          if (v.ok && vj?.ok) {
            setPaidOk(true);
            setPayMsg("Payment successful — Pro activated!");
            router.refresh();
          } else {
            setPayMsg(vj?.error ?? "Payment received but activation failed — contact support.");
          }
        },
        modal: { ondismiss: () => setPayBusy(null) },
      });
      rzp.open();
    } catch (e) {
      setPayMsg(e instanceof Error ? e.message : "Checkout failed.");
      setPayBusy(null);
    }
  };

  return (
    <div
      id="get-pro"
      className="mt-10 scroll-mt-24 rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-400/10 to-transparent p-6 sm:p-8"
    >
      <h2 className="text-xl font-bold text-ink">Get Pro</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        Pro is <span className="font-semibold text-ink">₹999/month</span> or{" "}
        <span className="font-semibold text-ink">₹7,999/year</span> (save ~33%),
        billed as an auto-renewing subscription — cancel anytime. Pay securely by
        card, UPI, netbanking or wallet via Razorpay — Pro activates instantly on
        payment.
        {discountEligible && (
          <span className="mt-2 block rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-emerald-200">
            🎉 Milestone unlocked — you&apos;ve covered {coveragePct}% of the
            curriculum, so you get <span className="font-semibold">50% off</span>:{" "}
            {price(999)}/month or {price(7999)}/year, applied
            automatically at checkout.
          </span>
        )}
      </p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={() => pay("monthly")}
          disabled={!!payBusy}
          className="inline-flex items-center justify-center rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
        >
          {payBusy === "monthly"
            ? "Opening checkout…"
            : effPct > 0
              ? `Pay ${price(999)} monthly →`
              : "Pay ₹999 monthly →"}
        </button>
        <button
          onClick={() => pay("yearly")}
          disabled={!!payBusy}
          className="inline-flex items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-400/10 px-5 py-2.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20 disabled:opacity-50"
        >
          {payBusy === "yearly"
            ? "Opening checkout…"
            : effPct > 0
              ? `Pay ${price(7999)} yearly →`
              : "Pay ₹7,999 yearly →"}
        </button>
      </div>

      {/* one-time sprint pass — fixed 30 days, no auto-renewal */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-sky-400/30 bg-sky-400/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-ink">
            30-Day Interview Sprint — ₹599 one-time
          </p>
          <p className="mt-0.5 text-[11.5px] leading-4 text-muted">
            Full Pro access for 30 days — interview window or exam crunch.
            No auto-renewal; access simply ends.
          </p>
        </div>
        <button
          onClick={paySprint}
          disabled={!!payBusy}
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-sky-400/50 bg-sky-400/10 px-5 py-2.5 text-sm font-semibold text-sky-300 transition-colors hover:bg-sky-400/20 disabled:opacity-50"
        >
          {payBusy === "sprint30" ? "Opening checkout…" : "Start sprint — ₹599 →"}
        </button>
      </div>
      {payMsg && (
        <p className={`mt-2 text-xs ${payMsg.includes("success") ? "text-emerald-300" : "text-red-400"}`}>
          {payMsg}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input
          value={dcode}
          onChange={(e) => setDcode(e.target.value.toUpperCase())}
          placeholder="Discount code (e.g. SAVE-XXXX-XXXX)"
          maxLength={20}
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs tracking-wider text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none sm:max-w-xs"
        />
        <button
          onClick={redeemDiscount}
          disabled={dState === "busy" || !dcode.trim()}
          className="rounded-lg border border-emerald-400/40 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/10 disabled:opacity-40"
        >
          {dState === "busy" ? "Applying…" : "Apply code"}
        </button>
        {dMsg && (
          <span className={`text-xs ${dState === "done" ? "text-emerald-300" : "text-red-400"}`}>
            {dMsg}
          </span>
        )}
      </div>
      <p className="mt-2 text-[11px] text-faint">
        Secured by Razorpay · UPI, cards, netbanking &amp; wallets accepted ·
        subscriptions auto-renew until cancelled
      </p>

      {UPI_ID && (
        <div className="mt-5 rounded-xl border border-line bg-surface/60 p-4">
          <p className="text-sm font-semibold text-ink">
            Or pay directly via UPI — India
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            ₹{UPI_MONTHLY_INR.toLocaleString("en-IN")}/month or ₹
            {UPI_YEARLY_INR.toLocaleString("en-IN")}/year. Pay from any UPI app
            (GPay, PhonePe, Paytm, BHIM) to{" "}
            <span className="font-mono font-semibold text-emerald-300">
              {UPI_ID}
            </span>{" "}
            — include your account email as the note, then redeem your code
            below.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={upiLink(UPI_MONTHLY_INR)}
              className="rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              Pay ₹{UPI_MONTHLY_INR.toLocaleString("en-IN")} monthly
            </a>
            <a
              href={upiLink(UPI_YEARLY_INR)}
              className="rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              Pay ₹{UPI_YEARLY_INR.toLocaleString("en-IN")} yearly
            </a>
          </div>
        </div>
      )}

      {paidOk && (
        <div className="mt-5 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4">
          <p className="text-sm font-bold text-emerald-300">
            You&apos;re in — here&apos;s where to start
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              ["Alert Sandbox", "/sandbox", "Work mock alerts and SAR decisions"],
              ["Job Simulation", "/job-simulation", "A full scored analyst shift"],
              ["SAR Writer", "/sar-writer", "Draft FIU-quality narratives"],
              ["Mock Exams", "/exams", "Timed papers with module breakdowns"],
            ].map(([label, href, desc]) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg border border-emerald-400/25 bg-background/50 p-3 transition-colors hover:border-emerald-400/60"
              >
                <p className="text-xs font-bold text-ink">{label} →</p>
                <p className="mt-0.5 text-[11px] leading-4 text-muted">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 border-t border-line/60 pt-5">
        <p className="text-sm font-semibold text-ink">Have a code?</p>
        <p className="mt-1 text-xs text-muted">
          Redeem it on your signed-in account to activate Pro instantly.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="PRO-XXXX-XXXX"
            maxLength={13}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm tracking-wider text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none sm:max-w-xs"
          />
          <button
            onClick={redeem}
            disabled={state === "busy" || !code.trim()}
            className="rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20 disabled:opacity-40"
          >
            {state === "busy" ? "Redeeming…" : "Redeem code"}
          </button>
        </div>
        {msg && (
          <p
            className={`mt-2 text-xs ${
              state === "done" ? "text-emerald-300" : "text-red-400"
            }`}
          >
            {msg}
            {state === "auth" && (
              <>
                {" "}
                <Link href="/login" className="underline">
                  Sign in
                </Link>
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
