import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import {
  expireStalePayments,
  getAllPaymentRecords,
  getAllProgress,
  getAllStats,
  getChallengeBoard,
  getDiscountCodes,
  getFeedback,
  getProCodes,
  getPushSubscriptions,
  getRedemptions,
  getShareSubmissions,
  getSiteFlags,
  getSubscribers,
  getTeams,
  getTrafficStats,
  getUsers,
  isTestPayment,
} from "@/lib/db";
import FoundingPromoEditor from "@/components/FoundingPromoEditor";
import ReferralPromoEditor from "@/components/ReferralPromoEditor";
import PushBroadcaster from "@/components/PushBroadcaster";
import MessageComposer from "@/components/MessageComposer";
import { pushEnabled } from "@/lib/push";
import {
  AnnouncementEditor,
  CourseHideToggles,
  FeedbackButtons,
  FeaturedToggles,
  DiscountCodeGen,
  DiscountCodeTable,
  GenCodes,
  NavToggles,
  PinnedReadToggles,
  PlanControl,
  DeleteUser,
  ShareReviewButtons,
  TeamSeatControl,
} from "@/components/AdminControls";
import { courses, featuredReads } from "@/lib/content";
import { listChapters } from "@/lib/chapters";
import { SITE_NAV_PATHS } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const today = () => new Date().toISOString().slice(0, 10);

