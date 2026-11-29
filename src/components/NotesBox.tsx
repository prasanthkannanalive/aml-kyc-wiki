"use client";

import { useState } from "react";
import Link from "next/link";

export default function NotesBox({
  slug,
  chapter,
  initial,
  signedIn,
}: {
  slug: string;
  chapter: string;
  initial: string;
  signedIn: boolean;
}) {
  const [text, setText] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  if (!signedIn) {
    return (
      <div className="mt-10 rounded-xl border border-line bg-surface/40 p-5">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
          Notes
        </p>
        <p className="mt-1.5 text-sm text-muted">
          <Link href="/login" className="font-medium text-emerald-400 hover:underline">
            Sign in
          </Link>{" "}
          to take and save notes on this chapter.
        </p>
      </div>
    );
  }

  async function save() {
    setState("saving");
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, chapter, text }),
      });
      setState(res.ok ? "saved" : "error");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  return (
    <div className="mt-10 rounded-xl border border-line bg-surface/40 p-5">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
          Your notes
        </p>
        <span className="text-[10px] text-faint">{text.length}/8000</span>
      </div>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setState("idle");
        }}
        rows={5}
        maxLength={8000}
        placeholder="Jot down key points, mnemonics, or questions to revisit…"
        className="mt-3 w-full resize-y rounded-lg border border-line bg-background/60 p-3 text-sm leading-6 text-body placeholder:text-faint focus:border-emerald-400/50 focus:outline-none"
      />
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={state === "saving"}
          className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-60"
        >
          {state === "saving" ? "Saving…" : "Save note"}
        </button>
        {state === "saved" && (
          <span className="text-xs font-medium text-emerald-400">Saved ✓</span>
        )}
        {state === "error" && (
          <span className="text-xs font-medium text-red-400">Save failed — try again</span>
        )}
        <span className="ml-auto text-[10px] text-faint">Saved to your account</span>
      </div>
    </div>
  );
}
