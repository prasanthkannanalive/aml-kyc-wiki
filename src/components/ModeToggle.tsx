"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type LearnMode = "practice" | "theory" | "game";

const COOKIE = "akw-mode";

/** mode → dedicated subdomain (game. redirects to the game platform) */
const MODE_SUBDOMAIN: Record<LearnMode, string> = {
  practice: "practical",
  theory: "theory",
  game: "game",
};

/** resolve stored mode — absent cookie defaults to practice */
function modeFromCookie(): LearnMode {
  if (typeof document === "undefined") return "practice";
  const v = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.split("=")[1];
  // "read" is the legacy value for theory
  if (v === "theory" || v === "read") return "theory";
  return v === "game" ? "game" : "practice";
}

/*
 * Site-wide Practice / Theory switch. Practice is the default for new
 * visitors; Theory unlocks courses & chapters. Persisted in a cookie so
 * server components can adapt, plus localStorage. router.refresh()
 * re-renders server components — works from any page, anytime.
 */
export default function ModeToggle({
  initial,
  inline = false,
}: {
  initial?: LearnMode;
  /** render inside overlays (mobile menu) where the md:hidden wrapper must show */
  inline?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<LearnMode>(() => initial ?? modeFromCookie());

  function pick(next: LearnMode) {
    if (next === mode) return;
    setMode(next);
    try {
      localStorage.setItem("learn-mode", next);
    } catch {}
    // eslint-disable-next-line react-hooks/immutability -- event-handler side effect, not render
    document.cookie = `${COOKIE}=${next};path=/;max-age=31536000;samesite=lax`;
    // on the live domains, each mode has its own subdomain — navigate there
    // (game.amlkyc.wiki redirects to the game platform). Dev/preview hosts
    // just refresh in place.
    const host = window.location.hostname;
    if (host.endsWith("amlkyc.wiki") && host !== `${MODE_SUBDOMAIN[next]}.amlkyc.wiki`) {
      window.location.href = `https://${MODE_SUBDOMAIN[next]}.amlkyc.wiki/`;
      return;
    }
    router.refresh();
  }

  return (
    <div
      className={`${inline ? "flex" : "hidden md:flex"} items-center rounded-full border border-line bg-surface/60 p-0.5`}
      role="tablist"
      aria-label="Learning mode"
    >
      {(
        [
          { id: "practice", label: "Practice", hint: "Labs, drills & mocks" },
          { id: "theory", label: "Theory", hint: "Courses & chapters" },
          { id: "game", label: "Game", hint: "Arcade, challenges & investigations" },
        ] as const
      ).map((m) => (
        <button
          key={m.id}
          type="button"
          role="tab"
          aria-selected={mode === m.id}
          title={m.hint}
          onClick={() => pick(m.id)}
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            mode === m.id
              ? "bg-emerald-400 text-zinc-950"
              : "text-muted hover:text-ink"
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
