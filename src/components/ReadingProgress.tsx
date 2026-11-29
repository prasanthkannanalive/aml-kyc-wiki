"use client";

import { useEffect, useState } from "react";

export default function ReadingProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const article = document.querySelector("article");
      const el = article ?? document.documentElement;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p =
        total > 0
          ? Math.min(100, Math.max(0, (-rect.top / total) * 100))
          : 0;
      setPct(p);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className="fixed left-0 top-0 z-[70] h-0.5 bg-emerald-400 transition-[width] duration-150"
      style={{ width: `${pct}%` }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    />
  );
}
