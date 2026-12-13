"use client";

import { useState } from "react";

/* Admin push broadcast — send a web-push notification to all subscribers,
   feedback senders, or plan segments. Optionally mints a one-off discount
   code and appends it to the message (product-launch promos). */

async function post(body: Record<string, unknown>) {
  const res = await fetch("/api/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json().catch(() => ({}));
}

const AUDIENCES = [
  { value: "all", label: "All subscribers" },
  { value: "feedback", label: "Feedback senders" },
  { value: "pro", label: "Pro / Team users" },
  { value: "free", label: "Free users" },
] as const;

export default function PushBroadcaster({
  enabled,
  reach,
}: {
  enabled: boolean;
  reach: Record<string, number>;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("/pricing");
  const [audience, setAudience] = useState<string>("all");
  const [withDiscount, setWithDiscount] = useState(false);
  const [pct, setPct] = useState(30);
  const [prefix, setPrefix] = useState("LAUNCH");
  const [maxUses, setMaxUses] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  const count = reach[audience] ?? 0;

  const send = async () => {
    if (!title.trim() || !body.trim()) return;
    if (
      !window.confirm(
        `Send this push to ${count} device${count === 1 ? "" : "s"} (${AUDIENCES.find((a) => a.value === audience)?.label})? This cannot be unsent.`
      )
    )
      return;
    setBusy(true);
    setResult("");
    const j = await post({
      action: "sendPush",
      audience,
      pushTitle: title.trim(),
      pushBody: body.trim(),
      pushUrl: url.trim() || "/",
      discountPct: withDiscount ? pct : undefined,
      discountPrefix: prefix.trim() || "LAUNCH",
      discountMaxUses: maxUses ? Number(maxUses) : undefined,
    });
    setBusy(false);
    if (j?.ok) {
      setResult(
        `Sent to ${j.sent}/${j.recipients} devices${j.pruned ? ` (${j.pruned} dead endpoints pruned)` : ""}${j.code ? ` — code ${j.code} live` : ""}.`
      );
      setTitle("");
      setBody("");
    } else {
      setResult(j?.error ?? "Send failed.");
    }
  };

  if (!enabled) {
    return (
      <p className="rounded-xl border border-amber-400/30 bg-amber-400/5 px-4 py-3 text-xs text-amber-200">
        Push isn&apos;t configured — set <code>NEXT_PUBLIC_VAPID_PUBLIC_KEY</code>,{" "}
        <code>VAPID_PRIVATE_KEY</code> and <code>VAPID_SUBJECT</code> in Netlify env,
        then redeploy.
      </p>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-40 flex-1 text-[10px] uppercase tracking-wide text-faint">
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            placeholder="Product launch is live"
            className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
          />
        </label>
        <label className="min-w-40 flex-1 text-[10px] uppercase tracking-wide text-faint">
          Audience
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-line bg-surface px-2 py-2 text-xs text-ink"
          >
            {AUDIENCES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label} ({reach[a.value] ?? 0})
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-32 text-[10px] uppercase tracking-wide text-faint">
          Link
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            maxLength={200}
            placeholder="/pricing"
            className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
          />
        </label>
      </div>
      <label className="mt-2 block text-[10px] uppercase tracking-wide text-faint">
        Message
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={300}
          rows={2}
          placeholder="We just launched — Pro is 30% off for the next 48 hours."
          className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
        />
      </label>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-1.5 text-xs text-muted">
          <input
            type="checkbox"
            checked={withDiscount}
            onChange={(e) => setWithDiscount(e.target.checked)}
            className="h-3.5 w-3.5 accent-emerald-400"
          />
          Attach launch discount
        </label>
        {withDiscount && (
          <>
            <select
              value={pct}
              onChange={(e) => setPct(Number(e.target.value))}
              className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink"
            >
              {[10, 20, 25, 30, 40, 50].map((v) => (
                <option key={v} value={v}>{v}% off</option>
              ))}
            </select>
            <input
              value={prefix}
              onChange={(e) => setPrefix(e.target.value.toUpperCase())}
              maxLength={10}
              placeholder="LAUNCH"
              className="w-24 rounded-lg border border-line bg-surface px-2 py-1.5 font-mono text-xs text-ink"
            />
            <input
              type="number"
              min={1}
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              placeholder="max uses"
              className="w-24 rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink"
            />
          </>
        )}
        <button
          onClick={send}
          disabled={busy || !title.trim() || !body.trim() || count === 0}
          className="ml-auto rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-40"
        >
          {busy ? "Sending…" : `Send to ${count} device${count === 1 ? "" : "s"}`}
        </button>
      </div>
      {withDiscount && (
        <p className="mt-2 text-[10px] text-faint">
          Mints a single-use-per-user, first-cycle-only discount code and appends
          it to the message automatically.
        </p>
      )}
      {result && <p className="mt-2 text-[11px] text-muted">{result}</p>}
    </div>
  );
}
