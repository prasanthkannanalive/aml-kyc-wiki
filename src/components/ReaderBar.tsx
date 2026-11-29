"use client";

import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import type { Lang } from "@/lib/i18n-dict";

export interface ReaderChapter {
  num: string;
  title: string;
  href: string;
}

/*
 * Slim sticky top bar for reader pages — replaces the full site nav with
 * course title, progress, a contents jump-list, theme and language controls.
 */
export default function ReaderBar({
  courseTitle,
  courseHref,
  chapters,
  currentNum,
  read,
  total,
  lang,
}: {
  courseTitle: string;
  courseHref: string;
  chapters: ReaderChapter[];
  currentNum?: string;
  read: number;
  total: number;
  lang: Lang;
}) {
  const pct = total > 0 ? Math.round((read / total) * 100) : 0;
  return (
    <div className="sticky top-0 z-40 border-b border-line/80 bg-background/85 backdrop-blur">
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

        <details className="relative">
          <summary className="flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-medium text-muted transition-colors hover:border-emerald-400/50 hover:text-ink [&::-webkit-details-marker]:hidden">
            Contents
            <span className="text-faint">▾</span>
          </summary>
          <div className="absolute right-0 top-11 max-h-96 w-72 overflow-y-auto rounded-xl border border-line bg-surface shadow-xl">
            <div className="divide-y divide-line/60">
              {chapters.map((c) => (
                <Link
                  key={c.num}
                  href={c.href}
                  className={`flex items-center gap-2.5 px-4 py-2 text-xs transition-colors hover:bg-surface/70 ${
                    c.num === currentNum ? "bg-emerald-400/10 text-ink" : "text-muted"
                  }`}
                >
                  <span className="w-8 shrink-0 font-mono text-emerald-400/80">{c.num}</span>
                  <span className="truncate">{c.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </details>

        <LanguageSwitcher lang={lang} />
        <ThemeToggle />
      </div>
    </div>
  );
}
