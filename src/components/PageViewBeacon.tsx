"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function Beacon() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const last = useRef("");

  useEffect(() => {
    const qs = searchParams?.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    if (!url || last.current === url) return;
    last.current = url;
    const utm = {
      source: searchParams?.get("utm_source") ?? undefined,
      medium: searchParams?.get("utm_medium") ?? undefined,
      campaign: searchParams?.get("utm_campaign") ?? undefined,
    };
    fetch("/api/pv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: url.slice(0, 200),
        ref: document.referrer || undefined,
        utm,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, searchParams]);

  return null;
}

export default function PageViewBeacon() {
  return (
    <Suspense fallback={null}>
      <Beacon />
    </Suspense>
  );
}
