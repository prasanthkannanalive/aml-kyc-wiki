"use client";

import { useState } from "react";
import Link from "next/link";

/*
 * Sticky bottom navigation for chapter pages — previous topic, a
 * mark-as-complete toggle, and next topic, so readers never have to
 * return to the table of contents to move forward.
 */
export default function ChapterNavBar({
  prev,
  next,
  trackId,
  initiallyDone = false,
}: {
  prev: { num: string; title: string; href: string } | null;
  next: { num: string; title: string; href: string } | null;
  trackId: string;
  initiallyDone?: boolean;
}) {
  const [done, setDone] = useState(initiallyDone);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (busy) return;
    const nextDone = !done;
    setDone(nextDone);
    setBusy(true);
    try {
      await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "complete", id: trackId }),
      });
    } catch {
      setDone(!nextDone);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-background/90 backdrop-blur">
      <div className="mx-auto grid h-14 max-w-6xl grid-cols-3 items-center gap-2 px-4 sm:px-6">
        {prev ? (
          <Link
            href={prev.href}
            className="flex min-w-0 items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-ink"
          >
            <span className="text-faint">←</span>
            <span className="truncate">
              <span className="hidden sm:inline">{prev.num} </span>
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}

        <button
          onClick={toggle}
          disabled={busy}
          className={`mx-auto flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            done
              ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
              : "border-line text-muted hover:border-emerald-400/50 hover:text-ink"
          }`}
        >
          <span>{done ? "✓" : "○"}</span>
          {done ? "Completed" : "Mark as complete"}
        </button>

        {next ? (
          <Link
            href={next.href}
            className="flex min-w-0 items-center justify-end gap-2 text-xs font-medium text-emerald-400 transition-colors hover:text-emerald-300"
          >
            <span className="truncate">
              <span className="hidden sm:inline">{next.num} </span>
              {next.title}
            </span>
            <span>→</span>
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
