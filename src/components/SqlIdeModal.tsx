"use client";

import { useEffect, useState } from "react";
import SqlIde from "@/components/SqlIde";

export default function SqlIdeModal({
  initialLessonId,
  initialChallengeId,
  doneLessons,
  doneChallenges,
  pro = true,
}: {
  initialLessonId?: string;
  initialChallengeId?: string;
  doneLessons: string[];
  doneChallenges: string[];
  pro?: boolean;
}) {
  // Deep links (?lesson= / ?challenge=) should drop the user straight into the IDE.
  // Also re-open when the params change while the page is already mounted
  // (clicking a learning-path item does a client-side navigation).
  const hasTarget = !!(initialLessonId || initialChallengeId);
  const [open, setOpen] = useState(hasTarget);

  useEffect(() => {
    if (hasTarget) setOpen(true);
  }, [hasTarget, initialLessonId, initialChallengeId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-5 text-left transition-colors hover:border-emerald-400/50 sm:p-6"
      >
        <span>
          <span className="block text-sm font-bold text-ink">
            AML/KYC SQL IDE
          </span>
          <span className="mt-1 block text-xs leading-5 text-muted">
            {pro
              ? "Guided lessons, investigation scenarios and a free scratchpad — runs entirely in your browser."
              : "Free preview: scratchpad + first lesson. Upgrade to unlock all lessons and scenarios."}
          </span>
        </span>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-400 transition-transform group-hover:scale-105">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[90] flex flex-col bg-[#080c14]/95 p-3 backdrop-blur-sm sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="AML/KYC SQL IDE"
        >
          <div className="mb-2 flex items-center justify-between">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
              AML/KYC SQL IDE
            </p>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              Close ✕
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            <SqlIde
              initialLessonId={initialLessonId}
              initialChallengeId={initialChallengeId}
              doneLessons={doneLessons}
              doneChallenges={doneChallenges}
              pro={pro}
            />
          </div>
        </div>
      )}
    </>
  );
}
