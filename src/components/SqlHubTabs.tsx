"use client";

import { useState, type ReactNode } from "react";

/**
 * Tabbed hub for the SQL track — Learn (topic sections), Practice (IDE +
 * TM lab) and Assess (capstone) all live one click apart, no scrolling.
 */
export default function SqlHubTabs({
  learn,
  practice,
  assess,
}: {
  learn: ReactNode;
  practice: ReactNode;
  assess: ReactNode;
}) {
  const [tab, setTab] = useState<"learn" | "practice" | "assess">("practice");

  const TABS = [
    { id: "learn" as const, n: "1", label: "Learn", hint: "7 topics" },
    { id: "practice" as const, n: "2", label: "Practice", hint: "IDE + TM lab" },
    { id: "assess" as const, n: "3", label: "Assess", hint: "capstone" },
  ];

  return (
    <div className="mt-8">
      {/* tab bar */}
      <div className="flex gap-1 rounded-xl border border-line bg-surface/60 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition-colors ${
              tab === t.id
                ? "bg-emerald-400/15 text-emerald-300 shadow-sm"
                : "text-muted hover:bg-surface-2 hover:text-ink"
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                tab === t.id
                  ? "bg-emerald-400 text-zinc-950"
                  : "border border-line text-faint"
              }`}
            >
              {t.n}
            </span>
            {t.label}
            <span className="hidden font-mono text-[9px] font-normal text-faint sm:inline">
              {t.hint}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "learn" && learn}
        {tab === "practice" && practice}
        {tab === "assess" && assess}
      </div>
    </div>
  );
}
