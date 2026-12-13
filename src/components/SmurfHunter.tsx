"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Smurf Hunter — a timed classification game. Each round shows a mini
 *  transaction pattern; the player calls it "Structuring" or "Normal".
 *  Score, streak and combo multiplier — the AML version of a spot-the-diff
 *  arcade game. */

type Verdict = "structuring" | "normal";

interface Round {
  amounts: number[];
  gaps: string; // e.g. "same day", "over 3 days"
  verdict: Verdict;
  why: string;
}

const rnd = (min: number, max: number) => Math.floor(min + Math.random() * (max - min));
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function makeRound(): Round {
  const kind = Math.random() < 0.5 ? "structuring" : "normal";
  if (kind === "structuring") {
    const n = rnd(4, 7);
    const base = pick([8800, 9200, 9400, 9600, 9800, 9950]);
    const amounts = Array.from({ length: n }, (_, i) => base + rnd(-250, 250) * (i % 2 ? 1 : -1));
    return {
      amounts: amounts.map((a) => Math.max(5000, Math.round(a))),
      gaps: pick(["all within 48 hours", "same week", "across 5 days"]),
      verdict: "structuring",
      why: "Multiple deposits clustered just under the $10,000 CTR line — deliberate sizing to avoid reporting.",
    };
  }
  // normal patterns
  const pattern = rnd(0, 2);
  if (pattern === 0) {
    const amounts = Array.from({ length: rnd(3, 6) }, () => rnd(15, 900));
    return {
      amounts,
      gaps: pick(["over a month", "weekly", "irregular"]),
      verdict: "normal",
      why: "Small varied amounts spread over time — consistent with everyday spending.",
    };
  }
  if (pattern === 1) {
    return {
      amounts: [rnd(12000, 45000)],
      gaps: "single transaction",
      verdict: "normal",
      why: "One large deposit — reportable on its own, but a single event is not structuring.",
    };
  }
  return {
    amounts: Array.from({ length: rnd(4, 6) }, () => rnd(2000, 8000)),
    gaps: "over 6 weeks",
    verdict: "normal",
    why: "Moderate amounts well below the threshold spread over weeks — ordinary cash flow.",
  };
}

const ROUND_TIME = 12; // seconds per round
const TOTAL_ROUNDS = 10;

