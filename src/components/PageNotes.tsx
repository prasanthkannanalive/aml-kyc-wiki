"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const LS_POS = "page-notes-pos-v2";
const LS_OPEN = "page-notes-open";
const SKIP = /^\/courses\/[^/]+\/chapters\//; // chapter pages have NotesBox already
const SKIP_PATHS = ["/login", "/signup", "/admin-akw"];

export default function PageNotes() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [pos, setPos] = useState({ right: 16, bottom: 78 });
  const drag = useRef<{ x: number; y: number; r: number; b: number; mode: "bubble" | "panel" } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLButtonElement>(null);

  const lsKey = `page-notes:${pathname}`;

  useEffect(() => {
    // localStorage isn't available during SSR — hydrate async after mount
    const t = setTimeout(() => {
      try {
        const p = localStorage.getItem(LS_POS);
        if (p) {
          const s = JSON.parse(p) as { right?: number; bottom?: number };
          setPos({ right: s.right ?? 16, bottom: Math.max(s.bottom ?? 78, 12) });
        }
        if (localStorage.getItem(LS_OPEN) === "1") setOpen(true);
      } catch {}
      setReady(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // figure out auth once, then load the note for this page
  useEffect(() => {
    if (!ready || !pathname) return;
    let cancelled = false;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then(async (d) => {
        if (cancelled) return;
        const si = !!d.user;
        setSignedIn(si);
        if (si) {
          const res = await fetch(`/api/notes?page=${encodeURIComponent(pathname)}`);
          const j = await res.json().catch(() => ({}));
          if (!cancelled && j.ok && typeof j.text === "string") setText(j.text);
        } else {
          try { setText(localStorage.getItem(lsKey) ?? ""); } catch {}
        }
        if (!cancelled) setLoaded(true);
      })
      .catch(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, pathname]);

  if (!ready || !pathname) return null;
  if (SKIP.test(pathname) || SKIP_PATHS.some((p) => pathname.startsWith(p))) return null;

  function clamp(next: { right: number; bottom: number }, el?: HTMLElement | null) {
    const w = el?.offsetWidth ?? (open ? 340 : 130);
    void el?.offsetHeight;
    return {
      right: Math.min(Math.max(next.right, -w + 60), window.innerWidth - 60),
      bottom: Math.min(Math.max(next.bottom, 12), window.innerHeight - 60),
    };
  }

  function onPointerDown(e: React.PointerEvent) {
    const mode = open ? "panel" : "bubble";
    drag.current = { x: e.clientX, y: e.clientY, r: pos.right, b: pos.bottom, mode };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    setPos(clamp({ right: d.r - (e.clientX - d.x), bottom: d.b - (e.clientY - d.y) }, d.mode === "panel" ? panelRef.current : bubbleRef.current));
  }
  function onPointerUp() {
    if (!drag.current) return;
    drag.current = null;
    setPos((p) => {
      try { localStorage.setItem(LS_POS, JSON.stringify(p)); } catch {}
      return p;
    });
  }

  function toggle() {
    setOpen((o) => {
      const n = !o;
      try { localStorage.setItem(LS_OPEN, n ? "1" : "0"); } catch {}
      return n;
    });
  }

  async function save() {
    setState("saving");
    try {
      if (signedIn) {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ page: pathname, text }),
        });
        setState(res.ok ? "saved" : "error");
      } else {
        try { localStorage.setItem(lsKey, text); } catch {}
        setState("saved");
      }
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  const hasNote = text.trim().length > 0;

  return (
    <>
      {!open && (
        <button
          ref={bubbleRef}
          type="button"
          onClick={toggle}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          className="fixed z-[80] flex cursor-grab items-center gap-2 rounded-full border border-sky-400/40 bg-surface px-4 py-2.5 text-xs font-semibold text-sky-300 shadow-lg shadow-black/30 backdrop-blur transition-colors hover:bg-sky-400/10 active:cursor-grabbing"
          style={{ right: pos.right, bottom: pos.bottom }}
          aria-label="Open notes"
          title="Drag to move · click to open"
        >
          <span aria-hidden>✎</span> Notes
          {hasNote && <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />}
        </button>
      )}

      {open && (
        <div
          ref={panelRef}
          className="fixed z-[82] w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-line bg-surface shadow-2xl shadow-black/50"
          style={{ right: pos.right, bottom: pos.bottom }}
        >
          <div
            className="flex cursor-grab items-center justify-between rounded-t-xl border-b border-line bg-surface-2/60 px-3 py-2 active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
              Scratchpad{pathname ? ` — ${pathname}` : ""}
            </p>
            <button type="button" onClick={toggle} className="rounded px-1.5 py-0.5 text-xs text-muted hover:text-ink" aria-label="Close notes">
              ✕
            </button>
          </div>
          <div className="p-3">
            {!loaded ? (
              <p className="py-2 text-xs text-faint">Loading…</p>
            ) : signedIn ? (
              <>
                <textarea
                  value={text}
                  onChange={(e) => { setText(e.target.value); setState("idle"); }}
                  rows={7}
                  maxLength={8000}
                  placeholder="Jot down key points, mnemonics, or questions to revisit on this page…"
                  className="w-full resize-y rounded-lg border border-line bg-background/60 p-2.5 text-sm leading-6 text-body placeholder:text-faint focus:border-sky-400/50 focus:outline-none"
                />
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" onClick={save} disabled={state === "saving"}
                    className="rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-300 disabled:opacity-60">
                    {state === "saving" ? "Saving…" : "Save note"}
                  </button>
                  {state === "saved" && <span className="text-xs font-medium text-sky-400">Saved ✓</span>}
                  {state === "error" && <span className="text-xs font-medium text-red-400">Save failed</span>}
                  <span className="ml-auto text-[10px] text-faint">{text.length}/8000</span>
                </div>
              </>
            ) : (
              <>
                <textarea
                  value={text}
                  onChange={(e) => { setText(e.target.value); setState("idle"); }}
                  rows={6}
                  maxLength={8000}
                  placeholder="Quick notes stay in this browser — sign in to sync them across devices."
                  className="w-full resize-y rounded-lg border border-line bg-background/60 p-2.5 text-sm leading-6 text-body placeholder:text-faint focus:border-sky-400/50 focus:outline-none"
                />
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" onClick={save}
                    className="rounded-lg border border-sky-400/50 px-3 py-1.5 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-400/10">
                    Save on this device
                  </button>
                  {state === "saved" && <span className="text-xs font-medium text-sky-400">Saved ✓</span>}
                  <Link href="/login" className="ml-auto text-[11px] font-medium text-sky-400 hover:underline">Sign in to sync →</Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
