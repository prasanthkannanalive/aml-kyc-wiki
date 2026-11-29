import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import {
  getAllPaymentRecords,
  getAllProgress,
  getAllStats,
  getFeedback,
  getRedemptions,
  getUsers,
} from "@/lib/db";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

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

  const [users, progress, stats, feedback, redemptions, payments] = await Promise.all([
    getUsers(),
    getAllProgress(),
    getAllStats(),
    getFeedback(),
    getRedemptions(),
    getAllPaymentRecords(),
  ]);
  const paidTotal = payments
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amountInr, 0);

  const proUsers = users.filter((u) => u.plan);
  const chapterReads = Object.values(progress).reduce(
    (s, p) => s + Object.keys(p).filter((k) => k.startsWith("chapter:")).length,
    0
  );
  const quizAttempts = Object.entries(stats)
    .filter(([k]) => k.startsWith("quiz:"))
    .reduce((s, [, v]) => s + v, 0);
  const newFeedback = feedback.filter((f) => f.status === "new").length;

  const stat = (label: string, value: string | number, sub?: string) => (
    <div className="rounded-xl border border-line bg-surface/60 p-4">
      <div className="font-mono text-2xl font-bold text-emerald-400">{value}</div>
      <div className="mt-1 text-xs font-medium text-ink">{label}</div>
      {sub && <div className="mt-0.5 text-[11px] text-faint">{sub}</div>}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Admin dashboard
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Site overview</h1>
      <p className="mt-2 text-sm text-muted">
        Signed in as {user.email} · essentials at a glance.
      </p>

      {/* headline stats */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stat("Users", users.length)}
        {stat("Pro / Team", proUsers.length, `${users.filter((u) => u.plan === "pro").length} pro · ${users.filter((u) => u.plan === "team").length} team`)}
        {stat("Code redemptions", redemptions.length)}
        {stat("Payments", payments.length, `₹${paidTotal.toLocaleString("en-IN")} collected`)}
        {stat("Chapter reads", chapterReads)}
        {stat("Quiz submissions", quizAttempts)}
        {stat("New feedback", newFeedback, `${feedback.length} total`)}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* payments / pro */}
        <section className="rounded-2xl border border-line bg-surface/50 p-5">
          <h2 className="text-base font-bold text-ink">Payments &amp; Pro upgrades</h2>
          <p className="mt-1 text-xs text-muted">
            Razorpay payments activate Pro automatically via webhook; UPI/manual payments are
            manual — verify against your payment app, then confirm the plan below.
            Code redemptions are automatic.
          </p>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
            Razorpay payments ({payments.length})
          </h3>
          <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">
            {payments.length === 0 && (
              <p className="text-xs text-faint">No payment records yet.</p>
            )}
            {payments.map((p) => (
              <div
                key={p.orderId}
                className="flex items-center justify-between gap-2 rounded-lg border border-line/60 bg-surface/40 px-3 py-2 text-xs"
              >
                <span className="text-ink">{p.email}</span>
                <span className="font-mono text-muted">
                  {p.amountInr ? `₹${p.amountInr.toLocaleString("en-IN")}` : "—"} · {p.plan}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    p.status === "paid"
                      ? "bg-emerald-400/15 text-emerald-300"
                      : p.status === "failed"
                        ? "bg-red-400/15 text-red-300"
                        : "bg-amber-400/15 text-amber-300"
                  }`}
                >
                  {p.status}
                </span>
                <span className="font-mono text-[10px] text-faint">
                  {new Date(p.paidAt ?? p.ts).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
            Redeemed codes ({redemptions.length})
          </h3>
          <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">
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

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
            Pro / Team accounts ({proUsers.length})
          </h3>
          <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">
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
        </section>

        {/* feedback inbox */}
        <section className="rounded-2xl border border-line bg-surface/50 p-5">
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
                {f.status === "new" && (
                  <span className="mt-1.5 inline-block rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-emerald-300">
                    new
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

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
                <th className="py-2 font-medium">Progress keys</th>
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
                    <td className="py-2 font-mono text-muted">
                      {Object.keys(progress[u.id] ?? {}).length}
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
