import { courses } from "./content";
import { listChapters } from "./chapters";
import { getProgress } from "./db";

/** Percentage of all curriculum chapters the user has opened (0–100). */
export async function getCoveragePct(userId: string): Promise<number> {
  const progress = await getProgress(userId);
  const readKeys = Object.keys(progress);
  let total = 0;
  let read = 0;
  for (const c of courses) {
    const nums = new Set(listChapters(c.slug).map((ch) => ch.num));
    total += nums.size;
    read += readKeys.filter((k) => {
      const [type, rest] = k.split(":");
      if (type !== "chapter") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
  }
  return total ? Math.round((read / total) * 100) : 0;
}

/** Chapters-read stats for one course from a user's progress map. */
export function courseReadStats(
  progress: Record<string, string>,
  slug: string
): { read: number; total: number; pct: number } {
  const nums = new Set(listChapters(slug).map((ch) => ch.num));
  const read = Object.keys(progress).filter((k) => {
    const [type, rest] = k.split(":");
    if (type !== "chapter") return false;
    const [s, n] = rest.split("/");
    return s === slug && nums.has(n);
  }).length;
  const total = nums.size || 1;
  return { read, total: nums.size, pct: Math.round((read / total) * 100) };
}
