"use client";

import { useState } from "react";
import Link from "next/link";

export default function AnnouncementClient({
  text,
  href,
}: {
  text: string;
  href?: string;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div className="border-b border-emerald-400/30 bg-emerald-400/10">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-2 text-center text-xs sm:px-6">
        <span className="text-emerald-200">
          {href ? (
            <Link href={href} className="font-medium hover:underline">
              {text}
            </Link>
          ) : (
            text
          )}
        </span>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="rounded px-1 text-emerald-300/70 transition-colors hover:text-emerald-200"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
