"use client";

import { useRouter } from "next/navigation";
import type { LearnMode } from "@/components/ModeToggle";

const COOKIE = "akw-mode";

const MODES: {
  id: LearnMode;
  tag: string;
  title: string;
  desc: string;
  covers: string;
  features: string[];
  href: string;
  cta: string;
  external?: boolean;
}[] = [
  {
    id: "theory",
    tag: "THEORY",
    title: "Learn the craft",
    desc: "Structured, certification-aligned curriculum — typologies, regulation, case law and frameworks, distilled for working analysts.",
    covers: "Courses · chapters · guides · certifications",
    features: [
      "11 courses · 266 chapters of curriculum",
      "CAMS, CGSS, IIBF & NISM certification paths",
      "Typology deep-dives — structuring to pig butchering",
      "Regulatory regimes: FATF, FinCEN, FIU-IND, Wolfsberg",
      "First module of every course free",
    ],
    href: "/courses",
    cta: "Browse courses",
  },
  {
    id: "practice",
    tag: "PRACTICE",
    title: "Work the desk",
    desc: "Hands-on workflows — alert triage, KYC refreshes, SAR drafting, TM consoles and scored job simulations with senior-analyst feedback.",
    covers: "Labs · mocks · drills · simulations",
    features: [
      "Live alert queues & transaction-monitoring consoles",
      "Real Cypher queries against a Neo4j case graph",
      "OpenSanctions screening on real watchlist data",
      "File actual FinCEN Form 111 SARs",
      "Scored job simulations with analyst feedback",
    ],
    href: "/labs",
    cta: "Open the labs",
  },
  {
    id: "game",
    tag: "GAME",
    title: "Play to learn",
    desc: "The investigation game platform — seeded case files, money tracing, HQ dashboard, strategy duels and competitive challenges.",
    covers: "Case files · arcade · sprints · leaderboards",
    features: [
      "19 seeded case files across 3 difficulty tiers",
      "3D money tracing through shell networks",
      "Investigation HQ dashboard & sanctions lab",
      "Strategy Layer — token-budget duels vs the adversary",
      "Daily challenges, streaks & leaderboards",
    ],
    href: "https://game.amlkyc.wiki",
    cta: "Launch the game",
    external: true,
  },
];

/** Homepage mode picker — three sectors, each with a switch-mode action. */
export default function ModeCards({ current }: { current: LearnMode }) {
  const router = useRouter();

  function activate(mode: LearnMode) {
    try {
      localStorage.setItem("learn-mode", mode);
    } catch {}
    // eslint-disable-next-line react-hooks/immutability -- event-handler side effect, not render
    document.cookie = `${COOKIE}=${mode};path=/;max-age=31536000;samesite=lax`;
    router.refresh();
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {MODES.map((m) => {
        const active = current === m.id;
        return (
          <div
            key={m.id}
            className={`flex flex-col rounded-2xl border p-6 backdrop-blur transition-all ${
              active
                ? "border-emerald-400/60 bg-emerald-400/[0.06]"
                : "border-line bg-surface/60 hover:border-emerald-400/40"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-emerald-400">
                {m.tag}
              </span>
              {active && (
                <span className="rounded-full bg-emerald-400 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-zinc-950">
                  Current
                </span>
              )}
            </div>
            <h3 className="mt-3 text-base font-bold tracking-tight">{m.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-muted">{m.desc}</p>
            <div className="mt-3 font-mono text-[10px] uppercase tracking-widest text-faint">
              {m.covers}
            </div>
            <ul className="mt-4 flex-1 space-y-1.5 border-t border-line/60 pt-4">
              {m.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-xs leading-5 text-body">
                  <span className="mt-0.5 font-mono text-[10px] text-emerald-400">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => activate(m.id)}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border border-emerald-400/50 text-emerald-300 hover:bg-emerald-400/10"
                    : "bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
                }`}
              >
                {active ? "Mode active" : `Switch to ${m.tag.toLowerCase()}`}
              </button>
              <a
                href={m.href}
                {...(m.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-body transition-colors hover:border-emerald-400/40"
              >
                {m.cta} →
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
