"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LIFECYCLE_STAGES,
  stageById,
  type PracticeSession,
} from "@/lib/lifecycle";

/**
 * Explorer-style practice browser — the AML/KYC take on protocolexplorer's
 * "pick a protocol → watch the lesson" flow. Learners filter sessions by
 * lifecycle stage, then open the lab/simulation that trains it.
 */
export default function PracticeExplorer({
  sessions,
  title = "Practice sessions",
  blurb,
  compact = false,
}: {
  sessions: PracticeSession[];
  title?: string;
  blurb?: string;
  compact?: boolean;
}) {
  const [stage, setStage] = useState<string>("all");

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of sessions) m.set(s.stage, (m.get(s.stage) ?? 0) + 1);
    return m;
  }, [sessions]);

  const visible = useMemo(
    () => (stage === "all" ? sessions : sessions.filter((s) => s.stage === stage)),
    [sessions, stage]
  );

  const stages = LIFECYCLE_STAGES.filter((s) => counts.has(s.id));

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          {title}
        </p>
        <span className="text-[11px] text-faint">
          {sessions.length} sessions · {stages.length} lifecycle stages
        </span>
      </div>
      {blurb && <p className="mt-1.5 text-xs leading-5 text-muted">{blurb}</p>}

      {/* stage chips — like the protocol layer filter */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          onClick={() => setStage("all")}
          className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors ${
            stage === "all"
              ? "border-emerald-400/50 bg-emerald-400/10 font-semibold text-emerald-300"
              : "border-line bg-surface/50 text-muted hover:border-emerald-400/40 hover:text-ink"
          }`}
        >
          All <span className="font-semibold text-ink">{sessions.length}</span>
        </button>
        {stages.map((s) => (
          <button
            key={s.id}
            onClick={() => setStage(s.id)}
            title={s.blurb}
            className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors ${
              stage === s.id
                ? "border-emerald-400/50 bg-emerald-400/10 font-semibold text-emerald-300"
                : "border-line bg-surface/50 text-muted hover:border-emerald-400/40 hover:text-ink"
            }`}
          >
            {s.short} <span className="font-semibold text-ink">{counts.get(s.id)}</span>
          </button>
        ))}
      </div>

      {/* session cards */}
      <div className={`mt-4 grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {visible.map((s) => {
          const st = stageById(s.stage);
          return (
            <Link
              key={s.href + s.title}
              href={s.href}
              className="group rounded-xl border border-line bg-surface/50 p-4 transition-colors hover:border-emerald-400/40 hover:bg-surface-2/60"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide ${st.chip}`}
                >
                  {st.short}
                </span>
                <span className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
                  {s.tag}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-ink group-hover:text-emerald-300">
                {s.title} →
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted">{s.desc}</p>
              {(s.sector || s.role) && (
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-medium">
                  {s.sector && (
                    <span className="rounded-full border border-line bg-surface/60 px-1.5 py-px text-faint">
                      {s.sector}
                    </span>
                  )}
                  {s.role && (
                    <span className="text-emerald-400/80">for {s.role}</span>
                  )}
                </p>
              )}
              {s.meta && (
                <p className="mt-2 text-[10px] font-medium text-faint">{s.meta}</p>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
