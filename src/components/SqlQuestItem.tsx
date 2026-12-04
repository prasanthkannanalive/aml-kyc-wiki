"use client";

import Link from "next/link";
import { TIER_META, type SqlTier } from "@/lib/sql-questmap";

/** Quest-map row — client component so resource quests can fire /api/track
 *  on click (server components can't attach event handlers). */
export default function SqlQuestItem({
  href,
  title,
  kind,
  meta,
  xp,
  done,
  locked,
  table,
  tier,
  trackId,
}: {
  href: string;
  title: string;
  kind: string;
  meta: string;
  xp: number;
  done: boolean;
  /** Pro-only item viewed by a free user */
  locked: boolean;
  table?: string;
  /** Beginner / Intermediate / Advanced tier within its module */
  tier?: SqlTier;
  /** when set, clicking records sql-tool/<trackId> progress */
  trackId?: string;
}) {
  const external = href.startsWith("http");
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onClick={() => {
        if (trackId)
          fetch("/api/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: "quiz", id: `sql-tool/${trackId}` }),
          }).catch(() => {});
      }}
      className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-surface-2/60"
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
          done
            ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-400"
            : "border-line text-faint group-hover:border-emerald-400/50 group-hover:text-emerald-400"
        }`}
      >
        {done ? "✓" : locked ? "🔒" : "→"}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-[13px] font-medium ${
            done ? "text-muted line-through" : "text-ink"
          }`}
        >
          {title}
        </span>
        <span className="block text-[10px] text-faint">
          {kind} · {meta}
          {tier && (
            <span className={`ml-1.5 ${TIER_META[tier].chip} rounded-full border px-1.5 py-px font-mono text-[8px] font-bold uppercase tracking-wider`}>
              {TIER_META[tier].short}
            </span>
          )}
          {locked ? " · Pro" : ""}
        </span>
      </span>
      <span
        className={`shrink-0 font-mono text-[9px] font-bold ${
          done ? "text-emerald-400/60" : "text-amber-300/80"
        }`}
      >
        +{xp}
      </span>
      {table && (
        <code className="hidden shrink-0 rounded border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] text-emerald-400/90 lg:inline">
          {table}
        </code>
      )}
    </Link>
  );
}
