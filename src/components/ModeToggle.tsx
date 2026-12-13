"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type LearnMode = "read" | "practice";

/*
 * Site-wide Read / Practice switch. Persisted in a cookie so server
 * components (homepage hero, listings) can adapt, plus localStorage for
 * instant client reads. router.refresh() re-renders server components
 * with the new mode — works from any page, anytime.
 */
export default function ModeToggle({
  initial,
  inline = false,
}: {
  initial?: LearnMode;
  /** render inside overlays (mobile menu) where the md:hidden wrapper must show */
  inline?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<LearnMode>(
    () =>
      initial ??
      (typeof document !== "undefined" &&
      document.cookie.split(";").some((c) => c.trim() === "akw-mode=practice")
        ? "practice"
        : "read")
  );

  function pick(next: LearnMode) {
    if (next === mode) return;
    setMode(next);
    try {
      localStorage.setItem("learn-mode", next);
    } catch {}
    document.cookie = `akw-mode=${next};path=/;max-age=31536000;samesite=lax`;
    router.refresh();
  }

  return (
    <div
      className={`${inline ? "flex" : "hidden md:flex"} items-center rounded-full border border-line bg-surface/60 p-0.5`}
      role="tablist"
      aria-label="Learning mode"
    >
      {(
        [
          { id: "read", label: "Read", hint: "Courses & chapters" },
          { id: "practice", label: "Practice", hint: "Labs, drills & mocks" },
        ] as const
      ).map((m) => (
        <button
          key={m.id}
          type="button"
          role="tab"
          aria-selected={mode === m.id}
          title={m.hint}
          onClick={() => pick(m.id)}
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            mode === m.id
              ? "bg-emerald-400 text-zinc-950"
              : "text-muted hover:text-ink"
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
