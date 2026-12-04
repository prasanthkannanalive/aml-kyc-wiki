"use client";

import { useState } from "react";

export default function PortfolioShare({
  userId,
  name,
  rankLabel,
  sqlXp,
  quests,
}: {
  userId: string;
  name: string;
  rankLabel: string;
  sqlXp: number;
  quests: number;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const url = `${origin}/portfolio?u=${userId}`;

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {}
  };

  const linkedin = `AML/KYC practitioner — ${rankLabel}, ${sqlXp} XP, ${quests} SQL/alert-investigation quests completed on AML/KYC Wiki (verified progress track). Portfolio: ${url}`;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button
        onClick={() => copy("link", url)}
        className="rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
      >
        {copied === "link" ? "✓ Link copied" : "Copy portfolio link"}
      </button>
      <button
        onClick={() => copy("li", linkedin)}
        className="rounded-lg border border-line px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-emerald-400/40"
      >
        {copied === "li" ? "✓ Copied — paste into LinkedIn" : "Copy LinkedIn summary"}
      </button>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="rounded-lg border border-line px-3.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:text-ink"
      >
        Preview as recruiter ↗
      </a>
    </div>
  );
}
