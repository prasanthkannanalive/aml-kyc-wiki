"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import type { Lang } from "@/lib/i18n-dict";

export interface ReaderChapter {
  num: string;
  title: string;
  href: string;
}

export interface TocChapter extends ReaderChapter {
  read: boolean;
  locked: boolean;
}

export interface TocModule {
  num: number;
  title: string;
  chapters: TocChapter[];
  read: number;
  total: number;
  checkPassed: boolean;
}

export interface TocData {
  modules: TocModule[];
  modulesDone: number;
  modulesTotal: number;
  chaptersRead: number;
  chaptersTotal: number;
}

/*
 * Slim sticky top bar for reader pages — course title, progress, a
 * slide-in table of contents grouped by module with completion status,
 * theme and language controls.
 */
export default function ReaderBar({
  courseTitle,
  courseHref,
  chapters,
  currentNum,
  read,
  total,
  lang,
  toc,
}: {
  courseTitle: string;
  courseHref: string;
  chapters: ReaderChapter[];
  currentNum?: string;
  read: number;
  total: number;
  lang: Lang;
  toc?: TocData;
}) {
  const [open, setOpen] = useState(false);
  const pct = total > 0 ? Math.round((read / total) * 100) : 0;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="sticky top-[var(--audio-bar-h,0px)] z-40 border-b border-line/80 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link
          href={courseHref}
          className="min-w-0 flex-1 truncate text-sm font-semibold text-ink hover:text-emerald-300"
        >
          {courseTitle}
        </Link>

        <div className="hidden items-center gap-2 sm:flex" title={`${read}/${total} chapters read`}>
          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="font-mono text-[11px] text-muted">{pct}%</span>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-medium text-muted transition-colors hover:border-emerald-400/50 hover:text-ink"
        >
          Contents
          <span className="text-faint">☰</span>
        </button>

        <LanguageSwitcher lang={lang} />
        <ThemeToggle />
      </div>

      {/* slide-in TOC drawer */}
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-line bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-ink">Contents</p>
                {toc && (
                  <p className="mt-0.5 text-[11px] text-muted">
                    <span className="font-semibold text-emerald-400">
                      {toc.modulesDone}/{toc.modulesTotal}
                    </span>{" "}
                    modules cleared ·{" "}
                    <span className="font-semibold text-emerald-400">
                      {toc.chaptersRead}/{toc.chaptersTotal}
                    </span>{" "}
                    chapters read
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-line px-2.5 py-1 text-xs text-muted hover:text-ink"
              >
                Close ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {toc ? (
                <div className="space-y-3">
                  {toc.modules.map((m) => (
                    <div
                      key={m.num}
                      className="overflow-hidden rounded-xl border border-line/70"
                    >
                      <div className="flex items-center justify-between gap-2 bg-surface-2/50 px-3 py-2">
                        <p className="min-w-0 truncate text-xs font-semibold text-ink">
                          <span className="font-mono text-emerald-400/80">
                            {m.num === 0 ? "Intro" : `M${m.num}`}
                          </span>{" "}
                          {m.title}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide ${
                            m.checkPassed
                              ? "bg-emerald-400/15 text-emerald-300"
                              : m.read === m.total && m.total > 0
                                ? "bg-sky-400/15 text-sky-300"
                                : "bg-surface-2 text-faint"
                          }`}
                        >
                          {m.checkPassed
                            ? "✓ cleared"
                            : m.total > 0 && m.read === m.total
                              ? "read · check due"
                              : `${m.read}/${m.total}`}
                        </span>
                      </div>
                      <div className="divide-y divide-line/50">
                        {m.chapters.map((c) => (
                          <Link
                            key={c.num}
                            href={c.href}
                            onClick={() => setOpen(false)}
                            className={`flex items-center gap-2 px-3 py-1.5 text-xs transition-colors hover:bg-surface-2/60 ${
                              c.num === currentNum
                                ? "bg-emerald-400/10 text-ink"
                                : c.locked
                                  ? "text-faint"
                                  : "text-muted"
                            }`}
                          >
                            <span className="w-7 shrink-0 font-mono text-emerald-400/70">
                              {c.num}
                            </span>
                            <span className="min-w-0 flex-1 truncate">
                              {c.title}
                            </span>
                            {c.locked ? (
                              <span className="shrink-0 text-[10px]" title="Locked">🔒</span>
                            ) : c.read ? (
                              <span className="shrink-0 text-[10px] text-emerald-400" title="Read">✓</span>
                            ) : null}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-line/60">
                  {chapters.map((c) => (
                    <Link
                      key={c.num}
                      href={c.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-2.5 px-2 py-2 text-xs transition-colors hover:bg-surface/70 ${
                        c.num === currentNum ? "bg-emerald-400/10 text-ink" : "text-muted"
                      }`}
                    >
                      <span className="w-8 shrink-0 font-mono text-emerald-400/80">{c.num}</span>
                      <span className="truncate">{c.title}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
