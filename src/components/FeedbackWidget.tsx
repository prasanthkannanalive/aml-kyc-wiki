"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const SKIP_PATHS = ["/login", "/signup", "/admin-akw"];
const LS_POS = "feedback-widget-pos-v2";

const CATEGORIES = [
  { id: "bug", label: "Bug" },
  { id: "content", label: "Content error" },
  { id: "idea", label: "Idea" },
  { id: "question", label: "Question" },
  { id: "other", label: "Other" },
] as const;

export default function FeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<string>("bug");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // floating panel anchored by right/bottom offsets — draggable like NotesBox
  const [pos, setPos] = useState({ right: 16, bottom: 72 });
  const drag = useRef<{ x: number; y: number; r: number; b: number } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const p = localStorage.getItem(LS_POS);
        if (p) {
          const saved = JSON.parse(p) as { right?: number; bottom?: number };
          setPos({
            right: saved.right ?? 16,
            bottom: Math.max(saved.bottom ?? 72, 64),
          });
        }
      } catch {}
    }, 0);
    return () => clearTimeout(t);
  }, []);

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

  function clamp(next: { right: number; bottom: number }) {
    const el = panelRef.current;
    const w = el?.offsetWidth ?? 380;
    void el?.offsetHeight;
    return {
      right: Math.min(Math.max(next.right, -w + 60), window.innerWidth - 60),
      bottom: Math.min(Math.max(next.bottom, 16), window.innerHeight - 60),
    };
  }

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("button, input, textarea, select, a")) return;
    drag.current = { x: e.clientX, y: e.clientY, r: pos.right, b: pos.bottom };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    setPos(clamp({ right: d.r - (e.clientX - d.x), bottom: d.b - (e.clientY - d.y) }));
  }

  function onPointerUp() {
    if (!drag.current) return;
    drag.current = null;
    setPos((p) => {
      try { localStorage.setItem(LS_POS, JSON.stringify(p)); } catch {}
      return p;
    });
  }

  // compress screenshot client-side — max 1200px, JPEG ~q0.72 → small data URL
  const attachShot = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", 0.72);
      if (data.length <= 400_000) setScreenshot(data);
    };
    img.src = url;
  };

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
          category,
          page: pathname,
          screenshot: screenshot ?? undefined,
        }),
      });
      setState("done");
      setMessage("");
      setScreenshot(null);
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
        className="fixed bottom-5 right-4 z-[84] flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/40 bg-zinc-950/90 text-emerald-300 shadow-lg shadow-black/30 backdrop-blur transition-transform hover:scale-105"
      >
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 11.5a1.5 1.5 0 0 1-1.5 1.5H5L2 15V3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v8Z" />
          <path d="M5.5 6h5M5.5 8.5h3" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            className="fixed z-[86] w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-line bg-zinc-950/95 shadow-2xl shadow-black/50 backdrop-blur"
            style={{ right: pos.right, bottom: pos.bottom }}
          >
            {/* drag handle — move the panel anywhere */}
            <div
              className="flex cursor-grab items-center justify-between rounded-t-2xl border-b border-line/60 px-4 py-2.5 active:cursor-grabbing"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-faint" aria-hidden>⠿</span>
                <h3 className="text-sm font-bold text-ink">Feedback &amp; bug report</h3>
              </div>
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

            <div className="p-4">
              {state === "done" ? (
                <p className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3 py-3 text-center text-sm font-semibold text-emerald-300">
                  ✓ Thanks — feedback received!
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setCategory(c.id)}
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                          category === c.id
                            ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                            : "border-line bg-surface/60 text-muted hover:text-ink"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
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
                    placeholder={
                      category === "bug"
                        ? "What broke? Which page, what you clicked, what you expected…"
                        : "What's working? What's missing? What should we build next?"
                    }
                    className="mt-2 w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder-faint outline-none focus:border-emerald-400"
                  />
                  <p className="mt-1.5 font-mono text-[9px] text-faint">
                    Page: {pathname} · category: {category}
                  </p>
                  {screenshot && (
                    <div className="relative mt-2 inline-block">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                      <img
                        src={screenshot}
                        alt="Screenshot preview"
                        className="max-h-28 rounded-lg border border-line"
                      />
                      <button
                        onClick={() => setScreenshot(null)}
                        className="absolute -right-2 -top-2 rounded-full border border-line bg-zinc-950 px-1.5 text-[10px] text-muted hover:text-ink"
                        aria-label="Remove screenshot"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) attachShot(f);
                        e.target.value = "";
                      }}
                    />
                    <button
                      onClick={() => fileRef.current?.click()}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-medium text-muted transition-colors hover:border-emerald-400/40 hover:text-ink"
                    >
                      📎 Attach screenshot
                    </button>
                    <button
                      onClick={submit}
                      disabled={!message.trim() || state === "sending"}
                      className="ml-auto rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
                    >
                      {state === "sending" ? "Sending…" : "Send"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
