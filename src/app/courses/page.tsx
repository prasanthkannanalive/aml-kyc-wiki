import type { Metadata } from "next";
import { courses, totalChapters } from "@/lib/content";
import CoursesBrowser from "@/components/CoursesBrowser";
import Explainers from "@/components/Explainers";
import { getCourseReads, getProgress, getSiteFlags } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { courseReadStats } from "@/lib/coverage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AML/KYC Courses — Free Financial Crime Training",
  description:
    "Certification study guides for AML, KYC and financial-crime operations: fraud prevention, sanctions screening, counter-terrorist financing and financial intelligence.",
};

export default async function CoursesPage() {
  const flags = await getSiteFlags();
  const user = await getSessionUser();
  const prog = user ? await getProgress(user.id) : {};
  const pctFor = (slug: string) => (user ? courseReadStats(prog, slug).pct : undefined);
  const visible = courses.filter((c) => !flags.hiddenCourses.includes(c.slug));
  const total = visible.reduce((s, c) => s + totalChapters(c), 0);
  const readCounts = Object.fromEntries(
    await Promise.all(visible.map(async (c) => [c.slug, await getCourseReads(c.slug)]))
  );
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Certification Courses</h1>
      <p className="mt-3 max-w-2xl text-muted">
        {visible.length} courses · {total} chapters — the complete curriculum
        for financial-crime operations, organised as a browsable knowledge
        base.
      </p>
      <CoursesBrowser
        items={visible.map((c) => ({ course: c, liveReads: readCounts[c.slug], progressPct: pctFor(c.slug) }))}
      />
      <Explainers />
    </div>
  );
}
