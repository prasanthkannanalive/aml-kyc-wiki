"use client";

import { useEffect } from "react";

/*
 * Adds `reader-mode` to <html> while mounted — the existing CSS hides all
 * site chrome ([data-chrome]: header, footer, announcement, auth nudge,
 * feedback widget) so /embed/* pages render chromeless inside iframes
 * (e.g. the Product Hunt interactive demo). No exit button — the frame
 * is not a navigation context.
 */
export default function EmbedMode() {
  useEffect(() => {
    const el = document.documentElement;
    el.classList.add("reader-mode");
    return () => el.classList.remove("reader-mode");
  }, []);
  return null;
}
