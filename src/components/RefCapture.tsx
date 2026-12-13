"use client";

import { useEffect } from "react";

/* Referral capture — reads ?ref=CODE (or ?referral=) from the landing URL,
   stores it in localStorage for the email signup form and in a 30-day
   cookie so OAuth signups (Google/GitHub/Logto) can attribute server-side.
   Strips the param from the address bar afterwards. */

const LS_KEY = "aml-ref-code";
const COOKIE = "aml_ref";
const CODE_RE = /^REF-[A-Z0-9]{8}$/i;

export default function RefCapture() {
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const raw = url.searchParams.get("ref") ?? url.searchParams.get("referral");
      if (raw) {
        const code = raw.trim().toUpperCase();
        if (CODE_RE.test(code)) {
          localStorage.setItem(LS_KEY, code);
          document.cookie = `${COOKIE}=${code}; max-age=${30 * 86400}; path=/; samesite=lax`;
        }
        url.searchParams.delete("ref");
        url.searchParams.delete("referral");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch {}
  }, []);
  return null;
}
