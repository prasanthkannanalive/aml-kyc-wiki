import { getProgress, getSyncMeta } from "@/lib/db";
import { syncMetaToStats } from "@/lib/sync-stats";
import { courses } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import { buildPortfolio, type PortfolioStats } from "@/lib/portfolio";
import { badges, earnedBadgeIds, type BadgeDef, type CourseProg } from "@/lib/badges";

export interface PassportCourse extends CourseProg {
  title: string;
  code: string;
  pct: number; // chapters done / total
  passed: boolean; // final assessment passed
}

export interface PassportData {
  stats: PortfolioStats;
  perCourse: PassportCourse[];
  earnedBadges: BadgeDef[];
  totalBadges: number;
  examPasses: { slug: string; title: string }[];
  skillsScore: number; // 0-100 composite
}

/** Skills passport — competency view aggregating courses, badges, exam passes. */
export async function buildPassport(userId: string): Promise<PassportData | null> {
  const [progress, stats, syncMeta] = await Promise.all([
    getProgress(userId),
    buildPortfolio(userId),
    getSyncMeta(userId),
  ]);
  if (!stats) return null;

  const readKeys = Object.keys(progress);
  const perCourse: PassportCourse[] = courses.map((c) => {
    const nums = new Set(listChapters(c.slug).map((ch) => ch.num));
    const read = readKeys.filter((k) => {
      const [t, rest] = k.split(":");
      if (t !== "chapter") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
    const done = readKeys.filter((k) => {
      const [t, rest] = k.split(":");
      if (t !== "done") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
    return {
      slug: c.slug,
      title: c.title,
      code: c.code,
      read,
      done,
      total: nums.size,
      pct: nums.size ? Math.round((done / nums.size) * 100) : 0,
      passed: progress[`passed:${c.slug}`] !== undefined,
    };
  });

  const sync = syncMetaToStats(syncMeta);
  const earnedIds = earnedBadgeIds(perCourse, sync);
  const earnedBadges = badges.filter((b) => earnedIds.has(b.id));

  const examPasses = perCourse
    .filter((c) => c.passed)
    .map((c) => ({ slug: c.slug, title: c.title }));

  // composite skills score: course completion 50%, exam passes 30%, badges 20%
  const completion = perCourse.length
    ? perCourse.reduce((a, c) => a + c.pct, 0) / perCourse.length
    : 0;
  const examScore = Math.min(examPasses.length / 3, 1) * 100;
  const badgeScore = (earnedBadges.length / badges.length) * 100;
  const skillsScore = Math.round(completion * 0.5 + examScore * 0.3 + badgeScore * 0.2);

  return { stats, perCourse, earnedBadges, totalBadges: badges.length, examPasses, skillsScore };
}
