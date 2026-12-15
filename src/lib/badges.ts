// Achievement badge definitions — evaluated client-side from progress signals.

import type { SyncStats } from "@/lib/sync-stats";

export interface BadgeDef {
  id: string;
  title: string;
  desc: string;
  /** which tier color */
  tier: "bronze" | "silver" | "gold";
}

export const badges: BadgeDef[] = [
  { id: "first-steps", title: "First Steps", desc: "Read your first chapter", tier: "bronze" },
  { id: "bookworm", title: "Bookworm", desc: "Read 10 chapters", tier: "bronze" },
  { id: "scholar", title: "Scholar", desc: "Read 25 chapters", tier: "silver" },
  { id: "course-finisher", title: "Course Finisher", desc: "Complete every chapter in a course", tier: "silver" },
  { id: "kyc-master", title: "KYC Specialist", desc: "Complete 50%+ of the KYC/CDD/TM certification course", tier: "gold" },
  { id: "exam-pass", title: "Certified Ready", desc: "Pass the final exam (70%+)", tier: "gold" },
  { id: "simulator", title: "Shift Survivor", desc: "Score 70%+ in a job simulation", tier: "silver" },
  { id: "arcade-daily", title: "Daily Player", desc: "Play all 5 arcade games in one day", tier: "bronze" },
  { id: "arcade-streak", title: "On a Roll", desc: "3-day arcade streak", tier: "silver" },
  { id: "polymath", title: "Polymath", desc: "Make progress in 3+ different courses", tier: "bronze" },
];

export const TIER_STYLE: Record<BadgeDef["tier"], string> = {
  bronze: "border-amber-700/50 bg-amber-700/10 text-amber-300",
  silver: "border-slate-400/40 bg-slate-400/10 text-slate-300",
  gold: "border-yellow-400/50 bg-yellow-400/10 text-yellow-300",
};

export interface CourseProg { slug: string; read: number; done: number; total: number }

/** Which badge ids a user has earned — pure, safe on server and client. */
export function earnedBadgeIds(perCourse: CourseProg[], local: SyncStats): Set<string> {
  const s = new Set<string>();
  const totalRead = perCourse.reduce((a, c) => a + c.read, 0);
  const coursesWithProgress = perCourse.filter((c) => c.read > 0).length;
  const kyc = perCourse.find((c) => c.slug === "kyc-cdd-tm-analyst");
  const kycPct = kyc?.total ? kyc.done / kyc.total : 0;
  const anyCourseDone = perCourse.some((c) => c.total > 0 && c.done >= c.total);

  if (totalRead >= 1) s.add("first-steps");
  if (totalRead >= 10) s.add("bookworm");
  if (totalRead >= 25) s.add("scholar");
  if (anyCourseDone) s.add("course-finisher");
  if (kycPct >= 0.5) s.add("kyc-master");
  if (local.exam) s.add("exam-pass");
  if (local.simBest >= 70) s.add("simulator");
  if (local.arcadeToday >= 5) s.add("arcade-daily");
  if (local.arcadeStreak >= 3) s.add("arcade-streak");
  if (coursesWithProgress >= 3) s.add("polymath");
  return s;
}
