"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/*
 * Toggles `reader-mode` on <html> while mounted — CSS hides the site
 * header/footer/overlays so course and chapter pages stay focused.
 * Renders a floating exit control so readers can get back to the nav.
 */
export default function ReaderMode() {
  const router = useRouter();
  useEffect(() => {
    const el = document.documentElement;
    el.classList.add("reader-mode");
    return () => el.classList.remove("reader-mode");
  }, []);

  const exit = () => {
    // only go "back" if the visitor actually came from inside the site —
    // direct landings (Google, shared links) go to the course catalog
    try {
      if (document.referrer && new URL(document.referrer).origin === window.location.origin) {
        router.back();
        return;
      }
    } catch {}
    router.push("/courses");
  };

  return (
    <button
      onClick={exit}
      className="fixed right-4 top-4 z-[100] rounded-full border border-line bg-zinc-950/90 px-3.5 py-1.5 text-[11px] font-semibold text-muted shadow-lg backdrop-blur transition-colors hover:border-emerald-400/50 hover:text-ink"
    >
      ← Exit reader mode
    </button>
  );
}
