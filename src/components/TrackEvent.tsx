"use client";

import { useEffect } from "react";

/** Fires a funnel event to /api/track once on mount. Render inside
 *  server components to instrument paywalls, CTAs and completions. */
export default function TrackEvent({
  type,
  id,
}: {
  type: string;
  id: string;
}) {
  useEffect(() => {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id }),
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, id]);
  return null;
}
