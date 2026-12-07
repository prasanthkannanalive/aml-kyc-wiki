"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CareerRole } from "@/lib/careers";
import { openRolesForLevel, jumpToMatchingRoles } from "@/lib/career-content";

const LEVELS: { key: CareerRole["level"]; title: string; blurb: string }[] = [
  { key: "Entry", title: "Entry · 0–2 yrs", blurb: "Learn the queue. Master CDD, alert triage and filing basics." },
  { key: "Mid", title: "Mid · 2–5 yrs", blurb: "Own investigations. SAR/STR quality, EDD, second-line QA." },
  { key: "Senior", title: "Senior · 5+ yrs", blurb: "Statutory accountability, program design, regulator interface." },
];

export default function CareerLadderTabs({
  roles,
  courseTitle,
  courseStart = {},
}: {
  roles: CareerRole[];
  courseTitle: Record<string, string>;
  /** course slug → first chapter num, for "start here" deep links */
  courseStart?: Record<string, string>;
}) {
  const [level, setLevel] = useState<CareerRole["level"]>("Entry");
  const shown = roles.filter((r) => r.level === level);

  // dedupe identical course tracks within a level — senior roles share one
  // 7-course leadership path, so show the chips once and cross-reference after
  const trackOwner = useMemo(() => {
    const sig = new Map<string, string>();
    for (const r of shown) {
      const key = (r.courses ?? []).join("|");
      if (key && !sig.has(key)) sig.set(key, r.title);
    }
    return sig;
  }, [shown]);

  return (
    <div>
      {/* level tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-surface/60 p-1.5">
        {LEVELS.map((lv) => {
          const count = roles.filter((r) => r.level === lv.key).length;
          const active = level === lv.key;
          return (
            <button
              key={lv.key}
              onClick={() => setLevel(lv.key)}
              className={`flex-1 rounded-lg px-3 py-2 text-left transition-colors sm:flex-none sm:px-5 ${
                active ? "bg-emerald-400/15 text-ink" : "text-muted hover:bg-surface-2 hover:text-ink"
              }`}
            >
              <span className="block text-[13px] font-bold">{lv.title}</span>
              <span className={`block text-[10px] ${active ? "text-emerald-300" : "text-faint"}`}>
                {count} role{count === 1 ? "" : "s"} · {lv.blurb}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-5">
        {shown.map((r) => {
          const sig = (r.courses ?? []).join("|");
          const isDup = sig !== "" && trackOwner.get(sig) !== r.title;
          return (
            <article key={r.slug} className="rounded-2xl border border-line bg-surface/60 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-ink">{r.title}</h3>
                  <p className="mt-0.5 text-xs font-medium text-emerald-400">{r.aliases}</p>
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300/90">
                    Final call: {r.authority}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                    {r.level}
                  </span>
                  {openRolesForLevel(r.level) > 0 && (
                    <button
                      onClick={() => jumpToMatchingRoles(r.level)}
                      title="Filter the open-roles feed to this level's experience band"
                      className="rounded-full border border-sky-400/30 bg-sky-400/5 px-2.5 py-0.5 text-[10px] font-medium text-sky-300 transition-colors hover:border-sky-400/60 hover:bg-sky-400/10"
                    >
                      {openRolesForLevel(r.level)} open role{openRolesForLevel(r.level) === 1 ? "" : "s"} →
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-4 grid gap-5 md:grid-cols-3">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Day to day</h4>
                  <ul className="mt-2 space-y-1.5">
                    {r.responsibilities.map((x) => (
                      <li key={x} className="flex gap-2 text-sm leading-6 text-body">
                        <span className="text-emerald-400">▸</span>{x}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">To get hired</h4>
                  <ul className="mt-2 space-y-1.5">
                    {r.requirements.map((x) => (
                      <li key={x} className="flex gap-2 text-sm leading-6 text-body">
                        <span className="text-sky-400">▸</span>{x}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Certifications that help</h4>
                  <ul className="mt-2 space-y-1.5">
                    {r.certifications.map((x) => (
                      <li key={x} className="flex gap-2 text-sm leading-6 text-body">
                        <span className="text-violet-400">▸</span>{x}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {r.courses && r.courses.length > 0 && (
                <div className="mt-4 border-t border-line/60 pt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Course path for this role
                  </h4>
                  {isDup ? (
                    <p className="mt-2 text-[11px] text-muted">
                      Same leadership track as{" "}
                      <span className="font-medium text-ink">{trackOwner.get(sig)}</span> —{" "}
                      {r.courses.length} courses, listed once above. ↑
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {r.courses.map((slug, i) => (
                        <span key={slug} className="inline-flex items-center gap-1">
                          <Link
                            href={`/courses/${slug}`}
                            className="rounded-full border border-sky-400/30 bg-sky-400/5 px-3 py-1 text-[11px] font-medium text-sky-300 transition-colors hover:border-sky-400/60"
                          >
                            {i + 1}. {courseTitle[slug] ?? slug}
                          </Link>
                          {courseStart[slug] && (
                            <Link
                              href={`/courses/${slug}/chapters/${courseStart[slug]}`}
                              title="Jump straight into the first chapter"
                              className="text-[10px] font-medium text-faint transition-colors hover:text-emerald-300"
                            >
                              start →
                            </Link>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
