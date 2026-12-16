"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { TocData } from "@/components/ReaderBar";

const LS_KEY = "toc-sidebar-open";

/*
 * Left-side table of contents for chapter pages — grouped by module with
 * read/lock/check status. Collapsible via the edge tab; state persists.
 */
export default function TocSidebar({
  toc,
  currentNum,
}: {
  toc: TocData;
  currentNum: string;
}) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(LS_KEY) === "0") queueMicrotask(() => setOpen(false));
    } catch {}
  }, []);

  function toggle() {
    setOpen((o) => {
      try {
        localStorage.setItem(LS_KEY, o ? "0" : "1");
      } catch {}
      return !o;
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={toggle}
        className="fixed left-0 top-1/2 z-30 hidden -translate-y-1/2 items-center rounded-r-lg border border-l-0 border-line bg-surface/95 px-1.5 py-3 text-[10px] font-semibold uppercase tracking-widest text-muted shadow-lg transition-colors hover:text-ink md:flex"
        style={{ writingMode: "vertical-rl" }}
        aria-label="Show table of contents"
      >
        Contents
      </button>
    );
  }

  return (
    <aside className="fixed bottom-20 left-3 top-16 z-30 hidden w-60 flex-col overflow-hidden rounded-xl border border-line bg-surface/95 shadow-xl backdrop-blur md:flex">
      <div className="flex items-start justify-between gap-2 border-b border-line px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink">Table of Contents</p>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-wide text-faint">
            {toc.modulesTotal} modules · {toc.chaptersTotal} chapters
          </p>
        </div>
        <button
          type="button"
          onClick={toggle}
          className="shrink-0 rounded px-1.5 py-0.5 text-[10px] text-muted hover:text-ink"
          aria-label="Hide table of contents"
          title="Hide"
        >
          «
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-2">
          {toc.modules.map((m) => (
            <div key={m.num}>
              <p className="flex items-center justify-between gap-1 px-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                <span className="min-w-0 truncate">
                  <span className="font-mono text-emerald-400/80">
                    {m.num === 0 ? "Intro" : `M${m.num}`}
                  </span>{" "}
                  {m.title}
                </span>
                {m.checkPassed ? (
                  <span className="shrink-0 text-emerald-400" title="Module check cleared">✓</span>
                ) : (
                  <span className="shrink-0 font-mono text-[9px] text-faint">
                    {m.read}/{m.total}
                  </span>
                )}
              </p>
              <div className="space-y-px">
                {m.chapters.map((c) => (
                  <Link
                    key={c.num}
                    href={c.href}
                    className={`flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] transition-colors ${
                      c.num === currentNum
                        ? "bg-emerald-400/15 font-medium text-ink"
                        : c.locked
                          ? "text-faint"
                          : "text-muted hover:bg-surface-2/70 hover:text-ink"
                    }`}
                  >
                    <span className="w-6 shrink-0 font-mono text-[10px] text-emerald-400/60">
                      {c.num}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.title}</span>
                    {c.locked ? (
                      <span className="shrink-0 text-[9px]">🔒</span>
                    ) : c.read ? (
                      <span className="shrink-0 text-[9px] text-emerald-400">✓</span>
                    ) : null}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-line px-3 py-2">
        <div className="h-1 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-emerald-400"
            style={{
              width: `${toc.chaptersTotal > 0 ? (toc.chaptersRead / toc.chaptersTotal) * 100 : 0}%`,
            }}
          />
        </div>
        <p className="mt-1 text-center font-mono text-[9px] text-faint">
          {toc.chaptersRead}/{toc.chaptersTotal} chapters ·{" "}
          {toc.modulesDone}/{toc.modulesTotal} modules cleared
        </p>
      </div>
    </aside>
  );
}
