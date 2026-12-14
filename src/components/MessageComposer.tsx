"use client";

import { useState } from "react";

/* Admin → learner inbox message. Lands on /profile for every targeted user;
   unread count shows until they open it. */

const AUDIENCES = [
  { value: "all", label: "All users" },
  { value: "pro", label: "Pro / Team" },
  { value: "free", label: "Free users" },
] as const;

export default function MessageComposer({
  counts,
}: {
  counts: Record<string, number>;
}) {
  const [audience, setAudience] = useState<string>("all");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  const count = counts[audience] ?? 0;

  const send = async () => {
    if (!subject.trim() || !body.trim()) return;
    if (
      !window.confirm(
        `Send "${subject.trim()}" to ${count} user${count === 1 ? "" : "s"} (${AUDIENCES.find((a) => a.value === audience)?.label})?`
      )
    )
      return;
    setBusy(true);
    setResult("");
    const res = await fetch("/api/admin/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "sendMessage",
        audience,
        subject: subject.trim(),
        messageBody: body.trim(),
        link: link.trim() || undefined,
      }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (j?.ok) {
      setResult(`Sent — ${j.recipients} users will see it in their inbox.`);
      setSubject("");
      setBody("");
      setLink("");
    } else {
      setResult(j?.error ?? "Send failed.");
    }
  };

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-40 flex-1 text-[10px] uppercase tracking-wide text-faint">
          Subject
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={140}
            placeholder="New: analyst shift simulation is live"
            className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
          />
        </label>
        <label className="min-w-32 text-[10px] uppercase tracking-wide text-faint">
          Audience
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-line bg-surface px-2 py-2 text-xs text-ink"
          >
            {AUDIENCES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label} ({counts[a.value] ?? 0})
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-32 text-[10px] uppercase tracking-wide text-faint">
          Link (optional)
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            maxLength={200}
            placeholder="/practice?tab=shift"
            className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
          />
        </label>
      </div>
      <label className="mt-2 block text-[10px] uppercase tracking-wide text-faint">
        Message
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={4000}
          rows={3}
          placeholder="Shown in the learner's inbox on their profile page."
          className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
        />
      </label>
      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={send}
          disabled={busy || !subject.trim() || !body.trim() || count === 0}
          className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-40"
        >
          {busy ? "Sending…" : `Message ${count} user${count === 1 ? "" : "s"}`}
        </button>
        {result && <p className="text-[11px] text-muted">{result}</p>}
      </div>
    </div>
  );
}
