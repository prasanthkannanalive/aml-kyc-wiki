"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  DRILL_CASES as DRILL_CASES_SRC,
  DRILL_DOMAINS,
  DRILL_LEVELS,
  DRILL_OPTIONS,
  type DrillLevel,
  type DrillVerdict,
} from "@/lib/drill-bank";

/* ------------------------------------------------------------------ */
/* Drill Bank — 200 disposition drills across 10 typology domains,    */
/* leveled Novice → Hero. Each case: narrative + signals + context,   */
/* pick Suspicious / Legitimate / Unclear, read the analyst debrief.  */
/* ------------------------------------------------------------------ */

const VERDICT_STYLE: Record<DrillVerdict, string> = {
  suspicious: "border-rose-400/50 bg-rose-400/10 text-rose-300",
  legitimate: "border-sky-400/50 bg-sky-400/10 text-sky-300",
  unclear: "border-amber-400/50 bg-amber-400/10 text-amber-300",
};

const LEVEL_STYLE: Record<DrillLevel, string> = {
  Novice: "border-emerald-400/40 text-emerald-300",
  Intermediate: "border-sky-400/40 text-sky-300",
  Advanced: "border-violet-400/40 text-violet-300",
  Expert: "border-amber-400/40 text-amber-300",
  Hero: "border-rose-400/40 text-rose-300",
};

const PREVIEW_COUNT = 12;
const STORE_KEY = "drillbank-best-v1";
const EMAIL_KEY = "drillbank-email-v1";
const MISSES_KEY = "drillbank-misses-v1";
const PREVIEW_KEY = "drillbank-preview-v1";
const PREVIEW_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7-day free preview

function loadMisses(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(MISSES_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function saveMisses(m: Record<string, number>) {
  try {
    localStorage.setItem(MISSES_KEY, JSON.stringify(m));
  } catch { /* storage unavailable */ }
}

function loadBest(): { score: number; streak: number } {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null") as
      | { score?: number; streak?: number }
      | null;
    return { score: v?.score ?? 0, streak: v?.streak ?? 0 };
  } catch {
    return { score: 0, streak: 0 };
  }
}

function ProgressRing({ pct, size = 34 }: { pct: number; size?: number }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={5} className="stroke-zinc-700" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - Math.min(1, pct))}
        className="stroke-emerald-400 transition-all duration-500"
      />
    </svg>
  );
}

