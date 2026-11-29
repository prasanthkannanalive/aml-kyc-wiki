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
