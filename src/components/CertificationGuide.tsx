"use client";

import { useState } from "react";

export interface CertificationRow {
  cert: string;
  issuer: string;
  value: string;
  level: string;
  region?: string;
}

const REGIONS = ["All", "India", "US", "UK/EU", "Global", "Middle East"] as const;
const LEVELS = ["All", "Entry", "Mid", "Senior"] as const;

function levelMatch(level: string, want: string): boolean {
  if (want === "All") return true;
  if (level === "All") return true;
  return level.toLowerCase().includes(want.toLowerCase());
}

export default function CertificationGuide({
  certifications,
}: {
  certifications: CertificationRow[];
}) {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<string>("All");
  const [level, setLevel] = useState<string>("All");
  const needle = q.trim().toLowerCase();
  const filtered = certifications.filter((c) => {
    if (region !== "All" && c.region !== region) return false;
    if (!levelMatch(c.level, level)) return false;
    if (needle) {
      return [c.cert, c.issuer, c.value, c.level]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    }
    return true;
  });
  const filtering = needle || region !== "All" || level !== "All";

  const chip = (active: boolean) =>
    `rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
      active
        ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
        : "border-line text-muted hover:border-emerald-400/40 hover:text-ink"
    }`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter certifications — try 'crypto', 'audit'…"
            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder-faint outline-none transition-colors focus:border-emerald-400"
          />
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[9px] font-bold uppercase tracking-widest text-faint">
            Region
          </span>
          {REGIONS.map((r) => (
            <button key={r} onClick={() => setRegion(r)} className={chip(region === r)}>
              {r}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[9px] font-bold uppercase tracking-widest text-faint">
            Level
          </span>
          {LEVELS.map((l) => (
            <button key={l} onClick={() => setLevel(l)} className={chip(level === l)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      {filtering && (
        <p className="mt-2 text-xs text-muted">
          {filtered.length} of {certifications.length} certifications match
          {needle ? ` “${q.trim()}”` : ""}
          {region !== "All" ? ` · ${region}` : ""}
          {level !== "All" ? ` · ${level}` : ""}
        </p>
      )}

      <div className="mt-4 overflow-hidden rounded-2xl border border-line">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-2/60 text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-5 py-3.5 font-medium">Certification</th>
              <th className="hidden px-5 py-3.5 font-medium md:table-cell">Issuer</th>
              <th className="px-5 py-3.5 font-medium">Why it helps</th>
              <th className="px-5 py-3.5 font-medium">Best for</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {filtered.map((c) => (
              <tr key={c.cert} className="transition-colors hover:bg-surface-2/50">
                <td className="px-5 py-4 font-medium text-ink">{c.cert}</td>
                <td className="hidden px-5 py-4 text-muted md:table-cell">{c.issuer}</td>
                <td className="px-5 py-4 text-body">{c.value}</td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] text-muted">
                    {c.level}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-sm text-muted">
                  No certifications match those filters — widen the region or
                  level, or try a shorter keyword.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