export default function DrillBank({ preview = false }: { preview?: boolean }) {
  const bank = useMemo(
    () => (preview ? DRILL_CASES_SRC.slice(0, PREVIEW_COUNT) : DRILL_CASES_SRC),
    [preview]
  );

  const [level, setLevel] = useState<DrillLevel | "all">("all");
  const [domain, setDomain] = useState<string>("all");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<DrillVerdict | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState("");
  const [emailState, setEmailState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [best, setBest] = useState<{ score: number; streak: number }>(() =>
    typeof window === "undefined" ? { score: 0, streak: 0 } : loadBest()
  );
  const [shared, setShared] = useState(false);
  const [misses, setMisses] = useState<Record<string, number>>(() =>
    typeof window === "undefined" ? {} : loadMisses()
  );
  const [reviewOnly, setReviewOnly] = useState(false);
  const [previewExpired, setPreviewExpired] = useState(false);
  const [isMember, setIsMember] = useState(false);

  // Timed preview: free drills expire 7 days after first visit.
  useEffect(() => {
    if (!preview) return;
    try {
      const raw = localStorage.getItem(PREVIEW_KEY);
      const start = raw ? Number(raw) : Date.now();
      if (!raw) localStorage.setItem(PREVIEW_KEY, String(start));
      if (Number.isFinite(start) && Date.now() - start > PREVIEW_WINDOW_MS) {
        setPreviewExpired(true);
      }
    } catch { /* storage unavailable — don't expire */ }
  }, [preview]);

  // Cross-device progress: hydrate server-side best/misses for members,
  // and push updates whenever a set completes.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await fetch("/api/auth/me");
        const meData = await me.json();
        if (!meData.user || cancelled) return;
        setIsMember(true);
        const res = await fetch("/api/drill-progress");
        const data = await res.json();
        const p = data.progress;
        if (!p || cancelled) return;
        setBest((b) => ({
          score: Math.max(b.score, p.bestPct ?? 0),
          streak: Math.max(b.streak, p.bestStreak ?? 0),
        }));
        if (p.misses && typeof p.misses === "object") {
          setMisses((m) => {
            const merged = { ...m };
            for (const [id, n] of Object.entries(p.misses as Record<string, number>)) {
              merged[id] = Math.max(merged[id] ?? 0, n);
            }
            return merged;
          });
        }
      } catch { /* offline / not signed in — local progress still works */ }
    })();
    return () => { cancelled = true; };
  }, []);

  const syncProgress = (pct: number, streakN: number, missMap: Record<string, number>) => {
    if (!isMember) return;
    fetch("/api/drill-progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bestPct: pct, bestStreak: streakN, misses: missMap }),
    }).catch(() => {});
  };

  const track = (id: string) => {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "drill", id }),
    }).catch(() => {});
  };

  // Funnel: bank opened (preview vs full) and preview expiry.
  useEffect(() => {
    track(preview ? "preview-open" : "open");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (previewExpired) track("preview-expired");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewExpired]);

  const drills = useMemo(
    () =>
      bank.filter(
        (c) =>
          (level === "all" || c.level === level) &&
          (domain === "all" || c.domain === domain) &&
          (!reviewOnly || misses[c.id])
      ),
    [bank, level, domain, reviewOnly, misses]
  );

  const missedCount = useMemo(
    () => bank.filter((c) => misses[c.id]).length,
    [bank, misses]
  );

  const safeIdx = Math.min(idx, Math.max(0, drills.length - 1));
  const c = drills[safeIdx];
  const position = safeIdx + 1;

  const switchFilter = (lvl: DrillLevel | "all", dom: string) => {
    setLevel(lvl);
    setDomain(dom);
    setReviewOnly(false);
    setIdx(0);
    setPicked(null);
    setSubmitted(false);
    setDone(false);
  };

  const submit = () => {
    if (!picked || submitted || !c) return;
    if (picked === c.answer) {
      setScore((s) => s + 1);
      const n = streak + 1;
      setStreak(n);
      setBestStreak((b) => Math.max(b, n));
      if (misses[c.id]) {
        setMisses((m) => {
          const next = { ...m };
          delete next[c.id];
          saveMisses(next);
          return next;
        });
      }
    } else {
      setStreak(0);
      setMisses((m) => {
        const next = { ...m, [c.id]: (m[c.id] ?? 0) + 1 };
        saveMisses(next);
        return next;
      });
    }
    setSubmitted(true);
  };

  const next = () => {
    if (safeIdx === drills.length - 1) {
      const pct = drills.length ? Math.round((score / drills.length) * 100) : 0;
      track(`complete-${pct >= 80 ? "high" : pct >= 50 ? "mid" : "low"}`);
      syncProgress(pct, bestStreak, misses);
      setBest((b) => {
        const nextBest =
          pct > (b.score ?? -1) || bestStreak > (b.streak ?? 0)
            ? { score: Math.max(pct, b.score ?? 0), streak: Math.max(bestStreak, b.streak ?? 0) }
            : b;
        try {
          localStorage.setItem(STORE_KEY, JSON.stringify(nextBest));
        } catch { /* storage unavailable */ }
        return nextBest;
      });
      try {
        const saved = localStorage.getItem(EMAIL_KEY);
        if (saved) setEmail(saved);
      } catch { /* noop */ }
      setDone(true);
      return;
    }
    setIdx(safeIdx + 1);
    setPicked(null);
    setSubmitted(false);
  };

  const shareScore = async () => {
    const pct = drills.length ? Math.round((score / drills.length) * 100) : 0;
    const text = `I scored ${pct}% on the AML/KYC Drill Bank — ${score}/${drills.length} dispositions correct, best streak ${bestStreak}. ${level === "all" ? "All levels" : level} · ${domain === "all" ? "all domains" : domain}. amlkyc.wiki/drills`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url: "https://amlkyc.wiki/drills" });
      } else {
        await navigator.clipboard.writeText(`${text} — https://amlkyc.wiki/drills`);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch { /* user cancelled */ }
  };

  const downloadScoreCard = () => {
    const pct = drills.length ? Math.round((score / drills.length) * 100) : 0;
    const W = 1200, H = 630;
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // bg
    ctx.fillStyle = "#080c14"; ctx.fillRect(0, 0, W, H);
    // emerald glow band
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(52,211,153,0.25)"); grad.addColorStop(0.5, "rgba(52,211,153,0)");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 8);
    ctx.fillStyle = "#34d399";
    ctx.font = "700 22px ui-monospace, monospace";
    ctx.fillText("AML/KYC DRILL BANK", 64, 90);
    ctx.fillStyle = "#e4e4e7";
    ctx.font = "800 96px ui-sans-serif, system-ui";
    ctx.fillText(`${pct}%`, 64, 210);
    ctx.font = "500 26px ui-sans-serif, system-ui";
    ctx.fillStyle = "#a1a1aa";
    ctx.fillText(`${score}/${drills.length} dispositions correct · best streak ${bestStreak}`, 64, 268);
    ctx.fillStyle = "#52525b";
    ctx.font = "500 22px ui-sans-serif, system-ui";
    ctx.fillText(
      `${level === "all" ? "All levels" : level} · ${domain === "all" ? "All domains" : domain} · amlkyc.wiki/drills`,
      64, H - 64
    );
    // verdict chips
    const chips: [string, string][] = [["SUSPICIOUS", "#fb7185"], ["LEGITIMATE", "#38bdf8"], ["UNCLEAR", "#fbbf24"]];
    let x = W - 64;
    ctx.textAlign = "right";
    for (const [label, color] of chips) {
      ctx.font = "700 20px ui-monospace, monospace";
      const w = ctx.measureText(label).width + 36;
      x -= w;
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.beginPath(); ctx.roundRect(x, H - 120, w, 40, 20); ctx.fill();
      ctx.fillStyle = color; ctx.fillText(label, x + w - 18, H - 94);
      x -= 14;
    }
    ctx.textAlign = "left";
    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `drillbank-${pct}pct.png`;
      a.click();
      URL.revokeObjectURL(a.href);
    }, "image/png");
  };

  const captureEmail = async () => {
    const addr = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(addr) || emailState === "sending") return;
    setEmailState("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: addr, source: "drill-bank" }),
      });
      if (res.ok) {
        setEmailState("sent");
        try {
          localStorage.setItem(EMAIL_KEY, addr);
        } catch { /* noop */ }
      } else {
        setEmailState("error");
      }
    } catch {
      setEmailState("error");
    }
  };

  const reset = () => {
    setIdx(0);
    setPicked(null);
    setSubmitted(false);
    setScore(0);
    setStreak(0);
    setDone(false);
  };

  if (previewExpired) {
    return (
      <div className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-6 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
          Free preview ended
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          Your 7-day drill preview has expired
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          Pro unlocks all {DRILL_CASES_SRC.length} drills across ten typology
          domains — plus every lab, course module and mock exam on the platform.
          Your local best score is saved on this device.
        </p>
        <Link
          href="/pricing#get-pro"
          className="mt-4 inline-block rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          Go Pro →
        </Link>
      </div>
    );
  }

  if (!drills.length) {
    return (
      <div className="rounded-2xl border border-line bg-surface/60 p-6 text-sm text-muted">
        No drills match that filter — try another level or domain.
      </div>
    );
  }

  if (done) {
    const pct = drills.length ? Math.round((score / drills.length) * 100) : 0;
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Drill set complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100
            ? "Hero-grade judgement"
            : pct >= 80
              ? "Strong analyst instincts"
              : pct >= 60
                ? "Solid — review the misses"
                : "Back to the typology chapters"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {score}/{drills.length} drills dispositioned correctly · best streak{" "}
          {bestStreak}
          {best.score != null && ` · personal best ${best.score}%`}. Missed calls
          cluster where the signals were weakest — that&apos;s exactly where
          Expert and Hero cases live.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={shareScore}
            className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
          >
            {shared ? "Copied!" : "Share score card →"}
          </button>
          <button
            onClick={downloadScoreCard}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            ↓ Score card PNG
          </button>
          <button
            onClick={reset}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            Replay this set
          </button>
          <button
            onClick={() => switchFilter("all", "all")}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            Full bank — all 200
          </button>
          {missedCount > 0 && (
            <button
              onClick={() => {
                setReviewOnly(true);
                setIdx(0);
                setPicked(null);
                setSubmitted(false);
                setDone(false);
              }}
              className="rounded-lg border border-rose-400/40 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-400/20"
            >
              Review {missedCount} missed drill{missedCount === 1 ? "" : "s"} →
            </button>
          )}
        </div>

        {emailState !== "sent" ? (
          <div className="mt-4 rounded-xl border border-line bg-surface/50 p-3.5">
            <p className="text-sm font-semibold text-ink">
              Get one real alert case study every morning
            </p>
            <p className="mt-0.5 text-xs text-muted">
              Free — a daily disposition challenge in your inbox. No spam.
            </p>
            <div className="mt-2.5 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && captureEmail()}
                placeholder="you@bank.com"
                className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-body outline-none focus:border-emerald-400/50"
              />
              <button
                onClick={captureEmail}
                disabled={emailState === "sending"}
                className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
              >
                {emailState === "sending" ? "…" : "Send"}
              </button>
            </div>
            {emailState === "error" && (
              <p className="mt-1.5 text-xs text-rose-300">
                That didn&apos;t go through — check the address and retry.
              </p>
            )}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/5 px-3.5 py-2.5 text-xs text-emerald-200">
            ✓ You&apos;re on the list — first case study lands tomorrow morning.
          </p>
        )}

        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {DRILL_CASES_SRC.length} drills with Pro →
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      {/* header + filters */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
        <div className="flex items-center gap-3">
          <ProgressRing pct={drills.length ? position / drills.length : 0} />
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Drill {position}/{drills.length} · score {score}
            {streak >= 3 && (
              <span className="ml-2 text-amber-300">🔥 {streak} streak</span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          {missedCount > 0 && (
            <button
              onClick={() => {
                setReviewOnly((v) => !v);
                setIdx(0);
                setPicked(null);
                setSubmitted(false);
                setDone(false);
              }}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide transition-colors ${
                reviewOnly
                  ? "border-rose-400/60 bg-rose-400/10 text-rose-300"
                  : "border-rose-400/40 text-rose-300/80 hover:text-rose-300"
              }`}
            >
              Review misses ({missedCount})
            </button>
          )}
          {(["all", ...DRILL_LEVELS.map((l) => l.id)] as const).map((l) => (
            <button
              key={l}
              onClick={() => switchFilter(l, domain)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide transition-colors ${
                level === l
                  ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300"
                  : "border-line text-faint hover:text-muted"
              }`}
            >
              {l === "all" ? "All" : l}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-2">
        <select
          value={domain}
          onChange={(e) => switchFilter(level, e.target.value)}
          className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-body outline-none focus:border-emerald-400/50"
        >
          <option value="all">All domains</option>
          {DRILL_DOMAINS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <span
          className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide ${LEVEL_STYLE[c.level]}`}
        >
          {c.level}
        </span>
        <span className="font-mono text-[10px] text-faint">
          {c.ref} · {c.domain}
        </span>
      </div>

      {/* case file */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-ink">{c.title}</h3>
        <p className="mt-2 text-[13px] leading-6 text-muted">{c.narrative}</p>

        <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Signals observed
        </p>
        <ul className="mt-1.5 space-y-1">
          {c.signals.map((f, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400/70" />
              {f}
            </li>
          ))}
        </ul>

        {c.context.length > 0 && (
          <>
            <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Case context
            </p>
            <ul className="mt-1.5 space-y-1">
              {c.context.map((f, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
                  {f}
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Your disposition
        </p>
        <div className="mt-2 space-y-2">
          {DRILL_OPTIONS.map((o) => {
            const sel = picked === o.id;
            let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
            if (submitted) {
              if (o.id === c.answer)
                cls = "border-emerald-400/50 bg-emerald-400/10";
              else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
            } else if (sel) {
              cls = "border-emerald-400/50 bg-emerald-400/10";
            }
            return (
              <button
                key={o.id}
                onClick={() => !submitted && setPicked(o.id)}
                disabled={submitted}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${cls} ${
                  submitted ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <span
                  className={`mr-2 inline-block rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${VERDICT_STYLE[o.id]}`}
                >
                  {o.label}
                </span>
                <span className="text-[12px] text-faint">{o.desc}</span>
                {submitted && o.id === c.answer && (
                  <span className="ml-2 font-mono text-[9px] font-bold uppercase text-emerald-400">
                    key
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!submitted ? (
          <button
            onClick={submit}
            disabled={!picked}
            className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
          >
            File disposition
          </button>
        ) : (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              picked === c.answer
                ? "border-emerald-400/30 bg-emerald-400/5"
                : "border-rose-400/30 bg-rose-400/5"
            }`}
          >
            <p
              className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                picked === c.answer ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {picked === c.answer
                ? "Disposition sustained"
                : `Key: ${DRILL_OPTIONS.find((o) => o.id === c.answer)?.label}`}
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">{c.explanation}</p>
            <button
              onClick={next}
              className="mt-3 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {safeIdx === drills.length - 1 ? "Finish set →" : "Next drill →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
