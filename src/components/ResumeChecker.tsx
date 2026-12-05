"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { checkResume, REWRITE_EXAMPLES } from "@/lib/resume-check";
import SignupGate from "@/components/SignupGate";

export default function ResumeChecker() {
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [showJd, setShowJd] = useState(false);

  const report = useMemo(
    () => (resume.trim().length > 50 ? checkResume(resume, showJd ? jd : undefined) : null),
    [resume, jd, showJd]
  );

  const scoreColor =
    report == null
      ? "text-faint"
      : report.score >= 75
        ? "text-emerald-400"
        : report.score >= 50
          ? "text-amber-400"
          : "text-red-400";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      {/* input column */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-surface/40 p-5">
          <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Paste your resume (plain text — copy from PDF/Word works)
          </label>
          <textarea
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            rows={14}
            placeholder={"John Doe\njohn@email.com · +91 98xxx · linkedin.com/in/john\n\nEXPERIENCE\nAML Analyst — Bank (2022–present)\n• Investigated transaction-monitoring alerts…"}
            className="mt-2 w-full rounded-xl border border-line bg-surface p-3 font-mono text-[12px] leading-5 text-ink outline-none placeholder:text-faint focus:border-emerald-400/50"
          />
          <p className="mt-1.5 text-[11px] text-faint">
            Runs entirely in your browser — nothing is stored or sent.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface/40 p-5">
          <button
            onClick={() => setShowJd(!showJd)}
            className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint hover:text-ink"
          >
            {showJd ? "▾ Hide" : "▸ Show"} target-JD keyword match (optional)
          </button>
          {showJd && (
            <>
              <textarea
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                rows={7}
                placeholder="Paste the job description you're applying for…"
                className="mt-2 w-full rounded-xl border border-line bg-surface p-3 text-[12px] leading-5 text-ink outline-none placeholder:text-faint focus:border-emerald-400/50"
              />
              <p className="mt-1.5 text-[11px] text-faint">
                Scores what % of the JD&apos;s detected skill areas your resume covers.
              </p>
            </>
          )}
        </div>
      </div>

      {/* report column */}
      <div className="space-y-4">
        {report ? (
          <>
            <div className="rounded-2xl border border-line bg-surface/60 p-5 text-center">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                ATS readiness
              </p>
              <p className={`mt-1 font-mono text-5xl font-bold ${scoreColor}`}>
                {report.score}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                {report.score >= 75
                  ? "Strong — polish and ship"
                  : report.score >= 50
                    ? "Decent — fix the flagged items"
                    : "Needs work — ATS will struggle"}
              </p>
            </div>

            <SignupGate teaser="Create a free account to unlock the full ATS report — issues, JD coverage and keyword gaps">
            <div className="space-y-4">
            {report.jdCoverage && (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
                  JD coverage
                </p>
                <p className="mt-1.5 text-sm font-bold text-ink">
                  {report.jdCoverage.matched}/{report.jdCoverage.total} skill areas
                </p>
                {report.jdCoverage.missing.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {report.jdCoverage.missing.map((m) => (
                      <span
                        key={m}
                        className="rounded-full border border-red-400/40 bg-red-400/10 px-2 py-0.5 text-[10px] font-medium text-red-300"
                      >
                        missing: {m}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {report.issues.length > 0 && (
              <div className="rounded-2xl border border-line bg-surface/40 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                  Issues
                </p>
                <ul className="mt-2 space-y-2">
                  {report.issues.map((i, n) => (
                    <li key={n} className="flex gap-2 text-[12px] leading-5">
                      <span
                        className={
                          i.severity === "high"
                            ? "text-red-400"
                            : i.severity === "med"
                              ? "text-amber-400"
                              : "text-sky-400"
                        }
                      >
                        {i.severity === "high" ? "●" : i.severity === "med" ? "◐" : "○"}
                      </span>
                      <span className="text-body">
                        <span className="font-semibold text-ink">{i.area}: </span>
                        {i.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.strengths.length > 0 && (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
                  Working
                </p>
                <ul className="mt-2 space-y-1.5">
                  {report.strengths.map((s, n) => (
                    <li key={n} className="flex gap-2 text-[12px] leading-5 text-body">
                      <span className="text-emerald-400">✓</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.foundKeywords.length > 0 && (
              <div className="rounded-2xl border border-line bg-surface/40 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                  Compliance keywords found ({report.foundKeywords.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {report.foundKeywords.map((k) => (
                    <span
                      key={k}
                      className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300"
                    >
                      {k}
                    </span>
                  ))}
                </div>
                {report.missingKeywords.length > 0 && (
                  <p className="mt-2.5 text-[11px] leading-4 text-faint">
                    Consider adding: {report.missingKeywords.slice(0, 8).join(", ")}…
                  </p>
                )}
              </div>
            )}
            </div>
            </SignupGate>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-line p-8 text-center">
            <p className="text-sm text-muted">
              Paste a resume on the left — the report builds live.
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-line bg-surface/40 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Compliance bullet rewrites
          </p>
          <div className="mt-2 space-y-3">
            {REWRITE_EXAMPLES.slice(0, 3).map((r, i) => (
              <div key={i} className="rounded-lg border border-line/60 p-3">
                <p className="text-[11px] text-faint line-through">{r.before}</p>
                <p className="mt-1 text-[11.5px] font-medium leading-5 text-emerald-300">
                  {r.after}
                </p>
                <p className="mt-1 text-[10px] text-faint">{r.why}</p>
              </div>
            ))}
          </div>
          <Link
            href="/jd-gap"
            className="mt-3 inline-block text-[11px] font-medium text-emerald-400 hover:underline"
          >
            Need the skill-gap map instead? → JD analyzer
          </Link>
        </div>
      </div>
    </div>
  );
}
