import Link from "next/link";
import { totalChapters, type Course } from "@/lib/content";

export default function CourseCard({
  course,
  liveReads,
  progressPct,
  hasPractice = false,
}: {
  course: Course;
  liveReads?: number;
  progressPct?: number;
  hasPractice?: boolean;
}) {
  const chapters = totalChapters(course);
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col rounded-2xl border border-line bg-surface/60 p-6 transition-all hover:border-emerald-400/40 hover:bg-surface"
    >
      <div className="flex items-center justify-between">
        <span className="rounded-md bg-emerald-400/10 px-2 py-0.5 text-xs font-medium text-emerald-300">
          {course.code}
        </span>
        <span className="flex items-center gap-2">
          {hasPractice && (
            <span className="rounded-md border border-sky-400/40 bg-sky-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-300">
              Practical
            </span>
          )}
          <span className="rounded-md border border-line px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted">
            Free to read
          </span>
          <span className="text-xs text-muted">{course.level}</span>
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-snug text-ink group-hover:text-emerald-300">
        {course.title}
      </h3>
      <p className="mt-1 text-sm text-emerald-400/80">{course.tagline}</p>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">
        {course.description}
      </p>
      {progressPct !== undefined && progressPct > 0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-[10px] text-muted">
            <span>Your progress</span>
            <span className="font-mono font-semibold text-emerald-300">{progressPct}%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}
      <div className="mt-auto flex items-center gap-4 pt-5 text-xs text-muted">
        <span>{course.modules.length} modules</span>
        <span>{chapters} chapters</span>
        <span>{course.pages} pages</span>
        <span className="ml-auto text-emerald-400/70 group-hover:text-emerald-300">
          {liveReads !== undefined
            ? liveReads > 0
              ? `${liveReads.toLocaleString()} reads →`
              : "Start reading →"
            : `${course.reads.toLocaleString()} reads →`}
        </span>
      </div>
    </Link>
  );
}
