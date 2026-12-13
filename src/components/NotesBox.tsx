"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const LS_POS = "notes-widget-pos";
const LS_OPEN = "notes-widget-open";

export default function NotesBox({
  slug,
  chapter,
  initial,
  signedIn,
}: {
  slug: string;
  chapter: string;
  initial: string;
  signedIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  // anchored by right/bottom offsets so it stays put on resize;
  // bottom clears the fixed chapter nav bar (h-14 = 56px) + gap
  const [pos, setPos] = useState({ right: 16, bottom: 72 });
  const drag = useRef<{ x: number; y: number; r: number; b: number } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const p = localStorage.getItem(LS_POS);
      if (p) {
        const saved = JSON.parse(p) as { right?: number; bottom?: number };
        setPos({
          right: saved.right ?? 16,
          bottom: Math.max(saved.bottom ?? 72, 64),
        });
      }
      if (localStorage.getItem(LS_OPEN) === "1") setOpen(true);
    } catch {}
  }, []);

  function clamp(next: { right: number; bottom: number }) {
    const el = panelRef.current;
    const w = el?.offsetWidth ?? 340;
    const h = el?.offsetHeight ?? 280;
    return {
      right: Math.min(Math.max(next.right, -w + 80), window.innerWidth - 80),
      bottom: Math.min(Math.max(next.bottom, 64), window.innerHeight - 60),
    };
  }

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("button")) return;
    drag.current = { x: e.clientX, y: e.clientY, r: pos.right, b: pos.bottom };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    setPos(
      clamp({
        right: d.r - (e.clientX - d.x),
        bottom: d.b - (e.clientY - d.y),
      })
    );
  }

  function onPointerUp() {
    if (!drag.current) return;
    drag.current = null;
    setPos((p) => {
      try {
        localStorage.setItem(LS_POS, JSON.stringify(p));
      } catch {}
      return p;
    });
  }

  function toggle() {
    setOpen((o) => {
      const next = !o;
      try {
        localStorage.setItem(LS_OPEN, next ? "1" : "0");
      } catch {}
      return next;
    });
  }

  async function save() {
    setState("saving");
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, chapter, text }),
      });
      setState(res.ok ? "saved" : "error");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  const hasNote = initial.trim().length > 0 || text.trim().length > 0;

  return (
    <>
      {/* collapsed bubble */}
      {!open && (
        <button
          type="button"
          onClick={toggle}
          className="fixed z-50 flex items-center gap-2 rounded-full border border-emerald-400/40 bg-surface px-4 py-2.5 text-xs font-semibold text-emerald-300 shadow-lg shadow-black/30 transition-colors hover:bg-emerald-400/10"
          style={{ right: pos.right, bottom: pos.bottom }}
          aria-label="Open notes"
        >
          <span aria-hidden>✎</span> Notes
          {hasNote && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
        </button>
      )}

      {/* floating panel */}
      {open && (
        <div
          ref={panelRef}
          className="fixed z-50 w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-line bg-surface shadow-2xl shadow-black/50"
          style={{ right: pos.right, bottom: pos.bottom }}
        >
          <div
            className="flex cursor-grab items-center justify-between rounded-t-xl border-b border-line bg-surface-2/60 px-3 py-2 active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
              Notes — {chapter}
            </p>
            <button
              type="button"
              onClick={toggle}
              className="rounded px-1.5 py-0.5 text-xs text-muted hover:text-ink"
              aria-label="Close notes"
            >
              ✕
            </button>
          </div>

          <div className="p-3">
            {signedIn ? (
              <>
                <textarea
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setState("idle");
                  }}
                  rows={7}
                  maxLength={8000}
                  placeholder="Jot down key points, mnemonics, or questions to revisit…"
                  className="w-full resize-y rounded-lg border border-line bg-background/60 p-2.5 text-sm leading-6 text-body placeholder:text-faint focus:border-emerald-400/50 focus:outline-none"
                />
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={save}
                    disabled={state === "saving"}
                    className="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-60"
                  >
                    {state === "saving" ? "Saving…" : "Save note"}
                  </button>
                  {state === "saved" && (
                    <span className="text-xs font-medium text-emerald-400">Saved ✓</span>
                  )}
                  {state === "error" && (
                    <span className="text-xs font-medium text-red-400">Save failed</span>
                  )}
                  <span className="ml-auto text-[10px] text-faint">{text.length}/8000</span>
                </div>
              </>
            ) : (
              <p className="py-2 text-sm text-muted">
                <Link href="/login" className="font-medium text-emerald-400 hover:underline">
                  Sign in
                </Link>{" "}
                to take and save notes on this chapter.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
