"use client";

import { useEffect, useRef, useState } from "react";

/*
 * ReadingModes — switchable reading experiences for chapter pages:
 *  - read:    default rendering
 *  - bionic:  bionic-reading style — first ~35% of each word bolded
 *  - focus:   spotlight ruler — dims the article except ~3 lines under cursor
 *  - flip:    page-flip view — chapter text paginated into flip pages
 * Mode persists in localStorage; all transforms are DOM-level and fully reversible.
 */

type Mode = "read" | "bionic" | "focus" | "flip";

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "read", label: "Read", hint: "Standard reading view" },
  { id: "bionic", label: "Bionic", hint: "Bold word starts guide your eyes" },
  { id: "focus", label: "Focus", hint: "Spotlight on the lines you're reading" },
  { id: "flip", label: "Flip", hint: "Page-turn view through the chapter" },
];

const LS_KEY = "reading-mode";
const flipPageKey = () => `reading-flip-page:${window.location.pathname}`;

/* ---------- helpers (DOM-level, reversible) ---------- */

function unwrapBionic(root: ParentNode) {
  root.querySelectorAll("b.bionic").forEach((b) => {
    b.replaceWith(document.createTextNode(b.textContent ?? ""));
  });
}

function applyBionic(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const p = node.parentElement;
      if (!p) return NodeFilter.FILTER_REJECT;
      if (
        p.closest(
          "button, a, code, script, style, textarea, select, .group, [data-no-bionic]"
        )
      )
        return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const targets: Text[] = [];
  let n: Node | null;
  while ((n = walker.nextNode())) targets.push(n as Text);
  for (const node of targets) {
    const text = node.nodeValue ?? "";
    if (!/[A-Za-z]{3,}/.test(text)) continue;
    const frag = document.createDocumentFragment();
    const re = /[A-Za-z]+(?:['’\-][A-Za-z]+)*/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const word = m[0];
      if (m.index > last)
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const count = Math.max(1, Math.ceil(word.length * 0.35));
      const b = document.createElement("b");
      b.className = "bionic font-semibold";
      b.textContent = word.slice(0, count);
      frag.appendChild(b);
      frag.appendChild(document.createTextNode(word.slice(count)));
      last = m.index + word.length;
    }
    if (last < text.length)
      frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode?.replaceChild(frag, node);
  }
}

const spotlightMoves = new WeakMap<HTMLElement, (e: PointerEvent) => void>();

function clearFocus(article: HTMLElement) {
  const ov = article.querySelector<HTMLElement>(".reading-spotlight");
  if (ov) {
    const mv = spotlightMoves.get(ov);
    if (mv) article.removeEventListener("pointermove", mv);
    spotlightMoves.delete(ov);
    ov.remove();
  }
  article.classList.remove("relative");
}

function applyFocus(article: HTMLElement) {
  article.classList.add("relative");
  const ov = document.createElement("div");
  ov.className = "reading-spotlight";
  const band =
    "linear-gradient(to bottom,#000 0,#000 calc(var(--spot-y,50%) - 4.5em),transparent calc(var(--spot-y,50%) - 4.5em),transparent calc(var(--spot-y,50%) + 4.5em),#000 calc(var(--spot-y,50%) + 4.5em))";
  ov.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:20;` +
    `background:rgba(5,5,8,0.68);-webkit-mask-image:${band};mask-image:${band};`;
  const onMove = (e: PointerEvent) => {
    const r = article.getBoundingClientRect();
    ov.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
  };
  spotlightMoves.set(ov, onMove);
  article.appendChild(ov);
  article.addEventListener("pointermove", onMove);
  // centre the band until the pointer moves
  const r = article.getBoundingClientRect();
  ov.style.setProperty("--spot-y", `${r.height / 2}px`);
}

/* ---------- flip mode ---------- */

const FLIP_CSS = `
.rm-flip-pager{position:relative;height:72vh}
.rm-flip-page{position:absolute;inset:0;overflow-y:auto;padding-right:4px;
  transform-origin:left center;backface-visibility:hidden;
  transition:transform .45s ease,opacity .45s ease}
.rm-flip-page.off{display:none}
.rm-flip-page.out{transform:rotateY(-78deg);opacity:0}
.rm-flip-page.pre{transform:rotateY(42deg);opacity:0}
.rm-flip-pager{perspective:1400px}
`;

function ensureFlipCss() {
  if (document.getElementById("rm-flip-css")) return;
  const s = document.createElement("style");
  s.id = "rm-flip-css";
  s.textContent = FLIP_CSS;
  document.head.appendChild(s);
}

/** Split the chapter container's children into page-sized groups. */
function groupIntoPages(container: HTMLElement): HTMLElement[][] {
  const kids = Array.from(container.children) as HTMLElement[];
  const pages: HTMLElement[][] = [[]];
  for (const el of kids) {
    const isHead = el.tagName === "H2" || el.tagName === "H3";
    const cur = pages[pages.length - 1];
    if ((isHead && cur.length > 0) || cur.length >= 16) pages.push([]);
    pages[pages.length - 1].push(el);
  }
  return pages.filter((p) => p.length > 0);
}

function setupFlip(article: HTMLElement): {
  pager: HTMLDivElement;
  pageEls: HTMLElement[];
} {
  ensureFlipCss();
  const container = article.querySelector<HTMLElement>(":scope > div");
  if (!container) throw new Error("no container");
  const groups = groupIntoPages(container);

  const pager = document.createElement("div");
  pager.className = "rm-flip-pager";
  const pageEls: HTMLElement[] = [];

  groups.forEach((group, i) => {
    const page = document.createElement("div");
    page.className = "rm-flip-page" + (i === 0 ? "" : " off");
    group.forEach((el) => page.appendChild(el)); // moves nodes
    pager.appendChild(page);
    pageEls.push(page);
  });

  container.style.display = "none";
  article.appendChild(pager);
  return { pager, pageEls };
}

function clearFlip(article: HTMLElement) {
  const pager = article.querySelector<HTMLElement>(".rm-flip-pager");
  if (!pager) return;
  const container = article.querySelector<HTMLElement>(":scope > div");
  // move all page children back in order, then remove pager
  pager.querySelectorAll<HTMLElement>(".rm-flip-page").forEach((page) => {
    while (page.firstChild) container?.appendChild(page.firstChild);
  });
  pager.remove();
  if (container) container.style.display = "";
}

/* ---------- component ---------- */

export default function ReadingModes() {
  const [mode, setMode] = useState<Mode>("read");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const flipRef = useRef<{ pageEls: HTMLElement[]; cur: number } | null>(null);

  useEffect(() => {
    try {
      const m = localStorage.getItem(LS_KEY) as Mode | null;
      if (m && MODES.some((x) => x.id === m)) queueMicrotask(() => setMode(m));
    } catch {}
  }, []);

  function go(delta: number) {
    const f = flipRef.current;
    if (!f) return;
    const next = f.cur + delta;
    if (next < 0 || next >= f.pageEls.length) return;
    const curEl = f.pageEls[f.cur];
    const nextEl = f.pageEls[next];
    curEl.classList.add("out");
    nextEl.classList.remove("off", "pre");
    nextEl.classList.add("pre");
    void nextEl.offsetWidth; // reflow so the transition runs
    nextEl.classList.remove("pre");
    setTimeout(() => {
      curEl.classList.remove("out");
      curEl.classList.add("off");
    }, 480);
    f.cur = next;
    setPage(next);
    try {
      localStorage.setItem(flipPageKey(), String(next));
    } catch {}
  }

  useEffect(() => {
    const article = document.querySelector("article");
    if (!article) return;

    // always clean previous mode first
    unwrapBionic(article);
    clearFocus(article as HTMLElement);
    clearFlip(article as HTMLElement);
    flipRef.current = null;

    if (mode === "bionic") applyBionic(article as HTMLElement);
    if (mode === "focus") applyFocus(article as HTMLElement);
    if (mode === "flip") {
      try {
        const { pageEls } = setupFlip(article as HTMLElement);
        // restore last-read page without animation
        let start = 0;
        try {
          start = Math.min(
            Math.max(0, parseInt(localStorage.getItem(flipPageKey()) ?? "0", 10) || 0),
            pageEls.length - 1
          );
        } catch {}
        pageEls.forEach((el, i) => {
          el.classList.toggle("off", i !== start);
        });
        flipRef.current = { pageEls, cur: start };
        queueMicrotask(() => {
          setTotal(pageEls.length);
          setPage(start);
        });
      } catch {
        queueMicrotask(() => setMode("read"));
      }
    }
    try {
      localStorage.setItem(LS_KEY, mode);
    } catch {}

    if (mode === "flip") {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
  }, [mode]);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      const article = document.querySelector("article");
      if (!article) return;
      unwrapBionic(article);
      clearFocus(article as HTMLElement);
      clearFlip(article as HTMLElement);
    };
  }, []);

  return (
    <div className="fixed bottom-16 left-1/2 z-40 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-line bg-surface/90 p-1 shadow-xl shadow-black/30 backdrop-blur">
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          title={m.hint}
          onClick={() => setMode(m.id)}
          className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
            mode === m.id
              ? "bg-emerald-400 text-zinc-950"
              : "text-muted hover:text-ink"
          }`}
        >
          {m.label}
        </button>
      ))}
      {mode === "flip" && total > 0 && (
        <div className="ml-1 flex items-center gap-1 border-l border-line pl-2">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={page === 0}
            className="rounded-full px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
            aria-label="Previous page"
          >
            ←
          </button>
          <span className="font-mono text-[10px] text-faint">
            {page + 1}/{total}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={page >= total - 1}
            className="rounded-full px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
            aria-label="Next page"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
