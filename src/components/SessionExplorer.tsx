"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { LIFECYCLE_SESSIONS, sessionBySlug, type LifecycleSession } from "@/lib/sessions";
import { stageById } from "@/lib/lifecycle";
import { loadProgress, saveProgress } from "@/lib/session-progress";

const SPEEDS = [0.5, 1, 1.5, 2];
const TICK_MS = 2600;

/* Snake layout: nodes flow left→right on row 1, then right→left on row 2,
   so the packet travels a continuous path like a frame through a topology. */
function nodePositions(count: number) {
  const cols = Math.max(2, Math.ceil(count / 2));
  return Array.from({ length: count }, (_, i) => {
    let row = 0;
    let col = i;
    if (i >= cols) {
      row = 1;
      col = cols - 1 - (i - cols);
    }
    const x = cols === 1 ? 50 : 6 + (col / (cols - 1)) * 88;
    const y = row === 0 ? 24 : 76;
    return { x, y };
  });
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function SessionExplorer({ initialSlug }: { initialSlug?: string }) {
  const [slug, setSlug] = useState(initialSlug ?? LIFECYCLE_SESSIONS[0].slug);
  const [progress, setProgress] = useState<Record<string, { watched?: boolean; best?: number | null; orderBest?: number | null }>>({});

  useEffect(() => {
    // localStorage isn't available during SSR — load async after mount
    const t = setTimeout(() => setProgress(loadProgress()), 0);
    return () => clearTimeout(t);
  }, []);

  const refresh = useCallback(() => setProgress(loadProgress()), []);
  const session = sessionBySlug(slug) ?? LIFECYCLE_SESSIONS[0];

  return (
    <div className="grid gap-5 lg:grid-cols-[250px_1fr]">
      {/* session catalog — the "all protocols" list */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Sessions · {LIFECYCLE_SESSIONS.length}
        </p>
        <div className="mt-2 space-y-1.5">
          {LIFECYCLE_SESSIONS.map((s) => {
            const st = stageById(s.stage);
            const active = s.slug === session.slug;
            const p = progress[s.slug];
            return (
              <button
                key={s.slug}
                onClick={() => setSlug(s.slug)}
                className={`block w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? "border-emerald-400/50 bg-emerald-400/10"
                    : "border-line bg-surface/40 hover:border-emerald-400/30 hover:bg-surface/70"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-1.5 py-px font-mono text-[8px] font-semibold uppercase tracking-wide ${st.chip}`}>
                    {st.short}
                  </span>
                  <span className="flex items-center gap-1.5 font-mono text-[9px] text-faint">
                    {p?.watched && <span className="text-emerald-400" title="Watched">✓</span>}
                    {p?.best != null && <span title="Best exam score">{p.best}/{s.quiz.length}</span>}
                    <span>{s.steps.length} steps</span>
                  </span>
                </span>
                <span className={`mt-1.5 block text-xs font-semibold leading-4 ${active ? "text-emerald-300" : "text-ink"}`}>
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* player */}
      <SessionPlayer key={session.slug} session={session} onProgress={refresh} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Player                                                             */
/* ------------------------------------------------------------------ */

function SessionPlayer({
  session,
  onProgress,
}: {
  session: LifecycleSession;
  onProgress: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [view, setView] = useState<"network" | "sequence">("network");
  const [mode, setMode] = useState<"watch" | "exam">("watch");
  const [phase, setPhase] = useState<"q" | "order" | "done">("q");
  const [examIdx, setExamIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [orderScore, setOrderScore] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const step = session.steps[stepIdx];
  const positions = useMemo(() => nodePositions(session.nodes.length), [session.nodes.length]);

  // cumulative distance along the node path — the deterministic "wire"
  const path = useMemo(() => {
    const pts = positions;
    const cum: number[] = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }
    return { pts, cum, total: cum[cum.length - 1] };
  }, [positions]);

  const pointAt = useCallback(
    (d: number) => {
      const { pts, cum } = path;
      if (d <= 0) return pts[0];
      for (let i = 1; i < pts.length; i++) {
        if (d <= cum[i]) {
          const seg = cum[i] - cum[i - 1] || 1;
          const t = (d - cum[i - 1]) / seg;
          return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
        }
      }
      return pts[pts.length - 1];
    },
    [path]
  );

  /* ---- packet animation: eased rAF travel along the path, DOM-driven ---- */
  const dotRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const distRef = useRef(0);
  const rafRef = useRef<number>(0);
  const trailPos = useRef({ x: positions[0]?.x ?? 50, y: positions[0]?.y ?? 50 });

  const placeDot = useCallback(
    (d: number) => {
      const p = pointAt(d);
      distRef.current = d;
      if (dotRef.current) {
        dotRef.current.style.left = `${p.x}%`;
        dotRef.current.style.top = `${p.y}%`;
      }
      trailPos.current = p;
    },
    [pointAt]
  );

  useEffect(() => {
    const nodeIdx = session.steps[stepIdx].node;
    const target = path.cum[nodeIdx];
    const from = distRef.current;
    if (from === target) return;
    cancelAnimationFrame(rafRef.current);
    const dist = Math.abs(target - from);
    const dur = Math.min(1400, Math.max(450, dist * 14));
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      placeDot(from + (target - from) * easeInOut(t));
      // trail lerps toward the packet — cheap motion blur
      if (trailRef.current) {
        const tp = pointAt(distRef.current);
        trailPos.current.x += (tp.x - trailPos.current.x) * 0.22;
        trailPos.current.y += (tp.y - trailPos.current.y) * 0.22;
        trailRef.current.style.left = `${trailPos.current.x}%`;
        trailRef.current.style.top = `${trailPos.current.y}%`;
        trailRef.current.style.opacity = playing || t < 1 ? "0.5" : "0.35";
      }
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx, session.slug]);

  // initial placement (no animation on mount)
  useEffect(() => {
    placeDot(path.cum[session.steps[0].node]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // auto-advance playback
  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setStepIdx((i) => {
        if (i >= session.steps.length - 1) {
          setPlaying(false);
          saveProgress(session.slug, { watched: true });
          onProgress();
          return i;
        }
        return i + 1;
      });
    }, TICK_MS / speed);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, speed, session, onProgress]);

  const goto = (i: number) => {
    const ni = Math.max(0, Math.min(session.steps.length - 1, i));
    setStepIdx(ni);
    if (ni === session.steps.length - 1) {
      saveProgress(session.slug, { watched: true });
      onProgress();
    }
  };

  const done = stepIdx >= session.steps.length - 1 && !playing;

  const pickMode = (m: "watch" | "exam") => {
    setMode(m);
    if (m === "exam") {
      setPhase("q");
      setExamIdx(0);
      setAnswers(session.quiz.map(() => null));
      setOrderScore(null);
    }
  };

  const answerExam = (qi: number, oi: number) => {
    setAnswers((a) => {
      const n = [...a];
      n[qi] = oi;
      return n;
    });
    if (qi + 1 < session.quiz.length) setExamIdx(qi + 1);
  };

  const allAnswered = answers.every((a) => a !== null);
  const score = answers.filter((a, i) => a === session.quiz[i].answer).length;

  const finishQuestions = () => {
    if (allAnswered) setPhase("order");
  };

  const finishOrder = (sc: number) => {
    setOrderScore(sc);
    const bestPrev = loadProgress()[session.slug]?.best ?? -1;
    if (score > bestPrev) saveProgress(session.slug, { best: score, orderBest: sc });
    onProgress();
    setPhase("done");
  };

  const examTotal = session.quiz.length + session.order.length;

  // travelled portion of the path (for the SVG underlay)
  const travelledPath = useMemo(() => {
    const d = path.cum[session.steps[stepIdx].node];
    const pts: { x: number; y: number }[] = [path.pts[0]];
    for (let i = 1; i < path.pts.length; i++) {
      if (path.cum[i] <= d) pts.push(path.pts[i]);
      else {
        const seg = path.cum[i] - path.cum[i - 1] || 1;
        const t = (d - path.cum[i - 1]) / seg;
        pts.push({
          x: path.pts[i - 1].x + (path.pts[i].x - path.pts[i - 1].x) * t,
          y: path.pts[i - 1].y + (path.pts[i].y - path.pts[i - 1].y) * t,
        });
        break;
      }
    }
    return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  }, [path, session.steps, stepIdx]);

  const fullPath = useMemo(
    () => path.pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" "),
    [path]
  );

  const visitedNodes = useMemo(() => {
    const s = new Set<number>();
    for (let i = 0; i <= stepIdx; i++) s.add(session.steps[i].node);
    return s;
  }, [session.steps, stepIdx]);

  return (
    <div className="flex h-auto flex-col overflow-hidden rounded-2xl border border-line bg-surface/40 lg:h-[720px]">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 px-5 py-3.5">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Session · {stageById(session.stage).label}
          </p>
          <h3 className="text-sm font-bold text-ink">{session.title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-line p-0.5">
            {(["network", "sequence"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors ${
                  view === v ? "bg-sky-400/90 text-zinc-950" : "text-muted hover:text-ink"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="flex rounded-lg border border-line p-0.5">
            {(["watch", "exam"] as const).map((m) => (
              <button
                key={m}
                onClick={() => pickMode(m)}
                className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
                  mode === m ? "bg-emerald-400 text-zinc-950" : "text-muted hover:text-ink"
                }`}
              >
                {m === "watch" ? "Watch" : "Practice exam"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* diagram — flexes to fill available height */}
      <div className="relative min-h-[220px] flex-1">
        {view === "network" ? (
          <NetworkView
            session={session}
            positions={positions}
            fullPath={fullPath}
            travelledPath={travelledPath}
            stepIdx={stepIdx}
            visitedNodes={visitedNodes}
            dotRef={dotRef}
            trailRef={trailRef}
          />
        ) : (
          <SequenceView session={session} positions={positions} stepIdx={stepIdx} onSelect={goto} />
        )}
      </div>

      {/* controls */}
      <div className="flex flex-wrap items-center gap-3 border-b border-line/60 px-5 py-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => goto(stepIdx - 1)}
            disabled={stepIdx === 0}
            className="rounded-md border border-line px-2.5 py-1.5 text-xs text-muted transition-colors hover:text-ink disabled:opacity-40"
            aria-label="Previous step"
          >
            ‹
          </button>
          <button
            onClick={() => {
              if (done) {
                goto(0);
                setPlaying(true);
              } else setPlaying((p) => !p);
            }}
            className="rounded-md bg-emerald-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            {playing ? "Pause" : done ? "Replay" : stepIdx === 0 ? "Play" : "Resume"}
          </button>
          <button
            onClick={() => goto(stepIdx + 1)}
            disabled={stepIdx >= session.steps.length - 1}
            className="rounded-md border border-line px-2.5 py-1.5 text-xs text-muted transition-colors hover:text-ink disabled:opacity-40"
            aria-label="Next step"
          >
            ›
          </button>
        </div>
        <div className="flex items-center gap-1">
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`rounded px-1.5 py-1 font-mono text-[10px] transition-colors ${
                speed === s ? "bg-emerald-400/15 text-emerald-300" : "text-faint hover:text-ink"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
        <span className="ml-auto font-mono text-[11px] text-muted">
          Step {String(stepIdx + 1).padStart(2, "0")} / {String(session.steps.length).padStart(2, "0")}
        </span>
        <div className="hidden items-center gap-1 sm:flex">
          {session.steps.map((_, i) => (
            <button
              key={i}
              onClick={() => goto(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === stepIdx ? "w-4 bg-emerald-400" : i < stepIdx ? "w-1.5 bg-emerald-400/50" : "w-1.5 bg-line"
              }`}
              aria-label={`Step ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* finished watching → point at the drill */}
      {done && mode === "watch" && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-400/20 bg-emerald-400/5 px-5 py-2.5">
          <p className="text-[11px] text-emerald-200/90">
            Full lifecycle watched — now test your judgement on this session.
          </p>
          <button
            onClick={() => pickMode("exam")}
            className="rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            2 · Practice exam →
          </button>
        </div>
      )}

      {/* event strip — horizontal packet list, always visible */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-line/60 px-4 py-2">
        <span className="shrink-0 font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
          Events
        </span>
        {session.steps.map((s, i) => (
          <button
            key={i}
            onClick={() => goto(i)}
            title={s.title}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] transition-colors ${
              i === stepIdx
                ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                : i < stepIdx
                  ? "border-line bg-surface/60 text-muted"
                  : "border-line/60 bg-transparent text-faint hover:text-ink"
            }`}
          >
            <span className={`h-1 w-1 rounded-full ${i === stepIdx ? "bg-emerald-400" : i < stepIdx ? "bg-emerald-400/40" : "bg-line"}`} />
            {s.event}
          </button>
        ))}
      </div>

      {/* bottom: caption + inspector side by side (watch) or exam (full width) */}
      {mode === "exam" ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {phase === "q" ? (
            <ExamQuestions
              session={session}
              examIdx={examIdx}
              answers={answers}
              allAnswered={allAnswered}
              onAnswer={answerExam}
              onNext={() => setExamIdx((i) => i + 1)}
              onFinish={finishQuestions}
              onRestart={() => {
                setPhase("q");
                setExamIdx(0);
                setAnswers(session.quiz.map(() => null));
                setOrderScore(null);
              }}
            />
          ) : phase === "order" ? (
            <OrderExercise
              session={session}
              onDone={finishOrder}
              onBack={() => setPhase("q")}
            />
          ) : (
            <ExamResult
              session={session}
              answers={answers}
              score={score}
              orderScore={orderScore}
              examTotal={examTotal}
              onRestart={() => pickMode("exam")}
            />
          )}
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 md:grid-cols-2">
          {/* caption pane */}
          <div className="overflow-y-auto border-b border-line/60 p-4 md:border-b-0 md:border-r">
            <AnimatePresence mode="wait">
              <motion.div
                key={stepIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-300">
                  {step.event}
                </p>
                <h4 className="mt-1.5 text-base font-bold text-ink">{step.title}</h4>
                <p className="mt-2 text-sm leading-6 text-muted">{step.caption}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* inspector pane */}
          <div className="overflow-y-auto p-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={stepIdx}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
                  Inspector — {session.nodes[step.node].label}
                </p>
                <dl className="mt-2 space-y-1">
                  {step.fields.map((f) => (
                    <div key={f.k} className="flex gap-3 text-[11px] leading-5">
                      <dt className="w-24 shrink-0 font-mono text-faint">{f.k}</dt>
                      <dd className="text-body">{f.v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
                  Payload
                </p>
                <pre className="mt-1.5 overflow-x-auto rounded-lg border border-line bg-background/70 p-3 font-mono text-[10px] leading-4 text-emerald-200/90">
                  {step.payload}
                </pre>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Views                                                              */
/* ------------------------------------------------------------------ */

function NetworkView({
  session,
  positions,
  fullPath,
  travelledPath,
  stepIdx,
  visitedNodes,
  dotRef,
  trailRef,
}: {
  session: LifecycleSession;
  positions: { x: number; y: number }[];
  fullPath: string;
  travelledPath: string;
  stepIdx: number;
  visitedNodes: Set<number>;
  dotRef: React.RefObject<HTMLDivElement | null>;
  trailRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="absolute inset-0 bg-background/40">
      <style>{`@keyframes packetPulse{0%{transform:scale(.55);opacity:.8}100%{transform:scale(2.4);opacity:0}}`}</style>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={fullPath} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="0.35" strokeDasharray="1.4 1.4" vectorEffect="non-scaling-stroke" />
        {travelledPath && (
          <path d={travelledPath} fill="none" stroke="rgba(52,211,153,0.6)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
        )}
      </svg>

      {session.nodes.map((n, i) => {
        const p = positions[i];
        const isCurrent = session.steps[stepIdx].node === i;
        const visited = visitedNodes.has(i);
        return (
          <div
            key={n.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <div className="relative mx-auto h-10 w-10 sm:h-11 sm:w-11">
              {isCurrent && (
                <div
                  key={stepIdx}
                  className="packet-pulse absolute inset-0 rounded-full border-2 border-emerald-400"
                  style={{ animation: "packetPulse 1.5s ease-out infinite" }}
                />
              )}
              <div
                className={`flex h-full w-full items-center justify-center rounded-full border text-[9px] font-bold transition-all ${
                  isCurrent
                    ? "border-emerald-400 bg-emerald-400 text-zinc-950 shadow-[0_0_18px_rgba(52,211,153,0.55)]"
                    : visited
                      ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                      : "border-line bg-surface text-muted"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </div>
            </div>
            <p className={`mt-1.5 max-w-[90px] text-[10px] font-semibold leading-3.5 ${isCurrent ? "text-emerald-300" : visited ? "text-ink" : "text-muted"}`}>
              {n.label}
            </p>
            {n.sub && <p className="text-[8px] leading-3 text-faint">{n.sub}</p>}
          </div>
        );
      })}

      {/* packet trail + packet — DOM-animated along the path */}
      <div
        ref={trailRef}
        className="pointer-events-none absolute z-[5] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/30 blur-[3px] transition-opacity"
        style={{ left: "6%", top: "24%", opacity: 0 }}
      />
      <div
        ref={dotRef}
        className="pointer-events-none absolute z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.9)]"
        style={{ left: "6%", top: "24%" }}
      />
    </div>
  );
}

function SequenceView({
  session,
  positions,
  stepIdx,
  onSelect,
}: {
  session: LifecycleSession;
  positions: { x: number; y: number }[];
  stepIdx: number;
  onSelect: (i: number) => void;
}) {
  const n = session.steps.length;
  const yFor = (i: number) => 14 + (i / Math.max(1, n - 1)) * 72;
  return (
    <div className="absolute inset-0 bg-background/40">
      {/* lifelines */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <marker id="seq-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="context-stroke" />
          </marker>
        </defs>
        {session.nodes.map((_, i) => (
          <line
            key={i}
            x1={positions[i].x}
            y1={10}
            x2={positions[i].x}
            y2={92}
            stroke="rgba(148,163,184,0.15)"
            strokeWidth="0.3"
            strokeDasharray="1.5 1.5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {session.steps.map((s, i) => {
          const prev = i === 0 ? s.node : session.steps[i - 1].node;
          const x1 = positions[prev].x;
          const x2 = positions[s.node].x;
          const y = yFor(i);
          const state = i === stepIdx ? "current" : i < stepIdx ? "done" : "todo";
          const color = state === "current" ? "#34d399" : state === "done" ? "rgba(52,211,153,0.45)" : "rgba(148,163,184,0.4)";
          const dx = x2 === x1 ? (i % 2 === 0 ? 4 : -4) : 0;
          return (
            <g key={i} onClick={() => onSelect(i)} style={{ cursor: "pointer" }}>
              <line
                x1={x1}
                y1={y}
                x2={x2 + dx}
                y2={y}
                stroke={color}
                strokeWidth={state === "current" ? 0.7 : 0.45}
                markerEnd="url(#seq-arrow)"
                vectorEffect="non-scaling-stroke"
                style={{ color }}
              />
              <circle cx={x2 + dx} cy={y} r={state === "current" ? 1 : 0.7} fill={color} />
            </g>
          );
        })}
      </svg>

      {/* node labels on lifelines */}
      {session.nodes.map((nd, i) => (
        <div
          key={nd.id}
          className="absolute -translate-x-1/2 text-center"
          style={{ left: `${positions[i].x}%`, top: "2%" }}
        >
          <p className="max-w-[80px] text-[9px] font-semibold leading-3 text-muted">{nd.label}</p>
        </div>
      ))}

      {/* step labels beside arrows */}
      {session.steps.map((s, i) => {
        const x = Math.max(positions[s.node].x, positions[i === 0 ? s.node : session.steps[i - 1].node].x);
        return (
          <button
            key={i}
            onClick={() => onSelect(i)}
            className={`absolute -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-[8px] font-semibold transition-colors ${
              i === stepIdx ? "bg-emerald-400 text-zinc-950" : "bg-surface/80 text-faint hover:text-ink"
            }`}
            style={{ left: `${Math.min(96, x + 2)}%`, top: `${yFor(i)}%` }}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Exam                                                               */
/* ------------------------------------------------------------------ */

function ExamQuestions({
  session,
  examIdx,
  answers,
  allAnswered,
  onAnswer,
  onNext,
  onFinish,
  onRestart,
}: {
  session: LifecycleSession;
  examIdx: number;
  answers: (number | null)[];
  allAnswered: boolean;
  onAnswer: (qi: number, oi: number) => void;
  onNext: () => void;
  onFinish: () => void;
  onRestart: () => void;
}) {
  const q = session.quiz[examIdx];
  const picked = answers[examIdx];
  const isLast = examIdx === session.quiz.length - 1;

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
          Practice exam · questions {examIdx + 1}/{session.quiz.length}
        </p>
        <button onClick={onRestart} className="text-[10px] text-faint hover:text-ink">
          restart
        </button>
      </div>
      <p className="mt-2 text-sm font-semibold leading-5 text-ink">{q.q}</p>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, oi) => {
          const revealed = picked != null;
          const isAnswer = oi === q.answer;
          const isPicked = picked === oi;
          return (
            <button
              key={oi}
              onClick={() => picked == null && onAnswer(examIdx, oi)}
              disabled={picked != null}
              className={`rounded-lg border px-3 py-2.5 text-left text-xs leading-5 transition-colors ${
                revealed && isAnswer
                  ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                  : revealed && isPicked && !isAnswer
                    ? "border-red-400/50 bg-red-400/10 text-red-300"
                    : "border-line bg-background/50 text-muted hover:border-emerald-400/40 hover:text-ink"
              }`}
            >
              {o}
              {revealed && isAnswer && <span className="ml-2 text-emerald-400">✓</span>}
              {revealed && isPicked && !isAnswer && <span className="ml-2 text-red-400">✗</span>}
            </button>
          );
        })}
      </div>
      {picked != null && (
        <div className="mt-3 rounded-lg border border-line bg-background/50 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-300">Why</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">{q.explain}</p>
          {!isLast ? (
            <button onClick={onNext} className="mt-2 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">
              Next question →
            </button>
          ) : allAnswered ? (
            <button onClick={onFinish} className="mt-2 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">
              Rebuild the sequence →
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function OrderExercise({
  session,
  onDone,
  onBack,
}: {
  session: LifecycleSession;
  onDone: (score: number) => void;
  onBack: () => void;
}) {
  const items = useMemo(() => {
    const correct = session.order.map((i) => session.steps[i].event);
    // deterministic shuffle seeded by the session slug — keeps render pure
    // (no Math.random) and gives each session a stable question order
    let seed = 0;
    for (const ch of session.slug) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const shuffled = [...correct];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.every((v, i) => v === correct[i])) [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    return { correct, shuffled };
  }, [session]);

  const [pool, setPool] = useState<string[]>(items.shuffled);
  const [placed, setPlaced] = useState<(string | null)[]>(items.correct.map(() => null));
  const [checked, setChecked] = useState(false);

  const pick = (label: string) => {
    if (checked) return;
    const slot = placed.indexOf(null);
    if (slot === -1) return;
    const n = [...placed];
    n[slot] = label;
    setPlaced(n);
    setPool((pp) => pp.filter((x) => x !== label));
  };

  const unplace = (idx: number) => {
    if (checked) return;
    const v = placed[idx];
    if (!v) return;
    const n = [...placed];
    n[idx] = null;
    setPlaced(n);
    setPool((pp) => [...pp, v]);
  };

  const score = checked
    ? placed.filter((v, i) => v === items.correct[i]).length
    : null;

  return (
    <div>
      <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
        Rebuild the sequence · order the events as they happened
      </p>
      <p className="mt-1 text-[11px] text-muted">Click events in order — click a placed slot to remove it.</p>

      {/* answer slots */}
      <div className="mt-3 space-y-1.5">
        {placed.map((v, i) => (
          <button
            key={i}
            onClick={() => unplace(i)}
            className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-[11px] font-mono transition-colors ${
              checked
                ? v === items.correct[i]
                  ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300"
                  : "border-red-400/50 bg-red-400/10 text-red-300"
                : v
                  ? "border-sky-400/40 bg-sky-400/10 text-sky-200"
                  : "border-dashed border-line text-faint"
            }`}
          >
            <span className="w-4 text-faint">{i + 1}.</span>
            {v ?? "— pick an event —"}
            {checked && v === items.correct[i] && <span className="ml-auto text-emerald-400">✓</span>}
            {checked && v && v !== items.correct[i] && <span className="ml-auto text-red-400">✗</span>}
          </button>
        ))}
      </div>

      {/* pool */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {pool.map((label) => (
          <button
            key={label}
            onClick={() => pick(label)}
            disabled={checked || placed.every((p) => p !== null)}
            className="rounded-full border border-line bg-background/60 px-2.5 py-1 font-mono text-[10px] text-muted transition-colors hover:border-emerald-400/40 hover:text-ink disabled:opacity-40"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button onClick={onBack} className="text-[11px] text-faint hover:text-ink">
          ← questions
        </button>
        {!checked ? (
          <button
            onClick={() => setChecked(true)}
            disabled={placed.some((p) => p === null)}
            className="ml-auto rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
          >
            Check order
          </button>
        ) : (
          <button
            onClick={() => onDone(score ?? 0)}
            className="ml-auto rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Finish exam · {score}/{items.correct.length} in order →
          </button>
        )}
      </div>
      {checked && (
        <p className="mt-2 text-[11px] text-muted">
          Correct positions: <span className="font-semibold text-ink">{score}</span>/{items.correct.length}
        </p>
      )}
    </div>
  );
}

function ExamResult({
  session,
  answers,
  score,
  orderScore,
  examTotal,
  onRestart,
}: {
  session: LifecycleSession;
  answers: (number | null)[];
  score: number;
  orderScore: number | null;
  examTotal: number;
  onRestart: () => void;
}) {
  const total = score + (orderScore ?? 0);
  return (
    <div>
      <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">Exam result</p>
      <p className={`mt-2 text-2xl font-bold ${total === examTotal ? "text-emerald-400" : total >= examTotal * 0.7 ? "text-amber-400" : "text-red-400"}`}>
        {total} / {examTotal}
      </p>
      <p className="mt-1 text-[11px] text-muted">
        {score}/{session.quiz.length} judgement calls · {orderScore ?? 0}/{session.order.length} events in order
      </p>
      <div className="mt-3 space-y-2">
        {session.quiz.map((q, i) => {
          const ok = answers[i] === q.answer;
          return (
            <div key={i} className={`rounded-lg border p-3 text-[11px] leading-5 ${ok ? "border-emerald-400/30 bg-emerald-400/5" : "border-red-400/30 bg-red-400/5"}`}>
              <p className="font-semibold text-ink">{q.q}</p>
              <p className="mt-1 text-muted">{q.explain}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-4 rounded-lg border border-line bg-surface/60 p-3">
        <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
          Up next
        </p>
        <Link
          href="/practice?tab=shift"
          className="mt-1.5 block text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
        >
          3 · Work a shift — run the analyst desk: statements, KYC matching and dispositions on the clock →
        </Link>
      </div>
      <button onClick={onRestart} className="mt-4 rounded-lg border border-line px-4 py-2 text-xs font-medium text-muted hover:text-ink">
        Retake exam
      </button>
    </div>
  );
}
