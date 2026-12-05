"use client";

import { useState } from "react";

export default function EmailCapture({
  source,
  compact = false,
  label = "Get 1 real AML alert case study in your inbox every morning",
}: {
  source: string;
  compact?: boolean;
  label?: string;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const j = await res.json();
      if (!j?.ok) throw new Error(j?.error ?? "failed");
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "subscribe", id: source }),
      }).catch(() => {});
      setState("done");
      setMsg(j.result === "exists" ? "You're already on the list ✓" : "You're in — see you tomorrow morning ✓");
    } catch {
      setState("error");
      setMsg("Something went wrong — try again.");
    }
  };

  if (state === "done") {
    return (
      <p className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm font-medium text-emerald-300">
        {msg}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className={compact ? "flex gap-2" : "space-y-2"}>
      {!compact && (
        <p className="text-[11px] font-semibold uppercase tracking-widest text-faint">
          {label}
        </p>
      )}
      <div className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none placeholder:text-faint focus:border-emerald-400/50"
        />
        <button
          type="submit"
          disabled={state === "busy"}
          className="shrink-0 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
        >
          {state === "busy" ? "…" : "Notify me"}
        </button>
      </div>
      {state === "error" && <p className="text-xs text-red-400">{msg}</p>}
    </form>
  );
}
