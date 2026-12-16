"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SearchItem } from "@/components/SearchBrowser";

const KIND_COLORS: Record<SearchItem["kind"], string> = {
  Course: "bg-emerald-400/10 text-emerald-300",
  Chapter: "bg-sky-400/10 text-sky-300",
  Question: "bg-amber-400/10 text-amber-300",
  Term: "bg-violet-400/10 text-violet-300",
  Case: "bg-red-400/10 text-red-300",
  Discipline: "bg-cyan-400/10 text-cyan-300",
  Tool: "bg-fuchsia-400/10 text-fuchsia-300",
  Document: "bg-orange-400/10 text-orange-300",
  Regulator: "bg-teal-400/10 text-teal-300",
  Vendor: "bg-indigo-400/10 text-indigo-300",
};

// Collapsible header search — icon by default, expands to the input with
// live suggestions scanned across the whole site index. X closes it back
// to the icon. Keeps the header clean on small screens.
export default function HeaderSearch({ placeholder }: { placeholder: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchItem[]>([]);
  const [active, setActive] = useState(-1);
  const [showDrop, setShowDrop] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // debounced suggest fetch
  useEffect(() => {
    if (!open) return;
    const query = q.trim();
    if (query.length < 2) {
      queueMicrotask(() => {
        setResults([]);
        setShowDrop(false);
      });
      return;
    }
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search-suggest?q=${encodeURIComponent(query)}`);
        const d = await r.json();
        setResults(d.results ?? []);
        setShowDrop(true);
        setActive(-1);
      } catch {
        setResults([]);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q, open]);

  // close dropdown on outside click
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setShowDrop(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const go = (href: string) => {
    setShowDrop(false);
    setOpen(false);
    setQ("");
    router.push(href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter") {
      if (active >= 0 && results[active]) {
        e.preventDefault();
        go(results[active].href);
      }
      // else: native form GET to /search?q=…
    } else if (e.key === "Escape") {
      setShowDrop(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="hidden rounded-lg p-2 text-muted transition-colors hover:text-ink md:block"
      >
        <svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3 3" />
        </svg>
      </button>
    );
  }

  return (
    <div ref={boxRef} className="relative hidden flex-1 max-w-xs items-center gap-1 md:flex">
      <form
        action="/search"
        method="get"
        className="flex flex-1 items-center gap-1"
        onSubmit={() => {
          setShowDrop(false);
          setOpen(false);
        }}
      >
        <input
          autoFocus
          type="search"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
          onFocus={() => results.length > 0 && setShowDrop(true)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink placeholder-faint outline-none transition-colors focus:border-emerald-400"
        />
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setQ("");
            setResults([]);
          }}
          aria-label="Close search"
          className="rounded-lg p-1.5 text-faint transition-colors hover:text-ink"
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="m4 4 8 8M12 4l-8 8" />
          </svg>
        </button>
      </form>

      {showDrop && results.length > 0 && (
        <div className="absolute left-0 right-8 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-line bg-zinc-950/95 shadow-2xl backdrop-blur">
          <ul className="max-h-80 overflow-y-auto py-1">
            {results.map((r, i) => (
              <li key={`${r.href}-${r.title}`}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r.href)}
                  className={`flex w-full items-start gap-2.5 px-3 py-2 text-left transition-colors ${
                    i === active ? "bg-emerald-400/10" : "hover:bg-surface-2/60"
                  }`}
                >
                  <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${KIND_COLORS[r.kind]}`}>
                    {r.kind}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium text-ink">{r.title}</span>
                    <span className="block truncate text-[10px] text-faint">{r.subtitle}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-line/60 px-3 py-1.5 text-[10px] text-faint">
            ↑↓ navigate · Enter opens · Esc closes · full results on submit
          </div>
        </div>
      )}
    </div>
  );
}
