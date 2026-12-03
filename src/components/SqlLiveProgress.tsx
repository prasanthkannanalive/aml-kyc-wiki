"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Keeps the quest map fresh — refetches server progress on an
 *  interval and whenever the learner returns to the tab, so IDE
 *  completions show up without a manual reload. */
export default function SqlLiveProgress() {
  const router = useRouter();
  useEffect(() => {
    const iv = setInterval(() => router.refresh(), 15000);
    const onFocus = () => router.refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(iv);
      window.removeEventListener("focus", onFocus);
    };
  }, [router]);
  return null;
}
