"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/*
 * Toggles `reader-mode` on <html> while mounted — CSS hides the site
 * header/footer/overlays so course and chapter pages stay focused.
 * "Exit reader mode" reveals the chrome in place; navigating to another
 * chapter re-engages it.
 */
export default function ReaderMode() {
  const pathname = usePathname();
  const [exited, setExited] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setExited(false));
    const el = document.documentElement;
    el.classList.add("reader-mode");
    return () => el.classList.remove("reader-mode");
  }, [pathname]);

  const exit = () => {
    setExited(true);
    document.documentElement.classList.remove("reader-mode");
  };

  if (exited) return null;

  return (
    <button
      onClick={exit}
      className="fixed right-4 top-[calc(var(--audio-bar-h,0px)+0.75rem)] z-[100] rounded-full border border-line bg-zinc-950/90 px-3.5 py-1.5 text-[11px] font-semibold text-muted shadow-lg backdrop-blur transition-colors hover:border-emerald-400/50 hover:text-ink"
    >
      ← Exit reader mode
    </button>
  );
}
