"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const LS_DISMISS = "aml-guest-nudge-dismissed";

/** Sticky signup bar shown to logged-out chapter readers after they've
 *  scrolled into the content — progress can't be saved without an account. */
export default function GuestNudge({
  chapterLabel,
}: {
  chapterLabel: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(LS_DISMISS)) return;
    } catch {}
    const onScroll = () => {
      const doc = document.documentElement;
      const pct = doc.scrollTop / Math.max(doc.scrollHeight - doc.clientHeight, 1);
      if (pct > 0.35) setVisible(true);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(LS_DISMISS, "1");
    } catch {}
    setVisible(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-emerald-400/40 bg-[#0b0f14]/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <p className="text-[12px] text-body">
          <span className="font-semibold text-ink">Enjoying {chapterLabel}?</span>{" "}
          Create a free account to save progress, earn badges and unlock streaks.
        </p>
        <div className="flex items-center gap-2">
          <Link
            href="/signup"
            className="rounded-lg bg-emerald-400 px-3.5 py-1.5 text-[12px] font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Sign up free →
          </Link>
          <button
            onClick={dismiss}
            aria-label="Dismiss"
            className="rounded-lg px-2 py-1.5 text-faint transition-colors hover:text-ink"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
