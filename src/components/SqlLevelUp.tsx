"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

/** Fires a celebration the first time the learner reaches a new rank. */
export default function SqlLevelUp({ level }: { level: number }) {
  useEffect(() => {
    const key = "sqlpass:rank";
    const prev = Number(localStorage.getItem(key) ?? "0");
    if (level > prev) {
      localStorage.setItem(key, String(level));
      confetti({ particleCount: 160, spread: 100, origin: { y: 0.5 } });
      setTimeout(
        () =>
          confetti({ particleCount: 90, angle: 60, spread: 70, origin: { x: 0 } }),
        250
      );
      setTimeout(
        () =>
          confetti({
            particleCount: 90,
            angle: 120,
            spread: 70,
            origin: { x: 1 },
          }),
        400
      );
    }
  }, [level]);
  return null;
}
