"use client";

import { useState } from "react";

export default function ReferralPromoEditor({
  current,
  referrals,
}: {
  current: { active: boolean; discountPct: number; endsAt?: string } | null;
  referrals: number;
}) {
  const [pct, setPct] = useState(String(current?.discountPct ?? 50));
  const [endsAt, setEndsAt] = useState(
    current?.endsAt ? current.endsAt.slice(0, 10) : ""
  );
  const [active, setActive] = useState(current?.active ?? false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setReferralPromo",
          active,
          discountPct: Number(pct),
          endsAt: endsAt || undefined,
        }),
      });
      const d = await r.json();
      setMsg(d?.ok ? "Saved — live immediately." : (d?.error ?? "Failed"));
    } catch {
      setMsg("Network error");
    } finally {
      setBusy(false);
    }
  };

  const expired =
    current?.endsAt && new Date(current.endsAt).getTime() < Date.now();

  return (
    <div className="mt-2 rounded-xl border border-line bg-surface-2/60 p-3">
      <label className="flex items-center gap-2 text-xs font-semibold text-body">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="h-3.5 w-3.5 accent-emerald-400"
        />
        Referral promo {active ? "(LIVE — both sides get discount)" : "(off)"}
        {expired && <span className="text-[10px] font-normal text-red-300">offer window ended</span>}
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-muted">Both sides get</span>
        <input
          value={pct}
          onChange={(e) => setPct(e.target.value.replace(/\D/g, "").slice(0, 2))}
          className="w-14 rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs text-ink outline-none focus:border-emerald-400/50"
        />
        <span className="text-[11px] text-muted">% off first Pro cycle</span>
        <label className="flex items-center gap-1.5 text-[11px] text-muted">
          Ends
          <input
            type="date"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
            className="rounded-md border border-line bg-surface px-2 py-1 text-xs text-ink outline-none focus:border-emerald-400/50"
          />
        </label>
        <button
          onClick={save}
          disabled={busy}
          className="rounded-md bg-emerald-400 px-3 py-1.5 text-[11px] font-bold text-emerald-950 hover:bg-emerald-300 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save promo"}
        </button>
        {msg && <span className="text-[11px] text-emerald-300">{msg}</span>}
      </div>
      <p className="mt-2 text-[10px] leading-4 text-faint">
        {referrals} account{referrals === 1 ? "" : "s"} joined via referral so
        far. Discount applies to the <strong>first billing cycle only</strong>,
        then reverts to full price automatically. Works with ?ref= links, the
        profile invite card and email + OAuth signups. Set an end date for a
        launch-window offer — attribution stops after it.
      </p>
    </div>
  );
}
