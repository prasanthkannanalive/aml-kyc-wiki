"use client";

import { useEffect } from "react";

/*
 * Adds `reader-mode` to <html> while mounted — the existing CSS hides all
 * site chrome ([data-chrome]: header, footer, announcement, auth nudge,
 * feedback widget). Used by chromeless embeds (/embed/*) and immersive
 * surfaces like the training player. No exit button — the host surface
 * provides its own navigation.
 */
export default function HideChrome() {
  useEffect(() => {
    const el = document.documentElement;
    el.classList.add("reader-mode");
    return () => el.classList.remove("reader-mode");
  }, []);
  return null;
}
