"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import PasskeyAuth from "@/components/PasskeyAuth";

const ICONS = {
  user: (
    <path d="M8 8a2.6 2.6 0 1 0 0-5.2A2.6 2.6 0 0 0 8 8Zm-5.2 7.2c.9-2.7 2.7-4 5.2-4s4.3 1.3 5.2 4" />
  ),
  mail: (
    <>
      <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
      <path d="m2.8 4.5 5.2 4 5.2-4" />
    </>
  ),
  lock: (
    <>
      <rect x="3" y="7" width="10" height="7" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </>
  ),
  eye: (
    <>
      <path d="M1.5 8s2.2-3.5 6.5-3.5S14.5 8 14.5 8s-2.2 3.5-6.5 3.5S1.5 8 1.5 8Z" />
      <circle cx="8" cy="8" r="1.8" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M1.5 8s2.2-3.5 6.5-3.5c1.4 0 2.6.4 3.6 1M14.5 8s-2.2 3.5-6.5 3.5c-1.4 0-2.6-.4-3.6-1" />
      <path d="m3 13 10-10" />
    </>
  ),
  arrow: <path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5" />,
};

function FieldIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint"
    >
      {children}
    </svg>
  );
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: { client_id: string; callback: (r: { credential: string }) => void }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

// push localStorage achievement signals to the account after sign-in
function syncGuestProgress() {
  try {
    const exam = localStorage.getItem("aml-kyc-final-exam:kyc-cdd-tm-analyst") === "passed";
    const sims: Record<string, number> = {};
    try {
      const raw = localStorage.getItem("aml-sim-v1");
      if (raw) {
        const d = (JSON.parse(raw) as { done?: Record<string, number> }).done ?? {};
        Object.assign(sims, d);
      }
    } catch {}
    let arcade: { streak: number; games: number } | undefined;
    try {
      const raw = localStorage.getItem("aml-arcade-v1");
      if (raw) {
        const a = JSON.parse(raw) as { done?: Record<string, number>; streak?: number };
        arcade = { streak: a.streak ?? 0, games: Object.keys(a.done ?? {}).length };
      }
    } catch {}
    let chapters: string[] = [];
    try {
      const raw = localStorage.getItem("aml-guest-chapters");
      if (raw) chapters = JSON.parse(raw) as string[];
    } catch {}
    let quizSubs: unknown[] = [];
    try {
      const raw = localStorage.getItem("aml-guest-quizsubs");
      if (raw) quizSubs = JSON.parse(raw) as unknown[];
    } catch {}
    if (!exam && !Object.keys(sims).length && !arcade && !chapters.length && !quizSubs.length) return;
    fetch("/api/auth/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exam, sims, arcade, chapters, quizSubs }),
    })
      .then((r) => {
        if (r.ok) {
          localStorage.removeItem("aml-guest-chapters");
          localStorage.removeItem("aml-guest-quizsubs");
        }
      })
      .catch(() => {});
  } catch {}
}

// GitHub mark
const githubIcon = (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </svg>
);

