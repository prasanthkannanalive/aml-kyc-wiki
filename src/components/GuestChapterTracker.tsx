"use client";

import { useEffect } from "react";

const LS_KEY = "aml-guest-chapters";

/** Records chapter views for anonymous readers in localStorage so the reads
 *  can be merged into their account at signup/login (see /api/auth/sync).
 *  Mirrors what ViewTracker does server-side for signed-in users. */
export default function GuestChapterTracker({ id }: { id: string }) {
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      const set = new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
      if (set.has(id)) return;
      set.add(id);
      localStorage.setItem(LS_KEY, JSON.stringify([...set].slice(-500)));
    } catch {}
  }, [id]);
  return null;
}
