// Weekly Triage Sprint — 10 alert/typology/regulatory calls per ISO week,
// deterministic per week so everyone gets the same sprint. Shares the
// challenge-board infra under a `sprint-YYYY-Www` key.

import {
  DISPO_BANK,
  RUSH_BANK,
  TIME_BANK,
  dayOfYear,
  mulberry32,
} from "./arcade";

export interface SprintQuestion {
  q: string;
  options: string[];
  answer: string;
  why?: string;
}

export const SPRINT_QUESTIONS = 10;
export const SPRINT_MINUTES = 10;

/** ISO-8601 week key, e.g. "sprint-2026-W49". */
export function sprintWeekKey(d = new Date()): string {
  const t = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  );
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day); // Thursday of this week
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(
    ((t.getTime() - yearStart.getTime()) / 864e5 + 1) / 7
  );
  return `sprint-${t.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

function pool(): SprintQuestion[] {
  // unify the three banks into one question shape
  return [
    ...DISPO_BANK.map((d) => ({
      q: `Alert triage — ${d.scenario}`,
      options: d.options,
      answer: d.answer,
      why: d.why,
    })),
    ...RUSH_BANK.map((r) => ({
      q: `Spot the typology — ${r.clue}`,
      options: r.options,
      answer: r.answer,
    })),
    ...TIME_BANK.map((t) => ({
      q: `Regulatory date — ${t.event}`,
      options: t.options.map(String),
      answer: String(t.year),
    })),
  ];
}

/** The 10 questions for this week — seeded shuffle of the 30-item pool. */
export function sprintQuestions(weekKey = sprintWeekKey()): SprintQuestion[] {
  const seed =
    weekKey.split("").reduce((a, c) => a + c.charCodeAt(0), 0) * 2654435761;
  const rnd = mulberry32(seed >>> 0);
  const items = pool();
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, SPRINT_QUESTIONS);
}

// keep dayOfYear referenced for tree-shaken parity with arcade helpers
void dayOfYear;
