"use client";

import { useState } from "react";

export default function ChangePassword({ requireCurrent }: { requireCurrent: boolean }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async () => {
    setMsg(null);
    if (next !== confirm) {
      setMsg({ ok: false, text: "New passwords don't match." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: current || undefined,
          newPassword: next,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j?.ok) {
        setMsg({ ok: true, text: "Password updated." });
        setCurrent("");
        setNext("");
        setConfirm("");
        setOpen(false);
      } else {
        setMsg({ ok: false, text: j?.error ?? "Update failed." });
      }
    } catch {
      setMsg({ ok: false, text: "Network error — try again." });
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-lg border border-line bg-background/60 px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none";

  return (
    <div className="mt-4 border-t border-line/60 pt-4">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
        >
          {requireCurrent ? "Change password" : "Set a password for email sign-in"} →
        </button>
      ) : (
        <div className="max-w-sm space-y-2">
          {requireCurrent && (
            <input
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              placeholder="Current password"
              className={input}
            />
          )}
          <input
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="New password (min 8 chars)"
            className={input}
          />
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            className={input}
          />
          <div className="flex items-center gap-2">
            <button
              onClick={submit}
              disabled={busy || next.length < 8}
              className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-40"
            >
              {busy ? "Saving…" : "Update password"}
            </button>
            <button
              onClick={() => {
                setOpen(false);
                setMsg(null);
              }}
              className="text-xs text-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {msg && (
        <p className={`mt-2 text-xs ${msg.ok ? "text-emerald-300" : "text-red-400"}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
