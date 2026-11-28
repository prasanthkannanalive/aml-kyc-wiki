"use client";

import { useState } from "react";

export interface CertificationRow {
  cert: string;
  issuer: string;
  value: string;
  level: string;
}

export default function CertificationGuide({
  certifications,
}: {
  certifications: CertificationRow[];
}) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const filtered = needle
    ? certifications.filter((c) =>
        [c.cert, c.issuer, c.value, c.level]
          .join(" ")
          .toLowerCase()
          .includes(needle)
      )
    : certifications;

  return (
    <div>
      <div className="relative">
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
          placeholder="Filter certifications — try 'crypto', 'India', 'entry', 'audit'…"
          className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder-faint outline-none transition-colors focus:border-emerald-400"
        />
      </div>
      {needle && (
        <p className="mt-2 text-xs text-muted">
          {filtered.length} of {certifications.length} certifications match
          &ldquo;{q.trim()}&rdquo;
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
                  No certifications match &ldquo;{q.trim()}&rdquo; — try a
                  shorter keyword.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