export default function SmurfHunter() {
  const [phase, setPhase] = useState<"idle" | "playing" | "done">("idle");
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastResult, setLastResult] = useState<"correct" | "wrong" | null>(null);
  const [current, setCurrent] = useState<Round | null>(null);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  const nextRound = useCallback((r: number) => {
    setCurrent(makeRound());
    setTimeLeft(ROUND_TIME);
    setLastResult(null);
    setRound(r);
  }, []);

  const start = () => {
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setPhase("playing");
    nextRound(1);
  };

  // countdown per round
  useEffect(() => {
    if (phase !== "playing") return;
    timer.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          // timeout = wrong answer
          setLastResult("wrong");
          setStreak(0);
          setTimeout(() => {
            setRound((r) => {
              if (r >= TOTAL_ROUNDS) {
                setPhase("done");
                stopTimer();
                return r;
              }
              nextRound(r + 1);
              return r + 1;
            });
          }, 900);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return stopTimer;
  }, [phase, round, nextRound]);

  const answer = (v: Verdict) => {
    if (!current || lastResult) return;
    const ok = v === current.verdict;
    setLastResult(ok ? "correct" : "wrong");
    if (ok) {
      const ns = streak + 1;
      setStreak(ns);
      setBestStreak((b) => Math.max(b, ns));
      // combo: streak multiplier, cap x5
      setScore((sc) => sc + 100 + Math.min(ns, 5) * 25);
    } else {
      setStreak(0);
    }
    setTimeout(() => {
      setRound((r) => {
        if (r >= TOTAL_ROUNDS) {
          setPhase("done");
          stopTimer();
          return r;
        }
        nextRound(r + 1);
        return r + 1;
      });
    }, 1100);
  };

  const grade =
    score >= 1400 ? "S — Senior Investigator" :
    score >= 1000 ? "A — Lead Analyst" :
    score >= 600 ? "B — Analyst" :
    score >= 300 ? "C — Trainee" : "D — Needs more reps";

  return (
    <div className="rounded-2xl border border-line bg-surface/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-ink">Smurf Hunter</h3>
          <p className="mt-0.5 text-[11px] text-muted">
            {TOTAL_ROUNDS} rounds · {ROUND_TIME}s each · call it before the clock dies
          </p>
        </div>
        {phase === "playing" && (
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono text-amber-300">⏱ {timeLeft}s</span>
            <span className="text-muted">Round {Math.min(round, TOTAL_ROUNDS)}/{TOTAL_ROUNDS}</span>
            <span className="font-bold text-emerald-300">{score}</span>
            {streak >= 2 && (
              <span className="rounded-full bg-orange-400/15 px-2 py-0.5 font-bold text-orange-300">
                🔥 {streak} streak
              </span>
            )}
          </div>
        )}
      </div>

      {phase === "idle" && (
        <div className="mt-5 text-center">
          <p className="mx-auto max-w-md text-xs leading-5 text-muted">
            Deposits appear one pattern at a time. Decide:{" "}
            <span className="font-semibold text-rose-300">structuring</span> (deliberately
            dodging the $10k CTR line) or{" "}
            <span className="font-semibold text-emerald-300">normal</span> money movement.
            Wrong calls reset your streak — speed builds your combo.
          </p>
          <button
            onClick={start}
            className="mt-4 rounded-lg bg-emerald-400 px-6 py-2.5 text-sm font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
          >
            Start hunting →
          </button>
        </div>
      )}

      {phase === "playing" && current && (
        <div className="mt-5">
          {/* transaction cards */}
          <div className="flex flex-wrap justify-center gap-2">
            {current.amounts.map((a, i) => (
              <div
                key={i}
                className={`rounded-lg border px-3 py-2 text-center font-mono text-xs ${
                  current.verdict === "structuring" && a > 9000
                    ? "border-amber-400/40 bg-amber-400/5 text-amber-200"
                    : "border-line bg-surface-2 text-body"
                }`}
              >
                <span className="block text-[9px] uppercase text-muted">deposit</span>
                ${a.toLocaleString()}
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[11px] text-muted">
            {current.amounts.length} deposits · {current.gaps}
          </p>

          {lastResult === null ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={() => answer("structuring")}
                className="rounded-xl border border-rose-400/40 bg-rose-400/5 py-3 text-sm font-bold text-rose-300 transition-colors hover:bg-rose-400/15"
              >
                🕵 Structuring
              </button>
              <button
                onClick={() => answer("normal")}
                className="rounded-xl border border-emerald-400/40 bg-emerald-400/5 py-3 text-sm font-bold text-emerald-300 transition-colors hover:bg-emerald-400/15"
              >
                ✓ Normal flow
              </button>
            </div>
          ) : (
            <div
              className={`mt-4 rounded-xl border p-3 text-center text-xs ${
                lastResult === "correct"
                  ? "border-emerald-400/40 bg-emerald-400/5 text-emerald-200"
                  : "border-rose-400/40 bg-rose-400/5 text-rose-200"
              }`}
            >
              <p className="font-bold">
                {lastResult === "correct" ? "✓ Correct call" : "✗ Wrong — it was " + current.verdict}
              </p>
              <p className="mt-1 text-[11px] opacity-80">{current.why}</p>
            </div>
          )}
        </div>
      )}

      {phase === "done" && (
        <div className="mt-5 text-center">
          <p className="text-4xl font-bold text-ink">{score}</p>
          <p className="mt-1 text-sm font-bold text-amber-300">{grade}</p>
          <p className="mt-1 text-xs text-muted">
            Best streak: {bestStreak} · {score >= 1000 ? "You read transaction patterns like an analyst." : "Run it back — pattern recognition is a trained skill."}
          </p>
          <button
            onClick={start}
            className="mt-4 rounded-lg bg-emerald-400 px-6 py-2.5 text-sm font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
          >
            Play again
          </button>
        </div>
      )}
    </div>
  );
}
