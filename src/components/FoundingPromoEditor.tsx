"use client";

import { useState } from "react";

export default function FoundingPromoEditor({
  current,
}: {
  current: { active: boolean; limit: number; discountPct: number } | null;
}) {
  const [limit, setLimit] = useState(String(current?.limit ?? 100));
  const [pct, setPct] = useState(String(current?.discountPct ?? 50));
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
          action: "setFoundingPromo",
          active,
          limit: Number(limit),
          discountPct: Number(pct),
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

  return (
    <div className="mt-2 rounded-xl border border-line bg-surface-2/60 p-3">
      <label className="flex items-center gap-2 text-xs font-semibold text-body">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="h-3.5 w-3.5 accent-emerald-400"
        />
        Founding-member promo {active ? "(LIVE — auto-discount at checkout)" : "(off)"}
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 text-[11px] text-muted">
          First
          <input
            value={limit}
            onChange={(e) => setLimit(e.target.value.replace(/\D/g, ""))}
            className="w-16 rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs text-ink outline-none focus:border-emerald-400/50"
          />
          signups get
        </label>
        <input
          value={pct}
          onChange={(e) => setPct(e.target.value.replace(/\D/g, "").slice(0, 2))}
          className="w-14 rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs text-ink outline-none focus:border-emerald-400/50"
        />
        <span className="text-[11px] text-muted">% off Pro, auto-applied at checkout</span>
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
        Eligibility = signup ordinal ≤ limit (computed live from the users
        table). Stacks with nothing — checkout takes the best of milestone /
        promo-code / founding discounts. Turn off anytime; users who already
        bought keep their plan.
      </p>
    </div>
  );
}
