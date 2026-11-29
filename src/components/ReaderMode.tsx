"use client";

import { useEffect } from "react";

/*
 * Toggles `reader-mode` on <html> while mounted — CSS hides the site
 * header/footer/overlays so course and chapter pages stay focused.
 */
export default function ReaderMode() {
  useEffect(() => {
    const el = document.documentElement;
    el.classList.add("reader-mode");
    return () => el.classList.remove("reader-mode");
  }, []);
  return null;
}
