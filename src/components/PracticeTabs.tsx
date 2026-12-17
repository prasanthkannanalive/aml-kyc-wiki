"use client";

import { useState } from "react";
import SessionExplorer from "@/components/SessionExplorer";
import PracticeExplorer from "@/components/PracticeExplorer";
import ShiftSim from "@/components/ShiftSim";
import { PRACTICE_TOOLS } from "@/lib/practice-tools";
import { sessionForHref } from "@/lib/lifecycle";

const TOOL_SESSIONS = PRACTICE_TOOLS.filter((t) => t.href !== "/practice").map((e) =>
  sessionForHref(e.href, e.title, e.tag, e.desc, undefined, e.sector, e.role)
);

export default function PracticeTabs({
  initialSlug,
  initialTab,
  isPro = false,
}: {
  initialSlug?: string;
  initialTab?: string;
  isPro?: boolean;
}) {
  const [tab, setTab] = useState<"learn" | "practice" | "shift">(
    initialTab === "shift" || initialTab === "practice" ? initialTab : "learn"
  );

  return (
    <div>
      <div className="inline-flex rounded-lg border border-line bg-surface/60 p-1">
        {(
          [
            ["learn", "1", "Watch", "see it move"],
            ["practice", "2", "Drill", "test yourself"],
            ["shift", "3", "Shift", "work the desk"],
          ] as const
        ).map(([id, num, name, sub]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-md px-3.5 py-1.5 text-left transition-colors ${
              tab === id
                ? "bg-emerald-400/15 text-emerald-300"
                : "text-muted hover:text-ink"
            }`}
          >
            <span className="block text-xs font-semibold">
              <span className="mr-1 font-mono text-[10px] opacity-70">{num}·</span>
              {name}
            </span>
            <span className="block text-[9px] font-normal opacity-70">{sub}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-faint">
        One path: <span className="text-muted">Watch</span> the lifecycle →{" "}
        <span className="text-muted">Drill</span> it with questions →{" "}
        <span className="text-muted">Shift</span> it on the clock. New here? Start at 1.
      </p>

      <div className="mt-6">
        {tab === "learn" ? (
          <SessionExplorer initialSlug={initialSlug} />
        ) : tab === "shift" ? (
          <ShiftSim isPro={isPro} />
        ) : (
          <PracticeExplorer
            sessions={TOOL_SESSIONS}
            title="Every lab, organised by lifecycle stage"
            blurb="Filter by stage — from onboarding and screening through monitoring, investigation, filing and oversight. Each opens the full hands-on tool."
          />
        )}
      </div>
    </div>
  );
}
