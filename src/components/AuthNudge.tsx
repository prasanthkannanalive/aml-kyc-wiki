"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Confetti from "@/components/Confetti";

const NUDGE_DELAY_MS = 45_000; // fallback: show signup prompt after 45s of browsing
const ENGAGED_DELAY_MS = 6_000; // show sooner after a meaningful interaction
/** /api/track types that mean the visitor actually *did* something, not just browsed. */
const DEEP_TYPES = new Set(["sandbox", "quiz", "exam", "sim", "arcade", "challenge"]);
const SKIP_PATHS = ["/login", "/signup", "/profile"];

export default function AuthNudge({ referralPct = null }: { referralPct?: number | null }) {
  const pathname = usePathname();
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [checked, setChecked] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [engaged, setEngaged] = useState(0);
  const [welcome, setWelcome] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(0);

  useEffect(() => {
    let dead = false;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (dead) return;
        const u = d.user as { name?: string } | null;
        setUser(u ? { name: u.name ?? "there" } : null);
        setChecked(true);
      })
      .catch(() => setChecked(true));
    return () => {
      dead = true;
    };
  }, []);

  // welcome-back celebration: sessionStorage flag (email/Google) or ?welcome=1 (Logto)
  useEffect(() => {
    if (!checked) return;
    let flag = false;
    try {
      flag = sessionStorage.getItem("aml-welcome") === "1";
      if (flag) sessionStorage.removeItem("aml-welcome");
    } catch {}
    const param = new URLSearchParams(window.location.search).get("welcome");
    if (param === "1" && user) {
      flag = true;
      window.history.replaceState({}, "", pathname);
    }
    if (flag && user) {
      const first = user.name.split(" ")[0];
      queueMicrotask(() => {
        setWelcome(first);
        setConfetti((c) => c + 1);
      });
      const t = setTimeout(() => setWelcome(null), 6000);
      return () => clearTimeout(t);
    }
  }, [checked, user, pathname]);

  // count deep engagement: intercept /api/track calls carrying sandbox/quiz/
  // exam/sim/arcade/challenge payloads so the nudge fires soon after real use
  useEffect(() => {
    const orig = window.fetch;
    window.fetch = async (...args: Parameters<typeof fetch>) => {
      try {
        const url = typeof args[0] === "string" ? args[0] : (args[0] as Request)?.url;
        if (url?.includes("/api/track")) {
          const body = (args[1] as RequestInit | undefined)?.body;
          const parsed = typeof body === "string" ? JSON.parse(body) : null;
          if (parsed && DEEP_TYPES.has(parsed.type)) {
            setEngaged((c) => c + 1);
          }
        }
      } catch {}
      return orig(...args);
    };
    return () => {
      window.fetch = orig;
    };
  }, []);

  // signup nudge for anonymous visitors — early after engagement, else 45s
  useEffect(() => {
    if (!checked || user) return;
    if (SKIP_PATHS.some((p) => pathname?.startsWith(p))) return;
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem("aml-nudge") === "1";
    } catch {}
    if (dismissed) return;
    const delay = engaged > 0 ? ENGAGED_DELAY_MS : NUDGE_DELAY_MS;
    const t = setTimeout(() => setShowNudge(true), delay);
    return () => clearTimeout(t);
  }, [checked, user, pathname, engaged]);

  const dismiss = () => {
    setShowNudge(false);
    try {
      sessionStorage.setItem("aml-nudge", "1");
    } catch {}
  };

  return (
    <>
      <Confetti fire={confetti} />

      {/* welcome-back toast */}
      <AnimatePresence>
        {welcome && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed left-1/2 top-6 z-[90] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl border border-emerald-400/50 bg-zinc-950/95 p-5 text-center shadow-2xl shadow-emerald-500/20 backdrop-blur"
          >
            <p className="text-2xl">🎉</p>
            <p className="mt-1 text-lg font-bold text-ink">
              Welcome back{welcome ? `, ${welcome}` : ""}!
            </p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Your progress, badges and review streaks are synced to your
              account — pick up right where you left off.
            </p>
            <Link
              href="/profile"
              className="mt-3 inline-block rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
            >
              View my progress →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* signup nudge modal */}
      <AnimatePresence>
        {showNudge && !welcome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
            onClick={dismiss}
          >
            <motion.div
              initial={{ opacity: 0, y: 32, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-emerald-400/30 bg-zinc-950/95 p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                    Free account · first module of every course free
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-ink">
                    Save your progress
                  </h3>
                </div>
                <button
                  onClick={dismiss}
                  aria-label="Dismiss"
                  className="rounded-lg p-1 text-faint transition-colors hover:text-ink"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="m4 4 8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted">
                You&apos;ve been exploring — create a free account to sync your
                chapter progress across devices, keep your review streak, and
                unlock the full programmes with Pro. No card needed.
              </p>
              <div className="mt-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-emerald-300">
                  What Pro unlocks — the stuff interviewers test
                </p>
                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {[
                    ["🚨", "TM alert console", "/tm-console"],
                    ["🧩", "End-to-end capstone", "/capstone"],
                    ["🎯", "200 disposition drills", "/drills"],
                    ["📝", "SAR/STR writer", "/sar-writer"],
                    ["💻", "SQL IDE on real data", "/sql/ide"],
                    ["🪙", "Crypto trace lab", "/crypto-trace"],
                    ["🧪", "Cert mocks (IIBF·NISM)", "/cert-mocks"],
                    ["🏢", "Scored shift sims", "/job-simulation"],
                  ].map(([icon, label, href]) => (
                    <Link
                      key={href}
                      href={href}
                      className="flex items-center gap-1.5 text-[11px] font-medium text-body transition-colors hover:text-emerald-300"
                    >
                      <span>{icon}</span>
                      <span className="truncate">{label}</span>
                    </Link>
                  ))}
                </div>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-body">
                <li className="flex gap-2"><span className="text-emerald-400">✓</span> Progress syncs across devices</li>
                <li className="flex gap-2"><span className="text-emerald-400">✓</span> Adaptive review remembers your weak spots</li>
                <li className="flex gap-2"><span className="text-emerald-400">✓</span> Course badges &amp; verifiable certificates</li>
                {referralPct ? (
                  <li className="flex gap-2"><span className="text-emerald-400">✓</span> Invite friends — you <strong>both</strong> get {referralPct}% off Pro</li>
                ) : null}
              </ul>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Link
                  href="/signup"
                  className="rounded-xl bg-emerald-400 py-2.5 text-center text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                >
                  Create free account
                </Link>
                <Link
                  href="/login"
                  className="rounded-xl border border-line py-2.5 text-center text-sm font-semibold text-ink transition-colors hover:border-emerald-400/50"
                >
                  Sign in
                </Link>
              </div>
              <button
                onClick={dismiss}
                className="mt-3 w-full text-center text-[11px] text-faint underline-offset-2 hover:text-muted hover:underline"
              >
                Maybe later
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
