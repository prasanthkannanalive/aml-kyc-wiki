"use client";

import { useState } from "react";

// Collapsible header search — icon by default, expands to the input,
// X closes it back to the icon. Keeps the header clean on small screens.
export default function HeaderSearch({ placeholder }: { placeholder: string }) {
  const [open, setOpen] = useState(false);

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
    <form action="/search" method="get" className="hidden flex-1 max-w-xs items-center gap-1 md:flex">
      <input
        autoFocus
        type="search"
        name="q"
        placeholder={placeholder}
        className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink placeholder-faint outline-none transition-colors focus:border-emerald-400"
      />
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Close search"
        className="rounded-lg p-1.5 text-faint transition-colors hover:text-ink"
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="m4 4 8 8M12 4l-8 8" />
        </svg>
      </button>
    </form>
  );
}