// Canonical nav list lives in src/lib/nav.ts — shared with the site header
// so new pages appear here automatically instead of drifting out of sync.
const NAV_PATHS = SITE_NAV_PATHS;

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!isAdminEmail(user.email)) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-ink">Admins only</h1>
        <p className="mt-2 text-sm text-muted">
          This dashboard is restricted to site administrators.
        </p>
      </div>
    );
  }

  await expireStalePayments();
  const [users, progress, stats, feedback, redemptions, payments, teams, flags, proCodes, discountCodes, traffic, pushSubs, shares, subscribers] =
    await Promise.all([
      getUsers(),
      getAllProgress(),
      getAllStats(),
      getFeedback(),
      getRedemptions(),
      getAllPaymentRecords(),
      getTeams(),
      getSiteFlags(),
      getProCodes(),
      getDiscountCodes(),
      getTrafficStats(30),
      getPushSubscriptions(),
      getShareSubmissions(),
      getSubscribers(),
    ]);
  const challengeBoard = await getChallengeBoard(today());

  const proUsers = users.filter((u) => u.plan);
  const realPayments = payments.filter((p) => !isTestPayment(p));
  const testPayments = payments.length - realPayments.length;
  const paidPayments = realPayments.filter((p) => p.status === "paid");
  const failedPayments = realPayments.filter((p) => p.status === "failed");
  const collectedInr = paidPayments.reduce((s, p) => s + p.amountInr, 0);
  const subscriptionPayments = paidPayments.filter((p) => p.kind === "subscription");

  const chapterReads = Object.values(progress).reduce(
    (s, p) => s + Object.keys(p).filter((k) => k.startsWith("chapter:")).length,
    0
  );
  const quizAttempts = Object.entries(stats)
    .filter(([k]) => k.startsWith("quiz:"))
    .reduce((s, [, v]) => s + v, 0);
  const newFeedback = feedback.filter((f) => f.status === "new").length;

  // push broadcast reach — subscriptions grouped by audience
  const feedbackEmails = new Set(
    feedback.map((f) => f.email.trim().toLowerCase()).filter(Boolean)
  );
  const feedbackUserIds = new Set(
    users
      .filter((u) => feedbackEmails.has(u.email.trim().toLowerCase()))
      .map((u) => u.id)
  );
  for (const f of feedback) if (f.userId) feedbackUserIds.add(f.userId);
  const proUserIds = new Set(users.filter((u) => u.plan).map((u) => u.id));
  const freeUserIds = new Set(users.filter((u) => !u.plan).map((u) => u.id));
  const pushReach = {
    all: pushSubs.length,
    feedback: pushSubs.filter((s) => feedbackUserIds.has(s.userId)).length,
    pro: pushSubs.filter((s) => proUserIds.has(s.userId)).length,
    free: pushSubs.filter((s) => freeUserIds.has(s.userId)).length,
  };
  const messageReach = {
    all: users.length,
    pro: users.filter((u) => u.plan === "pro" || u.plan === "team").length,
    free: users.filter((u) => !u.plan).length,
  };
  const totalEvents = Object.values(stats).reduce((s, v) => s + v, 0);

  // growth ops — subscribers, revenue by plan, active subscriptions, referrals
  const subSourceRows = [...subscribers.reduce((m, s) => {
    m.set(s.source, (m.get(s.source) ?? 0) + 1);
    return m;
  }, new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1]);
  const revenueByPlan = [...paidPayments.reduce((m, p) => {
    const cur = m.get(p.plan) ?? { count: 0, inr: 0 };
    cur.count += 1;
    cur.inr += p.amountInr;
    m.set(p.plan, cur);
    return m;
  }, new Map<string, { count: number; inr: number }>()).entries()].sort(
    (a, b) => b[1].inr - a[1].inr
  );
  // eslint-disable-next-line react-hooks/purity -- server component, per-request render
  const nowMs = Date.now();
  const activeSubs = users
    .filter((u) => u.plan && u.proUntil && new Date(u.proUntil).getTime() > nowMs)
    .sort((a, b) => (a.proUntil ?? "").localeCompare(b.proUntil ?? ""));
  const expiring7d = activeSubs.filter(
    (u) => new Date(u.proUntil!).getTime() - nowMs < 7 * 864e5
  ).length;
  const userById = new Map(users.map((u) => [u.id, u]));
  const referralRows = users
    .filter((u) => u.referredBy)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 12);
  const topReferrers = users
    .filter((u) => (u.referralCount ?? 0) > 0)
    .sort((a, b) => (b.referralCount ?? 0) - (a.referralCount ?? 0))
    .slice(0, 8);
  const activeUsers7d = users.filter(
    // eslint-disable-next-line react-hooks/purity -- server component: evaluated once per request
    (u) => u.lastLoginAt && Date.now() - new Date(u.lastLoginAt).getTime() < 7 * 864e5
  ).length;

  // per-course engagement
  const courseRows = courses.map((c) => {
    const nums = new Set(listChapters(c.slug).map((ch) => ch.num));
    let reads = stats[`course:${c.slug}`] ?? 0;
    for (const n of nums) reads += stats[`chapter:${c.slug}/${n}`] ?? 0;
    const completions = Object.values(progress).filter((p) =>
      Object.keys(p).some((k) => k.startsWith(`done:${c.slug}/`))
    ).length;
    const readers = Object.values(progress).filter((p) =>
      Object.keys(p).some(
        (k) => k === `course:${c.slug}` || k.startsWith(`chapter:${c.slug}/`)
      )
    ).length;
    return { slug: c.slug, title: c.title, reads, completions, readers };
  });

  // top tracked events (content engagement)
  const topEvents = Object.entries(stats)
    .filter(([k]) => !k.startsWith("quiz:"))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  const stat = (label: string, value: string | number, sub?: string) => (
    <div className="rounded-xl border border-line bg-surface/60 p-4">
      <div className="font-mono text-2xl font-bold text-emerald-400">{value}</div>
      <div className="mt-1 text-xs font-medium text-ink">{label}</div>
      {sub && <div className="mt-0.5 text-[11px] text-faint">{sub}</div>}
    </div>
  );

  const th = "py-2 pr-3 font-medium";
  const td = "py-2 pr-3";

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Admin dashboard
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Site overview</h1>
      <p className="mt-2 text-sm text-muted">
        Signed in as {user.email} · full end-to-end view.
      </p>

      {/* headline stats */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {stat("Users", users.length, `${activeUsers7d} active 7d`)}
        {stat("Pro / Team", proUsers.length, `${users.filter((u) => u.plan === "pro").length} pro · ${users.filter((u) => u.plan === "team").length} team`)}
        {stat("Collected", `₹${(collectedInr / 1000).toFixed(1)}k`, `${paidPayments.length} payments`)}
        {stat("Failed", failedPayments.length)}
        {stat("Redemptions", redemptions.length)}
        {stat("Chapter reads", chapterReads)}
        {stat("Quiz submits", quizAttempts)}
        {stat("New feedback", newFeedback, `${feedback.length} total`)}
      </div>

      {/* traffic — last 30 days */}
      <section className="mt-6 rounded-2xl border border-line bg-surface/50 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Traffic — last 30 days</h2>
          <span className="text-xs text-muted">{traffic.total.toLocaleString()} page views</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(
            [
              ["Top pages", traffic.pages],
              ["Referrers", traffic.referrers],
              ["Campaigns (UTM)", traffic.campaigns],
              ["Countries", traffic.countries],
              ["Devices", traffic.devices],
            ] as const
          ).map(([title, rows]) => (
            <div key={title}>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">{title}</p>
              <ul className="mt-2 space-y-1">
                {rows.length === 0 && <li className="text-[11px] text-faint">No data yet</li>}
                {rows.slice(0, 6).map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-body">{k}</span>
                    <span className="shrink-0 font-mono text-muted">{v}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* conversion funnel */}
      {(() => {
        const readerIds = Object.keys(progress).length;
        const engagedEvents = Object.entries(stats)
          .filter(([k]) => /^(sandbox|sim|arcade|quiz|exam|challenge):/.test(k))
          .reduce((s, [, v]) => s + v, 0);
        const stages = [
          { label: "Signups", value: users.length, note: "accounts created" },
          { label: "Readers", value: readerIds, note: "≥1 chapter tracked" },
          { label: "Active 7d", value: activeUsers7d, note: "signed in this week" },
          { label: "Interactive events", value: engagedEvents, note: "sandbox/sim/quiz/arcade/challenge" },
          { label: "Pro / Team", value: proUsers.length, note: "paid or comped plans" },
          { label: "Paid", value: paidPayments.length, note: `₹${collectedInr.toLocaleString("en-IN")} collected` },
        ];
        const max = Math.max(...stages.map((s) => s.value), 1);
        return (
          <section className="mt-6 rounded-2xl border border-line bg-surface/50 p-5">
            <h2 className="text-base font-bold text-ink">Conversion funnel</h2>
            <p className="mt-1 text-[11px] text-faint">
              Signups → reading → weekly actives → interactive engagement → paid plans → completed payments.
            </p>
            <div className="mt-4 space-y-2.5">
              {stages.map((s) => (
                <div key={s.label} className="flex items-center gap-3">
                  <span className="w-36 shrink-0 text-xs text-muted">{s.label}</span>
                  <div className="h-5 flex-1 overflow-hidden rounded-md bg-surface">
                    <div
                      className="flex h-full items-center rounded-md bg-gradient-to-r from-emerald-500/70 to-emerald-400/50 px-2"
                      style={{ width: `${Math.max(2, (s.value / max) * 100)}%` }}
                    >
                      <span className="font-mono text-[10px] font-bold text-zinc-950">{s.value.toLocaleString()}</span>
                    </div>
                  </div>
                  <span className="w-40 shrink-0 text-right text-[10px] text-faint">{s.note}</span>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* revenue */}
      <section className="mt-10 rounded-2xl border border-line bg-surface/50 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-ink">
            Revenue — Razorpay ({realPayments.length})
          </h2>
          <span className="text-xs text-muted">
            ₹{collectedInr.toLocaleString("en-IN")} collected ·{" "}
            {subscriptionPayments.length} subscription payments ·{" "}
            {failedPayments.length} failed
            {testPayments > 0 && ` · ${testPayments} test hidden`}
          </span>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs">
            <thead>
              <tr className="border-b border-line text-left text-[10px] uppercase tracking-wide text-muted">
                <th className={th}>Date</th>
                <th className={th}>Customer</th>
                <th className={th}>Plan</th>
                <th className={th}>Amount</th>
                <th className={th}>Type</th>
                <th className={th}>Source</th>
                <th className={th}>Status</th>
                <th className={th}>Order / Sub</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/50">
              {realPayments.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-4 text-faint">
                    No payment records yet.
                  </td>
                </tr>
              )}
              {realPayments.map((p) => (
                <tr key={p.orderId + (p.paymentId ?? "")}>
                  <td className={`${td} font-mono text-muted`}>
                    {new Date(p.paidAt ?? p.ts).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className={td}>{p.email}</td>
                  <td className={`${td} capitalize text-ink`}>{p.plan}</td>
                  <td className={`${td} font-mono`}>
                    {p.amountInr ? `₹${p.amountInr.toLocaleString("en-IN")}` : "—"}
                  </td>
                  <td className={`${td} text-muted`}>
                    {p.kind === "subscription" ? "sub" : "one-time"}
                  </td>
                  <td className={`${td} text-muted`}>{p.source}</td>
                  <td className={td}>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        p.status === "paid"
                          ? "bg-emerald-400/15 text-emerald-300"
                          : p.status === "failed"
                            ? "bg-red-400/15 text-red-300"
                            : p.status === "expired"
                              ? "bg-zinc-400/15 text-zinc-400"
                              : "bg-amber-400/15 text-amber-300"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className={`${td} font-mono text-[10px] text-faint`}>
                    {(p.subscriptionId ?? p.orderId).slice(-10)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
            Promo codes ({proCodes.length} unredeemed)
          </h3>
          <div className="mt-2">
            <GenCodes existing={proCodes} />
          </div>
        </div>

        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
            Discount codes ({discountCodes.length}) — % off at checkout
          </h3>
          <p className="mt-1 text-[11px] text-faint">
            Customers redeem these on /pricing — the discount applies automatically
            to their next subscription checkout. Supports usage caps &amp; expiry.
          </p>
          <div className="mt-2">
            <DiscountCodeGen />
          </div>
          <div className="mt-3">
            <DiscountCodeTable codes={discountCodes} />
          </div>
        </div>

        {/* pro accounts + redemptions side by side */}
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Pro / Team accounts ({proUsers.length})
            </h3>
            <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
              {proUsers.length === 0 && (
                <p className="text-xs text-faint">No paid accounts yet.</p>
              )}
              {proUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-lg border border-line/60 bg-surface/40 px-3 py-2 text-xs"
                >
                  <span className="text-ink">{u.name}</span>
                  <span className="text-muted">{u.email}</span>
                  <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
                    {u.plan}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Redeemed codes ({redemptions.length})
            </h3>
            <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
              {redemptions.length === 0 && (
                <p className="text-xs text-faint">No codes redeemed yet.</p>
              )}
              {redemptions.map((r, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-line/60 bg-surface/40 px-3 py-2 text-xs"
                >
                  <span className="font-mono font-semibold text-emerald-300">{r.code}</span>
                  <span className="text-muted">{r.email}</span>
                  <span className="font-mono text-[10px] text-faint">
                    {new Date(r.ts).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* engagement */}
      <section className="mt-10 rounded-2xl border border-line bg-surface/50 p-5">
        <h2 className="text-base font-bold text-ink">Content engagement</h2>
        <p className="mt-1 text-xs text-muted">
          {totalEvents.toLocaleString()} tracked events · {quizAttempts} quiz
          submissions · per-course reach below.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-xs">
            <thead>
              <tr className="border-b border-line text-left text-[10px] uppercase tracking-wide text-muted">
                <th className={th}>Course</th>
                <th className={th}>Readers</th>
                <th className={th}>Reads</th>
                <th className={th}>Completions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/50">
              {courseRows
                .slice()
                .sort((a, b) => b.reads - a.reads)
                .map((c) => (
                  <tr key={c.slug}>
                    <td className={td}>
                      <Link
                        href={`/courses/${c.slug}`}
                        className="font-medium text-ink hover:text-emerald-300"
                      >
                        {c.title}
                      </Link>
                    </td>
                    <td className={`${td} font-mono text-muted`}>{c.readers}</td>
                    <td className={`${td} font-mono text-muted`}>{c.reads}</td>
                    <td className={`${td} font-mono text-muted`}>{c.completions}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {topEvents.length > 0 && (
          <>
            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
              Top tracked events
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {topEvents.map(([k, v]) => (
                <span
                  key={k}
                  className="rounded-full border border-line bg-surface/60 px-2.5 py-1 font-mono text-[10px] text-muted"
                >
                  {k} <span className="font-semibold text-ink">{v}</span>
                </span>
              ))}
            </div>
          </>
        )}
      </section>

      {/* teams + challenge */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface/50 p-5">
          <h2 className="text-base font-bold text-ink">Teams ({teams.length})</h2>
          <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto">
            {teams.length === 0 && (
              <p className="text-xs text-faint">No teams created yet.</p>
            )}
            {teams.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-lg border border-line/60 bg-surface/40 px-3 py-2 text-xs"
              >
                <span className="font-medium text-ink">{t.name}</span>
                <span className="font-mono text-emerald-300">{t.code}</span>
                <span className="text-muted">
                  {t.members.length}
                  {t.seatLimit ? `/${t.seatLimit}` : ""} members
                </span>
                <TeamSeatControl teamId={t.id} seatLimit={t.seatLimit} />
                <span className="font-mono text-[10px] text-faint">
                  {new Date(t.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface/50 p-5">
          <h2 className="text-base font-bold text-ink">
            Daily challenge — today ({challengeBoard.length})
          </h2>
          <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto">
            {challengeBoard.length === 0 && (
              <p className="text-xs text-faint">No scores yet today.</p>
            )}
            {challengeBoard.slice(0, 20).map((e, i) => (
              <div
                key={e.key}
                className="flex items-center justify-between rounded-lg border border-line/60 bg-surface/40 px-3 py-2 text-xs"
              >
                <span className="text-muted">#{i + 1}</span>
                <span className="flex-1 text-ink">{e.name}</span>
                <span className="font-mono font-semibold text-emerald-300">
                  {e.score}
                </span>
                <span className="font-mono text-[10px] text-faint">
                  {new Date(e.ts).toLocaleTimeString("en-IN", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* growth ops — subscribers, revenue mix, active subs, referrals, exports */}
      <section className="mt-10 rounded-2xl border border-line bg-surface/50 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Growth &amp; revenue ops</h2>
          <span className="flex gap-3 text-[11px]">
            {(
              [
                ["subscribers", "Subscribers CSV"],
                ["users", "Users CSV"],
                ["payments", "Payments CSV"],
                ["referrals", "Referrals CSV"],
              ] as const
            ).map(([t, label]) => (
              <a
                key={t}
                href={`/api/admin/export?type=${t}`}
                className="font-medium text-emerald-400 hover:underline"
              >
                {label}
              </a>
            ))}
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* email subscribers */}
          <div className="rounded-xl border border-line/60 bg-surface/40 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Email subscribers ({subscribers.length})
            </h3>
            <p className="mt-1 text-[11px] text-faint">
              Collected from the daily challenge, newsletter and launch captures —
              export above for campaigns.
            </p>
            <ul className="mt-3 space-y-1">
              {subSourceRows.length === 0 && (
                <li className="text-[11px] text-faint">No subscribers yet.</li>
              )}
              {subSourceRows.slice(0, 6).map(([src, n]) => (
                <li key={src} className="flex items-center justify-between text-[11px]">
                  <span className="text-body">{src}</span>
                  <span className="font-mono text-muted">{n}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* revenue by plan */}
          <div className="rounded-xl border border-line/60 bg-surface/40 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Revenue by plan
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] uppercase tracking-wide text-muted">
                    <th className={th}>Plan</th>
                    <th className={th}>Payments</th>
                    <th className={th}>Collected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/50">
                  {revenueByPlan.length === 0 && (
                    <tr><td colSpan={3} className="py-2 text-faint">No paid payments yet.</td></tr>
                  )}
                  {revenueByPlan.map(([plan, r]) => (
                    <tr key={plan}>
                      <td className={`${td} capitalize text-ink`}>{plan}</td>
                      <td className={`${td} font-mono text-muted`}>{r.count}</td>
                      <td className={`${td} font-mono text-emerald-300`}>
                        ₹{r.inr.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* active subscriptions */}
          <div className="rounded-xl border border-line/60 bg-surface/40 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Active subscriptions ({activeSubs.length})
              {expiring7d > 0 && (
                <span className="ml-2 text-amber-300">· {expiring7d} renew/expire in 7d</span>
              )}
            </h3>
            <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto">
              {activeSubs.length === 0 && (
                <p className="text-xs text-faint">
                  No time-boxed plans active — comped plans have no expiry.
                </p>
              )}
              {activeSubs.map((u) => {
                const days = Math.ceil(
                  (new Date(u.proUntil!).getTime() - nowMs) / 864e5
                );
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-lg border border-line/60 bg-surface/60 px-3 py-2 text-xs"
                  >
                    <span className="text-ink">{u.email}</span>
                    <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
                      {u.plan}
                    </span>
                    <span className="font-mono text-[10px] text-muted">
                      {days}d left · {new Date(u.proUntil!).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* referrals */}
          <div className="rounded-xl border border-line/60 bg-surface/40 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Referrals ({users.filter((u) => u.referredBy).length} joined)
            </h3>
            {topReferrers.length > 0 && (
              <div className="mt-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  Top referrers
                </p>
                <ul className="mt-1.5 space-y-1">
                  {topReferrers.map((u) => (
                    <li key={u.id} className="flex items-center justify-between text-[11px]">
                      <span className="truncate text-body">{u.name} · {u.email}</span>
                      <span className="font-mono font-semibold text-emerald-300">
                        {u.referralCount} invited
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-3 max-h-44 space-y-1.5 overflow-y-auto">
              {referralRows.length === 0 && (
                <p className="text-xs text-faint">No referrals attributed yet.</p>
              )}
              {referralRows.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-lg border border-line/60 bg-surface/60 px-3 py-1.5 text-[11px]"
                >
                  <span className="truncate text-muted">
                    {userById.get(u.referredBy!)?.email ?? u.referredBy}
                  </span>
                  <span className="text-faint">→</span>
                  <span className="truncate text-ink">{u.email}</span>
                  <span className="font-mono text-[10px] text-faint">
                    {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* site controls */}
      <section className="mt-10 rounded-2xl border border-line bg-surface/50 p-5">
        <h2 className="text-base font-bold text-ink">Site controls</h2>
        <p className="mt-1 text-xs text-muted">
          Hide unfinished sections from the public navbar &amp; footer, or force
          feature courses on the homepage — no deploy needed.
        </p>
        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
          Navigation visibility ({flags.hiddenPaths.length} hidden)
        </h3>
        <div className="mt-2">
          <NavToggles paths={NAV_PATHS} hidden={flags.hiddenPaths} />
        </div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
          Featured courses ({flags.featuredCourses.length} pinned)
        </h3>
        <div className="mt-2">
          <FeaturedToggles
            courses={courses.map((c) => ({ slug: c.slug, title: c.title }))}
            featured={flags.featuredCourses}
          />
        </div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
          Announcement banner {flags.announcement?.active ? "(live)" : ""}
        </h3>
        <div className="mt-2">
          <AnnouncementEditor current={flags.announcement} />
        </div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
          Founding-member promo {flags.foundingPromo?.active ? "(LIVE)" : ""}
        </h3>
        <div className="mt-2">
          <FoundingPromoEditor current={flags.foundingPromo ?? null} />
        </div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
          Referral promo {flags.referralPromo?.active ? "(LIVE)" : ""}
        </h3>
        <div className="mt-2">
          <ReferralPromoEditor
            current={flags.referralPromo ?? null}
            referrals={users.filter((u) => u.referredBy).length}
          />
        </div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
          Hidden courses ({flags.hiddenCourses.length})
        </h3>
        <p className="mt-1 text-[11px] text-faint">
          Hidden courses disappear from the /courses catalog — direct links still work.
        </p>
        <div className="mt-2">
          <CourseHideToggles
            courses={courses.map((c) => ({ slug: c.slug, title: c.title }))}
            hidden={flags.hiddenCourses}
          />
        </div>
        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
          Pin reads to featured ({flags.pinnedReads.length})
        </h3>
        <p className="mt-1 text-[11px] text-faint">
          Pinned course reads float to the top of the homepage featured section.
        </p>
        <div className="mt-2">
          <PinnedReadToggles
            slugs={[...new Map(featuredReads.map((r) => [r.courseSlug, { slug: r.courseSlug, label: r.course }])).values()]}
            pinned={flags.pinnedReads}
          />
        </div>
      </section>

      {/* feedback inbox */}
      <section className="mt-10 rounded-2xl border border-line bg-surface/50 p-5">
        <h2 className="text-base font-bold text-ink">
          Feedback &amp; suggestions ({feedback.length})
        </h2>
        <div className="mt-3 max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
          {feedback.length === 0 && (
            <p className="text-xs text-faint">
              No feedback yet — the widget appears on every page.
            </p>
          )}
          {feedback.map((f) => (
            <div
              key={f.id}
              className={`rounded-lg border px-3.5 py-3 text-sm ${
                f.status === "new"
                  ? "border-emerald-400/40 bg-emerald-400/5"
                  : f.status === "resolved"
                    ? "border-line/40 bg-surface/30 opacity-70"
                    : "border-line/60 bg-surface/40"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  {f.name || f.email || "Anonymous"}
                </span>
                <span className="font-mono text-[10px] text-faint">
                  {new Date(f.ts).toLocaleString()}
                  {f.page ? ` · ${f.page}` : ""}
                </span>
              </div>
              {f.email && f.name && (
                <p className="text-[11px] text-muted">{f.email}</p>
              )}
              <p className="mt-1.5 text-[13px] leading-5 text-body">
                {f.message}
              </p>
              {f.screenshot && (
                <a href={f.screenshot} target="_blank" rel="noreferrer" className="mt-2 inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element -- data-URL screenshot */}
                  <img
                    src={f.screenshot}
                    alt="Attached screenshot"
                    className="max-h-40 rounded-lg border border-line"
                  />
                </a>
              )}
              {f.category && (
                <span className="mr-2 inline-block rounded-full border border-sky-400/40 bg-sky-400/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-sky-300">
                  {f.category}
                </span>
              )}
              {f.status === "new" && (
                <span className="mt-1.5 inline-block rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-emerald-300">
                  new
                </span>
              )}
              <FeedbackButtons id={f.id} status={f.status} />
            </div>
          ))}
        </div>
      </section>

      {/* push broadcast */}
      <section className="mt-10 rounded-2xl border border-line bg-surface/50 p-5">
        <h2 className="text-base font-bold text-ink">Push broadcast</h2>
        <p className="mt-1 text-xs text-muted">
          Send a web-push notification to subscribed devices — reach feedback
          senders directly, or broadcast a launch promo to everyone. Attach a
          discount to mint a code automatically.
        </p>
        <div className="mt-3">
          <PushBroadcaster enabled={pushEnabled()} reach={pushReach} />
        </div>
        <div className="mt-3">
          <MessageComposer counts={messageReach} />
        </div>
      </section>

      {/* social share rewards — verify posts, approve mints a code */}
      <section className="mt-10 rounded-2xl border border-line bg-surface/50 p-5">
        <h2 className="text-base font-bold text-ink">
          Share rewards ({shares.filter((s) => s.status === "pending").length} pending)
        </h2>
        <p className="mt-1 text-xs text-muted">
          Members post about AML/KYC Wiki on social and submit the link from
          their profile. Approving mints a unique one-time code, emails it and
          pushes a notification — automatically.
        </p>
        <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
          {shares.length === 0 && (
            <p className="text-xs text-faint">No share submissions yet.</p>
          )}
          {shares.map((s) => (
            <div
              key={s.id}
              className={`rounded-lg border px-3.5 py-3 text-sm ${
                s.status === "pending"
                  ? "border-amber-400/40 bg-amber-400/5"
                  : s.status === "approved"
                    ? "border-emerald-400/30 bg-emerald-400/5"
                    : "border-line/40 bg-surface/30 opacity-60"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">{s.email}</span>
                <span className="font-mono text-[10px] text-faint">
                  {new Date(s.ts).toLocaleString()} · {s.platform}
                </span>
              </div>
              {s.url ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block truncate font-mono text-[11px] text-emerald-300 hover:underline"
                >
                  {s.url}
                </a>
              ) : (
                <p className="mt-1 text-[11px] italic text-faint">no link — proof in note</p>
              )}
              {s.note && (
                <p className="mt-1 text-[11px] leading-4 text-muted">{s.note}</p>
              )}
              {s.rewardCode && (
                <p className="mt-1 font-mono text-[10px] text-emerald-300">
                  reward: {s.rewardCode}
                </p>
              )}
              <ShareReviewButtons id={s.id} status={s.status} />
            </div>
          ))}
        </div>
      </section>

      {/* all users */}
      <section className="mt-10 rounded-2xl border border-line bg-surface/50 p-5">
        <h2 className="text-base font-bold text-ink">All users ({users.length})</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-line text-left text-[10px] uppercase tracking-wide text-muted">
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 pr-4 font-medium">Email</th>
                <th className="py-2 pr-4 font-medium">Plan</th>
                <th className="py-2 pr-4 font-medium">Joined</th>
                <th className="py-2 pr-4 font-medium">Last sign-in</th>
                <th className="py-2 pr-4 font-medium">Logins</th>
                <th className="py-2 pr-4 font-medium">Progress keys</th>
                <th className="py-2 font-medium">Manage plan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/50">
              {users
                .slice()
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .map((u) => (
                  <tr key={u.id}>
                    <td className="py-2 pr-4 text-ink">{u.name}</td>
                    <td className="py-2 pr-4 text-muted">{u.email}</td>
                    <td className="py-2 pr-4">
                      {u.plan ? (
                        <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
                          {u.plan}
                        </span>
                      ) : (
                        <span className="text-faint">free</span>
                      )}
                    </td>
                    <td className="py-2 pr-4 font-mono text-muted">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2 pr-4 font-mono text-muted">
                      {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-2 pr-4 font-mono text-muted">
                      {u.loginCount ?? 0}
                    </td>
                    <td className="py-2 font-mono text-muted">
                      {Object.keys(progress[u.id] ?? {}).length}
                    </td>
                    <td className="py-2">
                      <PlanControl userId={u.id} plan={u.plan} />
                      <DeleteUser userId={u.id} email={u.email} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mt-6 text-center text-xs text-muted">
        Manage extra admin emails via the <code>ADMIN_EMAILS</code> env var
        (comma-separated).{" "}
        <Link href="/profile" className="text-emerald-400 hover:underline">
          ← Back to profile
        </Link>
      </p>
    </div>
  );
}
