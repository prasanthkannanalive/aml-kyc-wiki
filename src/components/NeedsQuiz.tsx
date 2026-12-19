"use client";

import { useState } from "react";
import Link from "next/link";

const NEEDS = [
  {
    id: "career",
    label: "Get an AML job",
    desc: "Learn → practice → land the role",
    links: [
      ["See the 5-step path", "#path"],
      ["Live openings", "/careers"],
      ["Resume check", "/resume-check"],
    ],
  },
  {
    id: "learn",
    label: "Learn AML/KYC from scratch",
    desc: "New to financial crime",
    links: [
      ["90-min quick start", "/quick-start"],
      ["Browse courses", "/courses"],
      ["What is AML training?", "/aml-training"],
    ],
  },
  {
    id: "practice",
    label: "Practice analyst work",
    desc: "Alerts, SARs, TM console",
    links: [
      ["Alert sandbox", "/sandbox"],
      ["SAR writer", "/sar-writer"],
      ["TM console", "/tm-console"],
    ],
  },
  {
    id: "cert",
    label: "Pass a certification",
    desc: "IIBF · NISM XXIV · CAMS · CGSS",
    links: [
      ["Certification mocks", "/cert-mocks"],
      ["All exam prep guides", "/aml-certification-mock-tests"],
      ["CAMS training", "/cams-training"],
    ],
  },
] as const;

export default function NeedsQuiz() {
  const [selected, setSelected] = useState<string | null>(null);
  const need = NEEDS.find((n) => n.id === selected);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {NEEDS.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setSelected(selected === n.id ? null : n.id)}
            className={`rounded-xl border p-4 text-left transition-colors ${
              selected === n.id
                ? "border-emerald-400/60 bg-emerald-400/10"
                : "border-line/70 bg-surface/40 hover:border-emerald-400/40 hover:bg-emerald-400/5"
            }`}
          >
            <div className="text-sm font-semibold text-ink">{n.label}</div>
            <div className="mt-1 text-xs text-muted">{n.desc}</div>
          </button>
        ))}
      </div>

      {need && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-emerald-400/30 bg-emerald-400/5 px-5 py-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Your starting point
          </span>
          {need.links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="text-sm font-medium text-ink underline decoration-emerald-400/40 underline-offset-4 transition-colors hover:text-emerald-300"
            >
              {label} →
            </Link>
          ))}
          <Link
            href="/signup"
            className="ml-auto rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Save my progress — free
          </Link>
        </div>
      )}
    </div>
  );
}
