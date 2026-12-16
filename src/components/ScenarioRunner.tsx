"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PreviewTeaser } from "@/components/PreviewTeaser";
import { AnimatePresence, motion } from "motion/react";
import { PLAYGROUND_SCENARIOS, SCENARIO_CATS, DIFF_LABEL, type PlaygroundScenario } from "@/lib/playground";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Result {
  s: PlaygroundScenario;
  picked: number;
}

export default function ScenarioRunner({ initialCat = "All", preview = false }: { initialCat?: string; preview?: boolean }) {
  const [cat, setCat] = useState<string>(initialCat);
  const [diff, setDiff] = useState<number>(0); // 0 = all
  const [queue, setQueue] = useState<PlaygroundScenario[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [showReview, setShowReview] = useState(false);

  const filtered = useMemo(
    () =>
      PLAYGROUND_SCENARIOS.filter(
        (s) => (cat === "All" || s.cat === cat) && (diff === 0 || s.diff === diff)
      ),
    [cat, diff]
  );

  const start = (count = 10) => {
    // Free preview: one scenario per run, no shuffling the paid bank open.
    const pool = preview
      ? filtered.slice(0, 1)
      : shuffle(filtered).slice(0, Math.min(count, filtered.length));
    setQueue(pool);
    setIdx(0);
    setPicked(null);
    setScore(0);
    setAnswered(0);
    setDone(false);
    setResults([]);
    setStreak(0);
    setBestStreak(0);
    setShowReview(false);
  };

  const cur = queue[idx];

  const choose = (oi: number) => {
    if (picked !== null || !cur) return;
    setPicked(oi);
    setAnswered((a) => a + 1);
    setResults((r) => [...r, { s: cur, picked: oi }]);
    if (oi === cur.answer) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const n = s + 1;
        setBestStreak((b) => Math.max(b, n));
        return n;
      });
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (idx + 1 >= queue.length) {
      setDone(true);
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "quiz", id: "playground-scenarios" }),
      }).catch(() => {});
    } else {
      setIdx(idx + 1);
      setPicked(null);
    }
  };

  // keyboard: 1-4 answer, Enter/→ next
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) return;
      if (cur && picked === null && ["1", "2", "3", "4"].includes(e.key)) {
        choose(Number(e.key) - 1);
      } else if (
        cur &&
        picked !== null &&
        (e.key === "Enter" || e.key === "ArrowRight")
      ) {
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, picked, idx, done, queue.length]);

  const pct = answered ? Math.round((score / answered) * 100) : 0;
  const missed = results.filter((r) => r.picked !== r.s.answer);

  // per-category accuracy for the debrief
  const catStats = useMemo(() => {
    const m = new Map<string, { c: number; n: number }>();
    for (const r of results) {
      const cur2 = m.get(r.s.cat) ?? { c: 0, n: 0 };
      cur2.n += 1;
      if (r.picked === r.s.answer) cur2.c += 1;
      m.set(r.s.cat, cur2);
    }
    return [...m.entries()].sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
  }, [results]);

  return (
    <div>
      {/* controls */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-xs text-ink"
        >
          <option value="All">All categories</option>
          {SCENARIO_CATS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={diff}
          onChange={(e) => setDiff(Number(e.target.value))}
          className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-xs text-ink"
        >
          <option value={0}>All difficulties</option>
          {[5, 4, 3, 2, 1].map((d) => (
            <option key={d} value={d}>{DIFF_LABEL[d]} only</option>
          ))}
        </select>
        <button
          onClick={() => start(preview ? 1 : 10)}
          className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
        >
          {preview ? "▶ Try a free scenario" : "▶ Start 10-scenario run"}
        </button>
        {!preview && (
          <button
            onClick={() => start(filtered.length)}
            className="rounded-lg border border-line px-4 py-2 text-xs font-medium text-muted hover:text-ink"
          >
            All {filtered.length} filtered
          </button>
        )}
        <span className="ml-auto flex items-center gap-3 text-xs text-muted">
          {streak >= 2 && (
            <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 font-semibold text-amber-300">
              🔥 {streak} streak
            </span>
          )}
          {score}/{answered} correct · {pct}%
        </span>
      </div>

      {/* scenario card */}
      {done ? (
        <div className="mt-6">
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-8 text-center">
            <p className="font-mono text-3xl font-bold text-ink">{score}/{queue.length}</p>
            <p className="mt-1 text-sm text-muted">
              {pct >= 80 ? "Veteran-level judgment — these scenarios don't rattle you." :
               pct >= 60 ? "Solid. Review the misses — they're the ones interviewers love." :
               "The hard ones got you. Work through the categories you missed and retry."}
            </p>
            {bestStreak >= 3 && (
              <p className="mt-1 text-xs text-amber-300">
                Best streak: {bestStreak} in a row 🔥
              </p>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button onClick={() => start(preview ? 1 : 10)} className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300">
                New run
              </button>
              {preview && (
                <Link
                  href="/pricing#get-pro"
                  className="rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20"
                >
                  Unlock all {PLAYGROUND_SCENARIOS.length} scenarios with Pro →
                </Link>
              )}
              {missed.length > 0 && (
                <button
                  onClick={() => setShowReview((v) => !v)}
                  className="rounded-lg border border-line px-4 py-2 text-xs font-medium text-muted hover:text-ink"
                >
                  {showReview ? "Hide review" : `Review ${missed.length} miss${missed.length > 1 ? "es" : ""}`}
                </button>
              )}
            </div>
            {preview && (
              <div className="mt-4">
                <PreviewTeaser
                  total={PLAYGROUND_SCENARIOS.length}
                  unit="scenarios"
                  names={filtered.slice(1, 4).map((s) => s.title)}
                />
              </div>
            )}
          </div>

          {/* category accuracy breakdown */}
          {catStats.length > 1 && (
            <div className="mt-4 rounded-xl border border-line bg-surface/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Accuracy by typology
              </p>
              <div className="mt-2 space-y-1.5">
                {catStats.map(([c, v]) => {
                  const a = Math.round((v.c / v.n) * 100);
                  return (
                    <div key={c} className="flex items-center gap-2 text-xs">
                      <span className="w-44 truncate text-muted">{c}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className={`h-full rounded-full ${a >= 70 ? "bg-emerald-400" : a >= 40 ? "bg-amber-400" : "bg-red-400"}`}
                          style={{ width: `${a}%` }}
                        />
                      </div>
                      <span className="w-14 text-right font-mono text-[10px] text-muted">
                        {v.c}/{v.n}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* missed-scenario review */}
          {showReview && missed.length > 0 && (
            <div className="mt-4 space-y-2">
              {missed.map((r, i) => (
                <details
                  key={i}
                  className="rounded-xl border border-red-400/30 bg-red-400/5 p-4"
                >
                  <summary className="cursor-pointer text-sm font-semibold text-ink">
                    <span className="mr-2 font-mono text-[10px] text-red-300">
                      {r.s.cat} · diff {r.s.diff}
                    </span>
                    {r.s.title}
                  </summary>
                  <p className="mt-2 text-xs leading-5 text-muted">{r.s.situation}</p>
                  <p className="mt-2 text-xs leading-5">
                    <span className="font-semibold text-red-300">You picked: </span>
                    <span className="text-body">{r.s.options[r.picked]}</span>
                  </p>
                  <p className="mt-1 text-xs leading-5">
                    <span className="font-semibold text-emerald-300">Correct: </span>
                    <span className="text-body">{r.s.options[r.s.answer]}</span>
                  </p>
                  <p className="mt-2 border-t border-line/60 pt-2 text-xs leading-5 text-muted">
                    {r.s.why}
                  </p>
                </details>
              ))}
            </div>
          )}
        </div>
      ) : cur ? (
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-full border border-line bg-surface/60 px-2.5 py-0.5 font-mono text-muted">
              #{cur.id} · {cur.cat}
            </span>
            <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-semibold text-amber-300">
              {DIFF_LABEL[cur.diff]}
            </span>
            <span className="text-muted">{idx + 1}/{queue.length}</span>
            {streak >= 2 && (
              <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 font-semibold text-amber-300">
                🔥 {streak}
              </span>
            )}
          </div>
          <h3 className="mt-3 text-lg font-bold text-ink">{cur.title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{cur.situation}</p>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {cur.options.map((opt, oi) => {
              const isPicked = picked === oi;
              const isCorrect = cur.answer === oi;
              const showResult = picked !== null;
              return (
                <button
                  key={oi}
                  onClick={() => choose(oi)}
                  disabled={picked !== null}
                  className={`rounded-lg border px-3 py-2.5 text-left text-xs leading-5 transition-colors ${
                    showResult && isCorrect
                      ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                      : showResult && isPicked && !isCorrect
                        ? "border-red-400/50 bg-red-400/10 text-red-300"
                        : isPicked
                          ? "border-emerald-400/50 bg-emerald-400/10 text-ink"
                          : "border-line bg-surface/60 text-muted hover:border-emerald-400/40 hover:text-ink"
                  }`}
                >
                  <span className="mr-1.5 font-mono text-[10px] text-faint">{oi + 1}</span>
                  {opt}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {picked !== null && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-xl border border-line bg-surface/50 p-4"
              >
                <p className="text-xs font-semibold text-ink">
                  {picked === cur.answer ? "✓ Correct" : "✗ Not quite"}
                </p>
                <p className="mt-1.5 text-xs leading-5 text-muted">{cur.why}</p>
                <div className="mt-3 flex items-center gap-3">
                  <button onClick={next} className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300">
                    {idx + 1 >= queue.length ? "See results" : "Next scenario →"}
                  </button>
                  <span className="text-[10px] text-faint">press Enter ↵</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div className="mt-6 flex h-48 items-center justify-center rounded-xl border border-dashed border-line text-sm text-muted">
          Pick a category or difficulty, then start a run — {PLAYGROUND_SCENARIOS.length} scenarios across {SCENARIO_CATS.length} typologies. Keys <kbd className="rounded border border-line px-1 font-mono text-[10px]">1–4</kbd> answer, <kbd className="rounded border border-line px-1 font-mono text-[10px]">Enter</kbd> continues.
        </div>
      )}
    </div>
  );
}
