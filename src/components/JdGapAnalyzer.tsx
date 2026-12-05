"use client";

import { useState } from "react";
import Link from "next/link";
import { analyzeJd } from "@/lib/jd-skills";
import SignupGate from "@/components/SignupGate";

export default function JdGapAnalyzer() {
  const [jd, setJd] = useState("");
  const [result, setResult] = useState<ReturnType<typeof analyzeJd> | null>(null);

  const run = () => {
    if (jd.trim().length < 40) return;
    setResult(analyzeJd(jd));
  };

  return (
    <div className="rounded-2xl border border-line bg-surface/60 p-5">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
        JD gap analyzer
      </p>
      <h2 className="mt-1 text-base font-bold text-ink">Paste any job description</h2>
      <p className="mt-1 text-[11.5px] leading-5 text-muted">
        Paste a Naukri/LinkedIn JD — we scan it for the skills employers screen
        for and map each one to the exact drill that covers it.
      </p>
      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        rows={6}
        placeholder="Paste the job description here — responsibilities, requirements, nice-to-haves…"
        className="mt-3 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-[12.5px] leading-6 text-ink outline-none placeholder:text-faint focus:border-emerald-400/50"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          onClick={run}
          disabled={jd.trim().length < 40}
          className="rounded-xl bg-emerald-400 px-4 py-2 text-[12px] font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
        >
          Analyze my gap →
        </button>
        {jd.trim().length > 0 && jd.trim().length < 40 && (
          <span className="text-[10px] text-faint">paste at least a few lines</span>
        )}
      </div>

      {result && (
        <div className="mt-4 border-t border-line/60 pt-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            {result.matches.length} skill area{result.matches.length === 1 ? "" : "s"} detected in this JD
          </p>
          {result.matches.length === 0 ? (
            <p className="mt-2 text-[12px] leading-5 text-muted">
              No compliance keywords detected — try pasting the full JD including
              requirements and nice-to-haves.
            </p>
          ) : (
            <SignupGate teaser="Create a free account to see which skills this JD wants — and the exact drills that cover each one">
            <ul className="mt-2.5 space-y-2">
              {result.matches.map(({ skill, hits }) => (
                <li key={skill.id} className="rounded-lg border border-line/60 bg-surface-2/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12.5px] font-semibold text-ink">{skill.label}</p>
                    <Link
                      href={skill.href}
                      className="text-[11px] font-medium text-emerald-400 hover:underline"
                    >
                      {skill.cta} →
                    </Link>
                  </div>
                  <p className="mt-1 text-[10.5px] leading-4 text-muted">{skill.note}</p>
                  <p className="mt-1.5 flex flex-wrap gap-1">
                    {hits.slice(0, 6).map((h) => (
                      <code key={h} className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[9px] text-sky-300/90">
                        {h}
                      </code>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
            </SignupGate>
          )}
          <p className="mt-3 text-[10px] leading-4 text-faint">
            Keyword scan, not AI — it catches the terms JDs actually use. For a
            tailored interview deck, save the role and use{" "}
            <Link href="/interview-prep" className="text-emerald-400 hover:underline">
              interview prep
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}
