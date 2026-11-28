"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NameEditor({ name }: { name: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not update name.");
        return;
      }
      setEditing(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <button
        onClick={() => {
          setValue(name);
          setEditing(true);
        }}
        className="ml-2 inline-flex items-center gap-1 rounded-md border border-line px-2 py-0.5 align-middle text-[11px] font-medium text-muted transition-colors hover:border-emerald-400/40 hover:text-emerald-300"
        title="Edit display name"
      >
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11.5 2.5l2 2L5 13H3v-2l8.5-8.5Z" />
        </svg>
        Edit
      </button>
    );
  }

  return (
    <span className="ml-2 inline-flex items-center gap-1.5 align-middle">
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") setEditing(false);
        }}
        maxLength={60}
        className="w-44 rounded-lg border border-emerald-400/50 bg-surface px-2.5 py-1 text-sm text-ink outline-none"
        placeholder="Display name"
      />
      <button
        onClick={save}
        disabled={saving}
        className="rounded-lg bg-emerald-400 px-2.5 py-1 text-xs font-semibold text-zinc-950 disabled:opacity-50"
      >
        {saving ? "…" : "Save"}
      </button>
      <button
        onClick={() => setEditing(false)}
        className="rounded-lg border border-line px-2.5 py-1 text-xs text-muted hover:text-ink"
      >
        Cancel
      </button>
      {error && <span className="text-[11px] text-red-400">{error}</span>}
    </span>
  );
}
