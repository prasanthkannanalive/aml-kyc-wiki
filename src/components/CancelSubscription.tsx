"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelSubscription() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const cancel = async () => {
    if (busy) return;
    if (!window.confirm("Cancel your Pro subscription? Access continues until the end of the paid period.")) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/razorpay/cancel", { method: "POST" });
      const j = await res.json().catch(() => ({}));
      setMsg(res.ok && j?.ok ? "Subscription cancelled — Pro stays active until the period ends." : (j?.error ?? "Cancel failed."));
      if (res.ok) router.refresh();
    } catch {
      setMsg("Network error — try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex items-center gap-2">
      <button
        onClick={cancel}
        disabled={busy}
        className="rounded-lg border border-red-400/40 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-400/10 disabled:opacity-40"
      >
        {busy ? "Cancelling…" : "Cancel subscription"}
      </button>
      {msg && <span className="text-[11px] text-muted">{msg}</span>}
    </span>
  );
}
