import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import ProfileExtras from "@/components/ProfileExtras";
import NameEditor from "@/components/NameEditor";
import Avatar from "@/components/Avatar";
import Achievements from "@/components/Achievements";
import SyncOnVisit from "@/components/SyncOnVisit";
import { getProgress, getQuizStats, getSyncMeta } from "@/lib/db";
import { syncMetaToStats } from "@/lib/sync-stats";
import { courses } from "@/lib/content";
import { listChapters } from "@/lib/chapters";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const progress = await getProgress(user.id);
  const quizStats = await getQuizStats(user.id);
  const syncMeta = await getSyncMeta(user.id);
  const serverStats = syncMetaToStats(syncMeta);
  const readKeys = Object.keys(progress);

  // per-course progress
  const perCourse = courses.map((c) => {
    const nums = new Set(listChapters(c.slug).map((ch) => ch.num));
    const read = readKeys.filter((k) => {
      const [type, rest] = k.split(":");
      if (type !== "chapter") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
    const total = nums.size;
    const done = readKeys.filter((k) => {
      const [type, rest] = k.split(":");
      if (type !== "done") return false;
      const [s, n] = rest.split("/");
      return s === c.slug && nums.has(n);
    }).length;
    return { course: c, read, done, total };
  });

  const totalCh = perCourse.reduce((s, p) => s + p.total, 0);
  const totalRead = perCourse.reduce((s, p) => s + p.read, 0);
  const pct = totalCh ? Math.round((totalRead / totalCh) * 100) : 0;

  // weak areas: aggregate per-question stats by section (fallback: course)
  const areaMap = new Map<string, { c: number; w: number; course?: string }>();
  for (const s of Object.values(quizStats)) {
    const label = s.s ?? s.course ?? "General";
    const cur = areaMap.get(label) ?? { c: 0, w: 0, course: s.course };
    cur.c += s.c;
    cur.w += s.w;
    areaMap.set(label, cur);
  }
  const weakAreas = [...areaMap.entries()]
    .map(([name, v]) => ({
      name,
      ...v,
      acc: v.c + v.w ? v.c / (v.c + v.w) : 1,
      n: v.c + v.w,
    }))
    .filter((a) => a.n >= 2)
    .sort((a, b) => a.acc - b.acc || b.n - a.n)
    .slice(0, 5);

  const recent = readKeys
    .filter((k) => k.startsWith("chapter:"))
    .sort((a, b) => progress[b].localeCompare(progress[a]))
    .slice(0, 8)
    .map((k) => {
      const [, rest] = k.split(":");
      const [slug, num] = rest.split("/");
      const course = courses.find((c) => c.slug === slug);
      const ch = course ? listChapters(slug).find((c) => c.num === num) : null;
      return { slug, num, course, title: ch?.title ?? num };
    });

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <SyncOnVisit />
      <div className="flex items-center gap-4">
        <Avatar name={user.name} size={56} />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {user.name}
            <NameEditor name={user.name} />
            {user.plan === "pro" && (
              <span className="ml-3 inline-block rounded-full border border-emerald-400/50 bg-emerald-400/10 px-2.5 py-0.5 align-middle text-xs font-bold text-emerald-300">
                PRO
              </span>
            )}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {user.email.endsWith("@sso.local") ? "Signed in via Logto" : user.email}
          </p>
          {user.email.endsWith("@sso.local") && (
            <p className="mt-1 text-xs text-faint">
              Use the Edit button next to your name to set a nickname — it shows on
              leaderboards and team pages instead of &quot;Explorer&quot;.
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-line bg-surface p-5 text-center">
          <div className="text-2xl font-bold text-emerald-400">{totalRead}</div>
          <div className="mt-1 text-xs text-muted">Chapters read</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 text-center">
          <div className="text-2xl font-bold text-emerald-400">{pct}%</div>
          <div className="mt-1 text-xs text-muted">Course coverage</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 text-center">
          <div className="text-2xl font-bold text-emerald-400">
            {courses.length}
          </div>
          <div className="mt-1 text-xs text-muted">Courses</div>
        </div>
      </div>

      <ProfileExtras
        chaptersRead={totalRead}
        chaptersDone={perCourse.reduce((s, p) => s + p.done, 0)}
        serverStats={serverStats}
      />

      <div className="mt-8">
        <Achievements
          perCourse={perCourse.map((p) => ({ slug: p.course.slug, read: p.read, done: p.done, total: p.total }))}
          serverStats={serverStats}
        />
      </div>

      {weakAreas.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-semibold">Weak areas to revisit</h2>
          <p className="mt-1 text-xs text-muted">
            Built from every quiz, mock and review session you&apos;ve taken.
            Daily review now weights these topics automatically.
          </p>
          <div className="mt-4 space-y-2">
            {weakAreas.map((a) => (
              <div
                key={a.name}
                className="rounded-xl border border-line bg-surface/60 px-4 py-3"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{a.name}</span>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      a.acc < 0.6 ? "text-red-400" : "text-amber-400"
                    }`}
                  >
                    {Math.round(a.acc * 100)}% · {a.n} attempts
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className={`h-full rounded-full ${
                      a.acc < 0.6 ? "bg-red-400" : "bg-amber-400"
                    }`}
                    style={{ width: `${Math.round(a.acc * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <Link
            href="/review"
            className="mt-3 inline-block text-xs font-medium text-emerald-400 hover:underline"
          >
            Start an adaptive review session →
          </Link>
        </>
      )}

      {isAdminEmail(user.email) && (
        <p className="mt-8 text-center">
          <Link
            href="/admin"
            className="text-xs font-medium text-amber-300 hover:underline"
          >
            ⚙ Admin dashboard →
          </Link>
        </p>
      )}

      <h2 className="mt-10 text-lg font-semibold">Progress by course</h2>
      <div className="mt-4 space-y-3">
        {perCourse.map(({ course, read, done, total }) => {
          const p = total ? Math.round((read / total) * 100) : 0;
          return (
            <div
              key={course.slug}
              className="rounded-xl border border-line bg-surface/60 p-4"
            >
              <div className="flex items-center justify-between text-sm">
                <Link
                  href={`/courses/${course.slug}`}
                  className="font-medium text-ink hover:text-emerald-300"
                >
                  {course.title}
                </Link>
                <span className="font-mono text-xs text-muted">
                  {read}/{total} read · {done}/{total} done
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all"
                  style={{ width: `${p}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {recent.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-semibold">Recently read</h2>
          <ul className="mt-4 space-y-2">
            {recent.map((r) => (
              <li key={`${r.slug}/${r.num}`}>
                <Link
                  href={`/courses/${r.slug}/chapters/${r.num}`}
                  className="flex items-center gap-3 rounded-lg border border-line bg-surface/60 px-4 py-3 text-sm transition-colors hover:border-emerald-400/40"
                >
                  <span className="font-mono text-xs text-emerald-400">{r.num}</span>
                  <span className="text-body">{r.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
