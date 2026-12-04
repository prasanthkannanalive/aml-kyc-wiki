import { getProgress, getQuizStats, getSyncMeta } from "@/lib/db";
import { syncMetaToStats } from "@/lib/sync-stats";
import { courses } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import { sqlRank, sqlXpFromProgress, SQL_MAX_XP } from "@/lib/sql-meta";

export interface PortfolioStats {
  chaptersRead: number;
  chaptersDone: number;
  totalChapters: number;
  coveragePct: number;
  sqlXp: number;
  sqlXpMax: number;
  sqlRankLabel: string;
  sqlQuests: number;
  sqlStreak: number;
  quizAttempts: number;
  quizAccuracy: number | null;
  simBest: number | null;
  arcadeStreak: number;
  memberSince?: string;
}

/** Aggregate a user's proof-of-work — the numbers a recruiter can check. */
export async function buildPortfolio(userId: string): Promise<PortfolioStats | null> {
  const [progress, quizStats, syncMeta] = await Promise.all([
    getProgress(userId),
    getQuizStats(userId),
    getSyncMeta(userId),
  ]);
  if (!Object.keys(progress).length && !Object.keys(quizStats).length) return null;

  const readKeys = Object.keys(progress);
  let totalCh = 0;
  let totalRead = 0;
  let totalDone = 0;
  for (const c of courses) {
    const nums = new Set(listChapters(c.slug).map((ch) => ch.num));
    totalCh += nums.size;
    totalRead += readKeys.filter((k) => {
      const [t, rest] = k.split(":");
      if (t !== "chapter") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
    totalDone += readKeys.filter((k) => {
      const [t, rest] = k.split(":");
      if (t !== "done") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
  }

  const sqlXp = sqlXpFromProgress(progress);
  const sqlR = sqlRank(sqlXp);
  const sqlQuests = readKeys.filter((k) => k.startsWith("sqlpass:")).length;
  const sqlDays = new Set(
    Object.entries(progress)
      .filter(([k]) => k.startsWith("sqlpass:"))
      .map(([, ts]) => {
        const t = new Date(ts).getTime();
        return Number.isNaN(t) ? null : new Date(t).toISOString().slice(0, 10);
      })
      .filter(Boolean) as string[]
  );
  let sqlStreak = 0;
  {
    const d = new Date();
    const today = d.toISOString().slice(0, 10);
    if (!sqlDays.has(today)) d.setDate(d.getDate() - 1);
    while (sqlDays.has(d.toISOString().slice(0, 10))) {
      sqlStreak++;
      d.setDate(d.getDate() - 1);
    }
  }

  let attempts = 0;
  let correct = 0;
  for (const s of Object.values(quizStats)) {
    attempts += s.c + s.w;
    correct += s.c;
  }
  const stats = syncMetaToStats(syncMeta);

  return {
    chaptersRead: totalRead,
    chaptersDone: totalDone,
    totalChapters: totalCh,
    coveragePct: totalCh ? Math.round((totalRead / totalCh) * 100) : 0,
    sqlXp,
    sqlXpMax: SQL_MAX_XP,
    sqlRankLabel: sqlR.label,
    sqlQuests,
    sqlStreak,
    quizAttempts: attempts,
    quizAccuracy: attempts ? Math.round((correct / attempts) * 100) : null,
    simBest: stats.simBest || null,
    arcadeStreak: stats.arcadeStreak ?? 0,
  };
}