export default function AuthForm({
  mode,
  googleClientId,
  logtoEnabled,
  githubEnabled,
  serverError,
}: {
  mode: "login" | "signup";
  googleClientId?: string;
  logtoEnabled?: boolean;
  githubEnabled?: boolean;
  serverError?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(serverError ?? "");
  const [pending, setPending] = useState(false);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleErr, setGoogleErr] = useState("");
  const [showAlt, setShowAlt] = useState(false);
  const [refCode, setRefCode] = useState("");
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const mountedAt = useRef(0);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileToken = useRef("");
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  // Cloudflare Turnstile — renders only when the site key is configured;
  // the server enforces verification only when TURNSTILE_SECRET is set.
  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current || typeof window === "undefined") return;
    const render = () => {
      const ts = (window as unknown as { turnstile?: { render: (el: HTMLElement, opts: Record<string, unknown>) => void } }).turnstile;
      if (!ts || !turnstileRef.current) return;
      ts.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        callback: (token: string) => { turnstileToken.current = token; },
        "expired-callback": () => { turnstileToken.current = ""; },
      });
    };
    if ((window as unknown as { turnstile?: unknown }).turnstile) {
      render();
    } else {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = render;
      document.head.appendChild(s);
    }
  }, [turnstileSiteKey]);

  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current || typeof window === "undefined") return;
    const render = () => {
      if (!window.google || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (resp) => {
          setGoogleErr("");
          setLoading(true);
          try {
            const res = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: resp.credential }),
            });
            if (!res.ok) {
              const d = await res.json().catch(() => ({}));
              setGoogleErr(d.error ?? "Google sign-in failed.");
              return;
            }
            syncGuestProgress();
            try {
              sessionStorage.setItem("aml-welcome", "1");
            } catch {}
            window.dispatchEvent(new Event("aml:auth"));
            router.push("/profile");
            router.refresh();
          } finally {
            setLoading(false);
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "filled_black",
        size: "large",
        width: googleBtnRef.current.offsetWidth || 320,
        text: mode === "login" ? "signin_with" : "signup_with",
      });
    };
    if (window.google) {
      render();
    } else {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.onload = render;
      document.head.appendChild(s);
    }
  }, [googleClientId, mode, router]);

  // referral code captured from a ?ref= link (RefCapture stores it)
  useEffect(() => {
    try {
      const c = localStorage.getItem("aml-ref-code");
      if (c && /^REF-[A-Z0-9]{8}$/i.test(c)) {
        const code = c.toUpperCase();
        queueMicrotask(() => setRefCode(code));
      }
    } catch {}
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name,
          ref: mode === "signup" ? refCode || undefined : undefined,
          honeypot: honeypotRef.current?.value ?? "",
          elapsed: Date.now() - mountedAt.current,
          "cf-turnstile-response": turnstileToken.current,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      if (mode === "signup" && data.pending) {
        setPending(true);
        return;
      }
      if (mode === "signup") {
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "signup", id: "password" }),
        }).catch(() => {});
      }
      syncGuestProgress();
      try {
        sessionStorage.setItem("aml-welcome", "1");
      } catch {}
      window.dispatchEvent(new Event("aml:auth"));
      router.push("/profile");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-line bg-surface py-3 pl-11 pr-4 text-sm text-ink placeholder-faint outline-none transition-colors focus:border-emerald-400";

  const logtoPrimary = !!logtoEnabled && !showAlt;

  return (
    <form onSubmit={submit} className="space-y-4">
      {logtoPrimary && (
        <>
          <a
            href="/api/auth/logto"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="6" width="12" height="8" rx="2" />
              <path d="M5 6V4.5a3 3 0 0 1 6 0V6" />
            </svg>
            {mode === "login" ? "Sign in" : "Sign up"} with Logto
          </a>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center text-sm text-red-400"
            >
              {error}
            </motion.p>
          )}
          <button
            type="button"
            onClick={() => setShowAlt(true)}
            className="w-full text-center text-xs text-faint transition-colors hover:text-muted"
          >
            Prefer email or Google? Continue with email →
          </button>
        </>
      )}
      {!logtoPrimary && (
        <>
      {(googleClientId || logtoEnabled || githubEnabled) && (
        <>
          {googleClientId && <div ref={googleBtnRef} className="flex min-h-[44px] justify-center" />}
          {githubEnabled && (
            <a
              href="/api/auth/github"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface py-3 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/60 hover:text-emerald-300"
            >
              {githubIcon}
              Continue with GitHub
            </a>
          )}
          {logtoEnabled && (
            <a
              href="/api/auth/logto"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface py-3 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/60 hover:text-emerald-300"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="6" width="12" height="8" rx="2" />
                <path d="M5 6V4.5a3 3 0 0 1 6 0V6" />
              </svg>
              Continue with Logto
            </a>
          )}
          {googleErr && <p className="text-center text-sm text-red-400">{googleErr}</p>}
          <div className="flex items-center gap-3 text-xs text-faint">
            <span className="h-px flex-1 bg-line" />
            or continue with email
            <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}
      <PasskeyAuth />
      {mode === "signup" && refCode && (
        <p className="rounded-lg border border-emerald-400/30 bg-emerald-400/5 px-3 py-2 text-[11px] text-emerald-200">
          🎁 You were invited — you and your friend both get a discount on Pro
          when you subscribe.
        </p>
      )}
      {mode === "signup" && (
        <div>
          <label className="mb-1.5 block text-sm text-muted">Display name</label>
          <div className="relative">
            <FieldIcon>{ICONS.user}</FieldIcon>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className={inputCls}
            />
          </div>
        </div>
      )}
      <div>
        <label className="mb-1.5 block text-sm text-muted">Email</label>
        <div className="relative">
          <FieldIcon>{ICONS.mail}</FieldIcon>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-muted">Password</label>
        <div className="relative">
          <FieldIcon>{ICONS.lock}</FieldIcon>
          <input
            type={showPw ? "text" : "password"}
            required
            minLength={mode === "signup" ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "signup" ? "Min. 8 characters" : "Your password"}
            className={`${inputCls} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            aria-label={showPw ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-faint transition-colors hover:text-muted"
          >
            <svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              {showPw ? ICONS.eyeOff : ICONS.eye}
            </svg>
          </button>
        </div>
      </div>
      {/* honeypot — invisible to humans, bots fill it */}
      <input
        ref={honeypotRef}
        type="text"
        name="website"
        defaultValue=""
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      {pending && mode === "signup" && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-sm text-emerald-200"
        >
          <p className="font-semibold">Check your email 📬</p>
          <p className="mt-1 text-xs leading-5 opacity-90">
            We sent a 6-digit confirmation code to <span className="font-mono">{email}</span>.
            Enter it below to activate your account. The first module of every
            course and the first case of every lab are free — no card needed.
            Can&apos;t find it? Check spam — the code expires in 24 hours.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              className="w-28 rounded-lg border border-emerald-400/40 bg-surface px-3 py-2 text-center font-mono text-lg font-bold tracking-[0.3em] text-ink outline-none focus:border-emerald-400"
            />
            <button
              type="button"
              disabled={verifying || code.length !== 6}
              onClick={async () => {
                setVerifying(true);
                setError("");
                try {
                  const res = await fetch("/api/auth/verify-code", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, code }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setError(data.error ?? "Verification failed.");
                    return;
                  }
                  syncGuestProgress();
                  try { sessionStorage.setItem("aml-welcome", "1"); } catch {}
                  window.dispatchEvent(new Event("aml:auth"));
                  router.push("/profile");
                  router.refresh();
                } finally {
                  setVerifying(false);
                }
              }}
              className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-emerald-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
            >
              {verifying ? "Verifying…" : "Verify"}
            </button>
          </div>
        </motion.div>
      )}
      {turnstileSiteKey && <div ref={turnstileRef} className="flex justify-center" />}
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
      <motion.button
        type="submit"
        disabled={loading || (pending && mode === "signup")}
        whileHover={{ scale: loading ? 1 : 1.015 }}
        whileTap={{ scale: 0.985 }}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
      >
        {loading ? (
          "Please wait…"
        ) : (
          <>
            {mode === "login" ? "Sign in" : "Create account"}
            <motion.svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={{ x: [0, 3, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              {ICONS.arrow}
            </motion.svg>
          </>
        )}
      </motion.button>
        </>
      )}
    </form>
  );
}
