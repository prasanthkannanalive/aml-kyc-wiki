// Shared SQL-track progression math — used by the quest map and the IDE.

export const SQL_RANKS = [
  { xp: 0, title: "Probationary Analyst" },
  { xp: 500, title: "Associate Analyst" },
  { xp: 1200, title: "Transaction Monitoring Analyst" },
  { xp: 2000, title: "Senior Investigator" },
  { xp: 3000, title: "Head of Financial Crime" },
];

/** XP earned from recorded sqlpass progress keys. */
export function sqlXpFromProgress(progress: Record<string, string>): number {
  let xp = 0;
  for (const k of Object.keys(progress)) {
    if (k.startsWith("sqlpass:sql-lesson/")) xp += 100;
    else if (k.startsWith("sqlpass:sql-challenge/")) xp += 150;
    else if (k.startsWith("sqlpass:sql-tool/")) xp += 50;
    else if (k === "sqlpass:sql-track/final") xp += 300;
  }
  return xp;
}

export function sqlRank(xp: number) {
  const idx = SQL_RANKS.reduce((acc, r, i) => (xp >= r.xp ? i : acc), 0);
  const rank = SQL_RANKS[idx];
  const next = SQL_RANKS[idx + 1];
  return {
    idx,
    title: rank.title,
    level: idx + 1,
    label: `Lv ${idx + 1} · ${rank.title}`,
    nextTitle: next?.title ?? null,
    xpToNext: next ? next.xp - xp : 0,
  };
}
