"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import type { SprintQuestion } from "@/lib/sprint";
import { SPRINT_MINUTES } from "@/lib/sprint";
import ShareButtons from "@/components/ShareButtons";

interface BoardEntry {
  key: string;
  name: string;
  score: number;
  ts: string;
}

const LS_NAME = "aml-challenge-name";
const LS_KEY = "aml-challenge-key";

function anonKey(): string {
  try {
    let k = localStorage.getItem(LS_KEY);
    if (!k) {
      k = `a:${crypto.randomUUID()}`;
      localStorage.setItem(LS_KEY, k);
    }
    return k;
  } catch {
    return "a:guest";
  }
}

function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export default function SprintRun({
  weekKey,
  questions,
}: {
  weekKey: string;
  questions: SprintQuestion[];
}) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [picks, setPicks] = useState<string[]>([]);
  const [phase, setPhase] = useState<"play" | "submit" | "done">("play");
  const [name, setName] = useState("");
  const [authed, setAuthed] = useState(false);
  const [board, setBoard] = useState<BoardEntry[] | null>(null);
  const [rank, setRank] = useState<number | null>(null);
  const [myKey, setMyKey] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const score = useMemo(() => results.filter(Boolean).length, [results]);
  const total = questions.length;
  const finished = results.length >= total;
  const q = questions[Math.min(idx, total - 1)];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await fetch("/api/auth/me").then((r) => r.json());
        if (cancelled) return;
        if (me?.user) {
          setAuthed(true);
          setName(me.user.name || me.user.email || "");
          setMyKey(`u:${me.user.id}`);
        } else {
          setMyKey(anonKey());
          try {
            setName(localStorage.getItem(LS_NAME) ?? "");
          } catch {}
        }
      } catch {
        if (!cancelled) setMyKey(anonKey());
      }
    })();
    fetch(`/api/challenge?day=${weekKey}`)
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled && j?.ok) setBoard(j.board);
      })
      .catch(() => {});
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => {
      cancelled = true;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [weekKey]);

  useEffect(
    () => () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    },
    []
  );

  const choose = (oi: number) => {
    if (picked !== null || finished) return;
    const correct = q.options[oi] === q.answer;
    setPicked(oi);
    const nr = [...results, correct];
    setResults(nr);
    setPicks((p) => [...p, q.options[oi]]);
    advanceTimer.current = setTimeout(() => {
      setPicked(null);
      if (idx + 1 >= total) {
        setPhase("submit");
      } else {
        setIdx(idx + 1);
      }
    }, 900);
  };

  const submit = async () => {
    if (busy || !myKey) return;
    setBusy(true);
    setError("");
    try {
      const trimmed = name.trim();
      if (!authed && trimmed) {
        try {
          localStorage.setItem(LS_NAME, trimmed);
        } catch {}
      }
      const res = await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day: weekKey,
          name: trimmed || "Player",
          answers: picks,
          key: myKey,
        }),
      });
      const j = await res.json();
      if (!j?.ok) throw new Error("submit failed");
      setBoard(j.board);
      setRank(j.rank);
      setPhase("done");
    } catch {
      setError("Could not submit — try again.");
    } finally {
      setBusy(false);
    }
  };

  const shareText = `I scored ${score}/${total} on this week's AML/KYC triage sprint (${weekKey.replace("sprint-", "Week ")})${rank ? ` — rank #${rank}` : ""} on amlkyc.wiki/sprint`;
  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const verdictColor =
    score >= 9 ? "text-emerald-400" : score >= 6 ? "text-amber-400" : "text-red-400";

  return (
    <div className="rounded-2xl border border-line bg-surface/40 p-6">
      {/* header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] text-faint">
          {weekKey.replace("sprint-", "Sprint · Week ")} · {total} calls ·{" "}
          {SPRINT_MINUTES} min target
        </p>
        <p className="font-mono text-[11px] font-bold text-sky-300">
          ⏱ {fmtTime(elapsed)}
        </p>
      </div>

      {/* play */}
      {phase !== "done" && !finished && (
        <div className="mt-5">
          <div className="flex items-center justify-between text-[11px] text-muted">
            <span>
              Call {Math.min(idx + 1, total)}/{total} · {score} correct
            </span>
            <div className="flex gap-1">
              {results.map((r, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-4 rounded-full ${r ? "bg-emerald-400" : "bg-red-400/70"}`}
                />
              ))}
            </div>
          </div>
          <motion.div
            key={`q-${idx}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-xl border border-line bg-surface p-5"
          >
            <p className="text-sm font-semibold leading-6 text-ink">{q.q}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {q.options.map((o, oi) => {
                const isPicked = picked === oi;
                const isAnswer = o === q.answer;
                return (
                  <button
                    key={o}
                    onClick={() => choose(oi)}
                    disabled={picked !== null}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-[12.5px] font-medium transition-colors ${
                      picked === null
                        ? "border-line text-body hover:border-emerald-400/50 hover:text-ink"
                        : isAnswer
                          ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                          : isPicked
                            ? "border-red-400/60 bg-red-400/10 text-red-300"
                            : "border-line/50 text-faint"
                    }`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
            {picked !== null && q.why && (
              <p className="mt-3 rounded-lg border border-line/60 bg-surface-2/50 p-3 text-[11.5px] leading-5 text-muted">
                <span className="font-semibold text-ink">Why: </span>
                {q.why}
              </p>
            )}
          </motion.div>
        </div>
      )}

      {/* submit name */}
      {phase === "submit" && (
        <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5 text-center">
          <p className={`font-mono text-3xl font-bold ${verdictColor}`}>
            {score}/{total}
          </p>
          <p className="mt-1 text-sm text-muted">
            {score === total
              ? "Perfect sprint — elite disposition."
              : score >= 7
                ? "Strong shift — review the misses below."
                : "Tough queue — the daily challenge builds this instinct."}
          </p>
          <p className="mt-1 font-mono text-[11px] text-faint">
            finished in {fmtTime(elapsed)}
          </p>
          <div className="mx-auto mt-4 flex max-w-sm flex-col gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={authed ? "Signed in — name auto-used" : "Display name for the board"}
              disabled={authed}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none placeholder:text-faint focus:border-emerald-400/50 disabled:opacity-60"
            />
            <button
              onClick={submit}
              disabled={busy}
              className="rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
            >
              {busy ? "Submitting…" : "Submit to this week's board"}
            </button>
            {error && <p className="text-xs text-red-400">{error}</p>}
          </div>
        </div>
      )}

      {/* results + board */}
      {phase === "done" && (
        <div className="mt-6">
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5 text-center">
            <p className={`font-mono text-3xl font-bold ${verdictColor}`}>
              {score}/{total}
            </p>
            {rank !== null && (
              <p className="mt-1 text-sm font-semibold text-ink">
                Rank #{rank} this week
                {rank <= 5 && " 🏆"}
              </p>
            )}
            <p className="mt-1 font-mono text-[11px] text-faint">
              {fmtTime(elapsed)} · {weekKey.replace("sprint-", "Week ")}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={copyShare}
                className="rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
              >
                {copied ? "✓ Copied — paste anywhere" : "Copy share text"}
              </button>
              <ShareButtons
                title={`AML/KYC weekly sprint: ${score}/${total}`}
                text={`I scored ${score}/${total} on this week's AML/KYC triage sprint`}
                path="/sprint"
              />
            </div>
          </div>

          {/* per-question review */}
          <div className="mt-4 space-y-2">
            {questions.map((qq, i) => {
              const correct = results[i];
              return (
                <details
                  key={i}
                  className="rounded-lg border border-line/60 bg-surface/40 p-3"
                >
                  <summary className="flex cursor-pointer items-start gap-2 text-[12px]">
                    <span className={correct ? "text-emerald-400" : "text-red-400"}>
                      {correct ? "✓" : "✗"}
                    </span>
                    <span className="text-body">{qq.q}</span>
                  </summary>
                  {!correct && (
                    <p className="mt-2 pl-5 text-[11px] leading-5 text-muted">
                      Correct: <span className="font-semibold text-emerald-300">{qq.answer}</span>
                      {qq.why && <> — {qq.why}</>}
                    </p>
                  )}
                </details>
              );
            })}
          </div>

          {/* board */}
          <div className="mt-5 rounded-xl border border-line bg-surface/50 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              This week&apos;s board
            </p>
            {board && board.length > 0 ? (
              <ol className="mt-2 space-y-1">
                {board.slice(0, 10).map((e, i) => {
                  const mine = myKey && e.key === myKey;
                  return (
                    <li
                      key={e.key}
                      className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-[12px] ${
                        mine ? "bg-emerald-400/10 font-semibold text-emerald-300" : "text-body"
                      }`}
                    >
                      <span>
                        {i + 1}. {e.name}
                        {mine && " (you)"}
                      </span>
                      <span className="font-mono text-[11px] text-muted">
                        {e.score}/{total}
                      </span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-2 text-[12px] text-muted">No scores yet — be the first.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
