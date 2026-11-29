"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const SKIP_PATHS = ["/login", "/signup", "/admin-akw"];

export default function FeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  useEffect(() => {
    if (!open) return;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user?.email) setEmail((e) => e || d.user.email);
      })
      .catch(() => {});
  }, [open]);

  if (SKIP_PATHS.some((p) => pathname?.startsWith(p))) return null;

  const submit = async () => {
    if (!message.trim() || state === "sending") return;
    setState("sending");
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          message,
          page: pathname,
        }),
      });
      setState("done");
      setMessage("");
      setTimeout(() => {
        setOpen(false);
        setState("idle");
      }, 1600);
    } catch {
      setState("idle");
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Send feedback"
        className="fixed bottom-5 right-5 z-[70] flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/40 bg-zinc-950/90 text-emerald-300 shadow-lg shadow-black/30 backdrop-blur transition-transform hover:scale-105"
      >
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 11.5a1.5 1.5 0 0 1-1.5 1.5H5L2 15V3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v8Z" />
          <path d="M5.5 6h5M5.5 8.5h3" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-line bg-zinc-950/95 p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-ink">Feedback &amp; suggestions</h3>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1 text-faint hover:text-ink"
                  aria-label="Close"
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="m4 4 8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Bugs, content gaps, feature ideas — it goes straight to the team.
                Page: <code className="font-mono text-faint">{pathname}</code>
              </p>
              {state === "done" ? (
                <p className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3 py-3 text-center text-sm font-semibold text-emerald-300">
                  ✓ Thanks — feedback received!
                </p>
              ) : (
                <>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    placeholder="Email (optional — for follow-up)"
                    className="mt-3 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder-faint outline-none focus:border-emerald-400"
                  />
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    placeholder="What's working? What's missing? What should we build next?"
                    className="mt-2 w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder-faint outline-none focus:border-emerald-400"
                  />
                  <button
                    onClick={submit}
                    disabled={!message.trim() || state === "sending"}
                    className="mt-3 w-full rounded-lg bg-emerald-400 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
                  >
                    {state === "sending" ? "Sending…" : "Send feedback"}
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
