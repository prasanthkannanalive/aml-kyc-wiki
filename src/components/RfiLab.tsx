"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { RFI_EXERCISES as RFI_EXERCISES_SRC, type RfiExercise } from "@/lib/rfi-lab-data";

/* ------------------------------------------------------------------ */
/* RFI / Production-Order Lab — draft information requests and LE     */
/* responses. Scored on coverage of legally-sufficient elements —     */
/* the checklist mirrors what makes a request answerable.             */
/* ------------------------------------------------------------------ */

function scoreDraft(ex: RfiExercise, text: string) {
  const lower = text.toLowerCase();
  const covered = ex.elements.map((el) => {
    const hit = el.patterns.some((p) =>
      new RegExp(p, "i").test(lower)
    );
    return { ...el, hit };
  });
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const coverage = covered.filter((c) => c.hit).length / ex.elements.length;
  const lengthOk = words >= 40;
  // 70% element coverage + minimum length = passable draft
  const score = Math.round(
    coverage * 80 + (lengthOk ? 20 : Math.min(20, (words / 40) * 20))
  );
  return { covered, coverage, words, score };
}

export default function RfiLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users draft the first request only.
  const RFI_EXERCISES = preview ? RFI_EXERCISES_SRC.slice(0, 1) : RFI_EXERCISES_SRC;
  const [idx, setIdx] = useState(0);
  const [drafts, setDrafts] = useState<string[]>(
    RFI_EXERCISES.map(() => "")
  );
  const [scored, setScored] = useState<boolean[]>(
    RFI_EXERCISES.map(() => false)
  );
  const [done, setDone] = useState(false);

  const ex = RFI_EXERCISES[idx];
  const result = useMemo(
    () => (scored[idx] ? scoreDraft(ex, drafts[idx]) : null),
    [scored, idx, drafts, ex]
  );

  const total = RFI_EXERCISES.reduce((acc, e, i) => {
    if (!scored[i]) return acc;
    return acc + scoreDraft(e, drafts[i]).score;
  }, 0);

  const grade = () => {
    if (drafts[idx].trim().length < 10) return;
    setScored((s) => s.map((v, i) => (i === idx ? true : v)));
  };

  const next = () => {
    if (idx === RFI_EXERCISES.length - 1) {
      setDone(true);
      return;
    }
    setIdx((i) => i + 1);
  };

  const reset = () => {
    setIdx(0);
    setDrafts(RFI_EXERCISES.map(() => ""));
    setScored(RFI_EXERCISES.map(() => false));
    setDone(false);
  };

  if (done) {
    const avg = Math.round(total / RFI_EXERCISES.length);
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Drafting review complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {avg >= 80
            ? "Submission-ready drafts"
            : avg >= 60
              ? "Workable but incomplete"
              : avg >= 40
                ? "Missing the legal elements"
                : "Rewrite from scratch"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          Average coverage {avg}/100 across {RFI_EXERCISES.length} instruments.
          A request missing its legal basis or deadline gets bounced — or worse,
          answered with nothing. In real practice, MLROs edit these before they
          go out; the checklist is the floor, not the ceiling.
        </p>
        <div className="mt-4 space-y-1.5">
          {RFI_EXERCISES.map((e, i) => (
            <div
              key={e.id}
              className="flex items-center justify-between rounded-lg border border-line bg-surface/50 px-3 py-2 text-xs"
            >
              <span className="font-mono text-faint">{e.channel}</span>
              <span className="text-muted">{e.title}</span>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                  scored[i]
                    ? scoreDraft(e, drafts[i]).score >= 70
                      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                      : "border-amber-400/40 bg-amber-400/10 text-amber-300"
                    : "border-zinc-600 bg-zinc-800/50 text-zinc-500"
                }`}
              >
                {scored[i] ? `${scoreDraft(e, drafts[i]).score}/100` : "not graded"}
              </span>
            </div>
          ))}
        </div>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Draft again
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {RFI_EXERCISES_SRC.length} exercises with Pro →
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          RFI Lab · instrument {idx + 1}/{RFI_EXERCISES.length}
        </p>
        <div className="flex gap-1">
          {RFI_EXERCISES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-4 rounded-full ${
                scored[i]
                  ? "bg-emerald-400"
                  : i === idx
                    ? "bg-emerald-400/60"
                    : "bg-zinc-700"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-muted">
            {ex.channel}
          </span>
          <h3 className="text-lg font-bold text-ink">{ex.title}</h3>
        </div>
        <p className="mt-2 text-[13px] leading-5 text-muted">{ex.scenario}</p>
        <p className="mt-1 text-[12px] text-faint">
          To: {ex.recipient} · {ex.deadlineNote}
        </p>

        <textarea
          value={drafts[idx]}
          onChange={(e) => {
            const v = e.target.value;
            setDrafts((d) => d.map((x, i) => (i === idx ? v : x)));
            setScored((s) => s.map((x, i) => (i === idx ? false : x)));
          }}
          disabled={scored[idx]}
          rows={10}
          placeholder={`Draft your ${ex.channel.toLowerCase()} here… include the legal basis, specific requests, deadlines and confidentiality handling.`}
          className="mt-3 w-full rounded-xl border border-line bg-black/40 p-3 font-mono text-[12.5px] leading-6 text-slate-200 placeholder:text-slate-600 focus:border-emerald-400/50 focus:outline-none disabled:opacity-80"
        />

        {!scored[idx] ? (
          <button
            onClick={grade}
            disabled={drafts[idx].trim().length < 10}
            className="mt-3 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
          >
            Grade coverage
          </button>
        ) : (
          result && (
            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-line bg-black/30 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                  Element coverage — {result.covered.filter((c) => c.hit).length}/{ex.elements.length} · {result.words} words
                </p>
                <div className="mt-2 space-y-1">
                  {result.covered.map((c) => (
                    <div key={c.id} className="flex items-start gap-2 text-[12px]">
                      <span
                        className={`mt-0.5 font-mono text-[10px] font-bold ${
                          c.hit ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {c.hit ? "✓" : "✗"}
                      </span>
                      <span className={c.hit ? "text-muted" : "text-rose-300/90"}>
                        {c.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-amber-400/25 bg-amber-400/5 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                  What strong drafts include
                </p>
                <ul className="mt-1.5 space-y-1">
                  {ex.modelPoints.map((m, i) => (
                    <li key={i} className="flex gap-2 text-[12px] leading-5 text-muted">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-300/70" />
                      {m}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={next}
                className="w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
              >
                {idx === RFI_EXERCISES.length - 1
                  ? "See drafting score"
                  : "Next instrument"}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
