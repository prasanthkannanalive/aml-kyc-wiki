"use client";

import { useState } from "react";
import SessionExplorer from "@/components/SessionExplorer";
import PracticeExplorer from "@/components/PracticeExplorer";
import { PRACTICE_TOOLS } from "@/lib/practice-tools";
import { sessionForHref } from "@/lib/lifecycle";

const TOOL_SESSIONS = PRACTICE_TOOLS.filter((t) => t.href !== "/practice").map((e) =>
  sessionForHref(e.href, e.title, e.tag, e.desc)
);

export default function PracticeTabs({ initialSlug }: { initialSlug?: string }) {
  const [tab, setTab] = useState<"learn" | "practice">("learn");

  return (
    <div>
      <div className="inline-flex rounded-lg border border-line bg-surface/60 p-1">
        {(
          [
            ["learn", "Learn — animated sessions"],
            ["practice", "Practice — labs & drills"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === id
                ? "bg-emerald-400/15 text-emerald-300"
                : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "learn" ? (
          <SessionExplorer initialSlug={initialSlug} />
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
