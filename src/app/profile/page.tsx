import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import ProfileExtras from "@/components/ProfileExtras";
import NameEditor from "@/components/NameEditor";
import CancelSubscription from "@/components/CancelSubscription";
import ChangePassword from "@/components/ChangePassword";
import PushOptIn from "@/components/PushOptIn";
import PasskeyManager from "@/components/PasskeyManager";
import Avatar from "@/components/Avatar";
import Achievements from "@/components/Achievements";
import SyncOnVisit from "@/components/SyncOnVisit";
import { getProgress, getQuizStats, getSiteFlags, getSyncMeta, getPayments, referralCodeFor } from "@/lib/db";
import ReferralCard from "@/components/ReferralCard";
import MessagesInbox from "@/components/MessagesInbox";
import { sqlRank, sqlXpFromProgress, SQL_MAX_XP } from "@/lib/sql-meta";
import { syncMetaToStats } from "@/lib/sync-stats";
import { courses } from "@/lib/content";
import { listChapters } from "@/lib/chapters";

export const metadata: Metadata = { title: "Profile", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const progress = await getProgress(user.id);
  const quizStats = await getQuizStats(user.id);
  const syncMeta = await getSyncMeta(user.id);
  const payments = await getPayments(user.id);
  const siteFlags = await getSiteFlags();
  const serverStats = syncMetaToStats(syncMeta);
  const readKeys = Object.keys(progress);

  const fmtDate = (iso?: string) =>
    iso
      ? new Date(iso).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "—";
  const fmtDateTime = (iso?: string) =>
    iso
      ? new Date(iso).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
        })
      : "—";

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
    // most recent activity timestamp across this course's keys
    const stamps = readKeys
      .filter((k) => {
        const [type, rest] = k.split(":");
        if (type !== "chapter" && type !== "done") return false;
        const [s] = rest.split("/");
        return s === c.slug;
      })
      .map((k) => progress[k])
      .sort()
      .reverse();
    return { course: c, read, done, total, lastActive: stamps[0] };
  });

  const totalCh = perCourse.reduce((s, p) => s + p.total, 0);
  const totalRead = perCourse.reduce((s, p) => s + p.read, 0);
  const pct = totalCh ? Math.round((totalRead / totalCh) * 100) : 0;

  /* SQL for AML/KYC track — rank, XP and streak from sqlpass progress */
  const sqlXp = sqlXpFromProgress(progress);
  const sqlR = sqlRank(sqlXp);
  const sqlQuests = Object.keys(progress).filter((k) =>
    k.startsWith("sqlpass:")
  ).length;
  const sqlDays = new Set(
    Object.entries(progress)
      .filter(([k]) => k.startsWith("sqlpass:"))
      .map(([, ts]) => {
        const t = new Date(ts).getTime();
        return Number.isNaN(t) ? null : new Date(t).toISOString().slice(0, 10);
      })
      .filter(Boolean)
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
  const sqlNextPct = sqlR.nextXp
    ? Math.min(
        100,
        Math.round(((sqlXp - sqlR.rankXp) / (sqlR.nextXp - sqlR.rankXp)) * 100)
      )
    : 100;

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
      return { slug, num, course, title: ch?.title ?? num, at: progress[k] };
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
            {" · "}
            <Link href="/portfolio" className="font-medium text-emerald-400 hover:underline">
              Proof-of-work portfolio →
            </Link>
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

      {/* referral invite — both sides earn the promo discount */}
      <ReferralCard
        code={referralCodeFor(user)}
        count={user.referralCount ?? 0}
        pct={siteFlags.referralPromo?.active ? siteFlags.referralPromo.discountPct : null}
        referred={Boolean(user.referredBy)}
        endsAt={siteFlags.referralPromo?.endsAt}
      />

      {/* admin → learner messages */}
      <MessagesInbox />

      {/* SQL for AML/KYC track — rank, XP and streak */}
      <div className="mt-6 rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-400/10 to-transparent p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Technical track
            </p>
            <h2 className="mt-0.5 text-base font-bold text-ink">
              {sqlR.label}
            </h2>
          </div>
          <Link
            href="/sql"
            className="text-xs font-semibold text-emerald-400 hover:underline"
          >
            Open quest map →
          </Link>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all"
            style={{ width: `${Math.round((sqlXp / SQL_MAX_XP) * 100)}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          <span>
            {sqlXp}/{SQL_MAX_XP} XP
            {sqlR.nextTitle ? ` · ${sqlR.xpToNext} XP to ${sqlR.nextTitle}` : " · max rank"}
          </span>
          <span className="font-mono">
            {sqlQuests} quest{sqlQuests === 1 ? "" : "s"}
            {sqlStreak > 0 ? ` · 🔥 ${sqlStreak}-day streak` : ""}
          </span>
        </div>
        {sqlNextPct < 100 && sqlR.nextTitle && (
          <p className="mt-1 text-[10px] text-faint">
            {sqlNextPct}% through {sqlR.title} → {sqlR.nextTitle}
          </p>
        )}
      </div>

      {/* live milestone tracker — coverage bar with the 10% discount flag */}
      {pct > 0 && pct < 100 && (() => {
        const nextMilestone = Math.min(100, Math.floor(pct / 10) * 10 + 10);
        const unlocked = pct >= 10;
        return (
          <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">Milestone tracker</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  unlocked
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "bg-surface text-muted border border-line"
                }`}
              >
                {unlocked
                ? "🎁 50% off Pro active"
                : `Next flag at ${nextMilestone}%`}
              </span>
            </div>
            <div className="relative mt-4 h-2.5 rounded-full bg-surface">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all"
                style={{ width: `${pct}%` }}
              />
              {/* milestone ticks every 10% */}
              {Array.from({ length: 9 }, (_, i) => (i + 1) * 10).map((m) => (
                <div
                  key={m}
                  className={`absolute top-1/2 h-3.5 w-px -translate-y-1/2 ${
                    m === 10 ? "bg-amber-300" : "bg-line"
                  }`}
                  style={{ left: `${m}%` }}
                  title={`${m}%`}
                />
              ))}
              {/* current position marker */}
              <div
                className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-zinc-950 bg-emerald-300 shadow"
                style={{ left: `${Math.min(100, Math.max(0, pct))}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-faint">
              <span>0%</span>
              <span className="font-semibold text-amber-300">⚑ 10% — 50% off Pro</span>
              <span>100%</span>
            </div>
            <p className="mt-3 text-xs text-muted">
              {unlocked
                ? `Your 50% discount is locked in — ₹499.50/mo or ₹3,999.50/yr at checkout. ${pct}% of the curriculum covered; keep going to ${nextMilestone}%.`
                : `Read ~${Math.max(0, Math.ceil(totalCh * (nextMilestone - pct) / 100))} more chapters to plant the 50%-off flag — then Pro costs ₹499.50/mo.`}
            </p>
          </div>
        );
      })()}

      {/* milestone upsell — surfaces at every 10% coverage mark */}
      {pct > 0 && pct < 100 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-gradient-to-r from-emerald-400/10 to-transparent px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-ink">
              You&apos;ve covered {pct}% of the curriculum
              {Math.floor(pct / 10) * 10 < pct
                ? ` — next milestone at ${Math.ceil(pct / 10) * 10}%`
                : ""}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {pct >= 10
                ? "Milestone unlocked — you get 50% off Pro: ₹499.50/mo or ₹3,999.50/yr, applied automatically at checkout."
                : "Pro unlocks the full library without limits — ₹999/mo or ₹7,999/yr, and 50% off kicks in automatically once you cover 10%."}
            </p>
          </div>
          <Link
            href="/pricing"
            className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            View Pro plans →
          </Link>
        </div>
      )}

      {/* account, subscription & access history */}
      <section className="mt-10 rounded-2xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Account &amp; subscription</h2>
          <div className="flex items-center gap-3">
            <Link
              href="/pricing"
              className="rounded-lg border border-emerald-400/40 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/10"
            >
              {user.plan === "pro" ? "Manage plan" : "Upgrade to Pro"}
            </Link>
            {payments.some((p) => p.kind === "subscription" && p.status === "paid") && (
              <CancelSubscription />
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface-2/50 p-3">
            <div className="text-[10px] uppercase tracking-wide text-faint">Plan</div>
            <div className={`mt-1 text-sm font-bold ${user.plan ? "text-emerald-300" : "text-ink"}`}>
              {user.plan === "team"
                ? `Team${user.teamSeats ? ` · ${user.teamSeats} seats` : ""} ✓`
                : user.plan === "pro"
                  ? "Pro ✓"
                  // eslint-disable-next-line react-hooks/purity -- server component, per-request render
                  : user.mockUntil && Date.parse(user.mockUntil) > Date.now()
                    ? `Mock Pass · till ${fmtDate(user.mockUntil)}`
                    : "Free"}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-surface-2/50 p-3">
            <div className="text-[10px] uppercase tracking-wide text-faint">Member since</div>
            <div className="mt-1 text-sm font-semibold text-ink">{fmtDate(user.createdAt)}</div>
          </div>
          <div className="rounded-xl border border-line bg-surface-2/50 p-3">
            <div className="text-[10px] uppercase tracking-wide text-faint">Last sign-in</div>
            <div className="mt-1 text-sm font-semibold text-ink">{fmtDateTime(user.lastLoginAt)}</div>
          </div>
          <div className="rounded-xl border border-line bg-surface-2/50 p-3">
            <div className="text-[10px] uppercase tracking-wide text-faint">Total sign-ins</div>
            <div className="mt-1 text-sm font-semibold text-ink">{user.loginCount ?? 1}</div>
          </div>
        </div>

        <ChangePassword requireCurrent={!!user.passwordSet || !user.email.endsWith("@sso.local")} />
        <PushOptIn />
        <PasskeyManager />

        {(user.loginHistory?.length ?? 0) > 0 && (
          <div className="mt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Recent access
            </h3>
            <ul className="mt-2 space-y-1">
              {user.loginHistory!.slice(0, 5).map((t, i) => (
                <li key={t + i} className="flex items-center gap-2 text-xs text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Signed in · {fmtDateTime(t)}
                  {i === 0 && (
                    <span className="rounded bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                      latest
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
            Payment history
          </h3>
          {payments.length === 0 ? (
            <p className="mt-2 text-xs text-faint">
              No payments yet —{" "}
              <Link href="/pricing" className="text-emerald-400 hover:underline">
                subscribe to Pro
              </Link>{" "}
              and your invoices will appear here.
            </p>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-[10px] uppercase tracking-wide text-faint">
                    <th className="py-2 pr-3 font-medium">Date</th>
                    <th className="py-2 pr-3 font-medium">Plan</th>
                    <th className="py-2 pr-3 font-medium">Amount</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 font-medium">Order</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.orderId} className="border-b border-line/50">
                      <td className="py-2 pr-3 text-muted">{fmtDateTime(p.paidAt ?? p.ts)}</td>
                      <td className="py-2 pr-3 capitalize text-ink">{p.plan}</td>
                      <td className="py-2 pr-3 font-mono text-ink">
                        {p.amountInr ? `₹${p.amountInr.toLocaleString("en-IN")}` : "—"}
                      </td>
                      <td className="py-2 pr-3">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            p.status === "paid"
                              ? "bg-emerald-400/10 text-emerald-300"
                              : p.status === "failed"
                                ? "bg-red-400/10 text-red-300"
                                : "bg-amber-400/10 text-amber-300"
                          }`}
                        >
                          {p.status === "paid" ? "Paid" : p.status === "failed" ? "Failed" : "Pending"}
                        </span>
                      </td>
                      <td className="py-2 font-mono text-[10px] text-faint">
                        {p.orderId.slice(-8)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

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
          <Link
            href="/analytics"
            className="mt-3 ml-4 inline-block text-xs font-medium text-emerald-400 hover:underline"
          >
            Full skill report →
          </Link>
        </>
      )}

      {isAdminEmail(user.email) && (
        <p className="mt-8 text-center">
          <Link
            href="/admin-akw"
            className="text-xs font-medium text-amber-300 hover:underline"
          >
            ⚙ Admin dashboard →
          </Link>
        </p>
      )}

      <h2 className="mt-10 text-lg font-semibold">Progress by course</h2>
      <div className="mt-4 space-y-3">
        {perCourse.map(({ course, read, done, total, lastActive }) => {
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
                  {lastActive && (
                    <span className="ml-2 text-faint">· active {fmtDate(lastActive)}</span>
                  )}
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
                  <span className="flex-1 text-body">{r.title}</span>
                  <span className="shrink-0 text-[10px] text-faint">{fmtDateTime(r.at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
