import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { buildPortfolio } from "@/lib/portfolio";
import PortfolioShare from "@/components/PortfolioShare";
import ViewTracker from "@/components/ViewTracker";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ u?: string }>;
}): Promise<Metadata> {
  const { u } = await searchParams;
  const base: Metadata = {
    title: "Proof-of-Work Portfolio — AML/KYC Wiki",
    description:
      "Verified practice record — SQL/alert-investigation rank, chapters completed, quiz accuracy and streaks on AML/KYC Wiki.",
  };
  if (!u) return base;
  const target = await getUserById(u).catch(() => null);
  if (!target) return base;
  const name = target.name || "AML/KYC Analyst";
  return {
    ...base,
    title: `${name} — AML/KYC Portfolio`,
    alternates: { canonical: `/portfolio?u=${u}` },
    openGraph: {
      title: `${name} — verified AML/KYC practice record`,
      description:
        "SQL rank, quests, chapters and quiz accuracy — server-verified proof of work on AML/KYC Wiki.",
      images: [`/api/og/portfolio/${u}`],
    },
    twitter: {
      card: "summary_large_image",
      images: [`/api/og/portfolio/${u}`],
    },
  };
}
export const dynamic = "force-dynamic";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface/60 p-4 text-center">
      <div className="text-xl font-bold text-emerald-400">{value}</div>
      <div className="mt-0.5 text-[11px] font-medium text-ink">{label}</div>
      {sub && <div className="mt-0.5 text-[10px] text-faint">{sub}</div>}
    </div>
  );
}

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string }>;
}) {
  const { u } = await searchParams;
  const sessionUser = await getSessionUser();

  // ?u=<id> → public share view (name + stats only, no email/private data)
  if (u) {
    const target = await getUserById(u);
    if (!target) notFound();
    const stats = await buildPortfolio(target.id);
    if (!stats) notFound();
    return <PortfolioView name={target.name} stats={stats} publicView />;
  }

  if (!sessionUser) redirect("/login?next=/portfolio");
  const stats = await buildPortfolio(sessionUser.id);
  return (
    <>
      <ViewTracker type="search" id="portfolio" />
      <PortfolioView
        name={sessionUser.name}
        stats={stats}
        own
        share={{
          userId: sessionUser.id,
          name: sessionUser.name,
          rankLabel: stats?.sqlRankLabel ?? "",
          sqlXp: stats?.sqlXp ?? 0,
          quests: stats?.sqlQuests ?? 0,
        }}
      />
    </>
  );
}

function PortfolioView({
  name,
  stats,
  own,
  publicView,
  share,
}: {
  name: string;
  stats: ReturnType<typeof buildPortfolio> extends Promise<infer T> ? T : never;
  own?: boolean;
  publicView?: boolean;
  share?: { userId: string; name: string; rankLabel: string; sqlXp: number; quests: number };
}) {
  if (!stats) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-ink">No proof-of-work yet</h1>
        <p className="mt-2 text-sm text-muted">
          Complete a chapter, a SQL quest or a quiz and your portfolio builds
          itself — every number here comes from real recorded activity.
        </p>
        <Link href="/courses" className="mt-4 inline-block rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950">
          Start the free course →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
        {publicView ? "Public portfolio" : "Your proof-of-work"}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{name}</h1>
      <p className="mt-1 text-sm text-muted">
        AML/KYC Wiki practice record — every number below is computed from
        recorded activity on the platform, not self-reported.
      </p>

      {/* headline card */}
      <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              SQL / alert-investigation track
            </p>
            <p className="mt-1 text-xl font-bold text-ink">{stats.sqlRankLabel}</p>
          </div>
          <div className="text-right font-mono text-xs text-muted">
            <p>{stats.sqlXp}/{stats.sqlXpMax} XP</p>
            {stats.sqlStreak > 0 && <p className="text-amber-300">🔥 {stats.sqlStreak}-day streak</p>}
          </div>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300"
            style={{ width: `${Math.round((stats.sqlXp / stats.sqlXpMax) * 100)}%` }}
          />
        </div>
      </div>

      {share && <PortfolioShare {...share} />}

      {/* stat grid */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Chapters read" value={String(stats.chaptersRead)} sub={`of ${stats.totalChapters}`} />
        <Stat label="Course coverage" value={`${stats.coveragePct}%`} />
        <Stat label="SQL quests done" value={String(stats.sqlQuests)} />
        <Stat label="Quiz accuracy" value={stats.quizAccuracy != null ? `${stats.quizAccuracy}%` : "—"} sub={stats.quizAttempts ? `${stats.quizAttempts} attempts` : undefined} />
      </div>

      {(stats.simBest != null || stats.arcadeStreak > 0) && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {stats.simBest != null && <Stat label="Best job simulation" value={`${stats.simBest}%`} />}
          {stats.arcadeStreak > 0 && <Stat label="Arcade streak" value={`${stats.arcadeStreak}d`} />}
        </div>
      )}

      <div className="mt-8 rounded-xl border border-line bg-surface/50 p-5">
        <h2 className="text-sm font-bold text-ink">How a recruiter verifies this</h2>
        <ul className="mt-2 space-y-1.5 text-[12px] leading-5 text-muted">
          <li>▸ Course completion issues a verifiable certificate — any holder can check it at{" "}
            <span className="font-mono text-emerald-300">amlkyc.wiki/verify/&#123;cert-id&#125;</span></li>
          <li>▸ SQL rank and XP are computed server-side from checkpoint completions in the IDE — they can&apos;t be edited client-side</li>
          <li>▸ Quiz accuracy aggregates every mock exam, module check and daily challenge attempt</li>
        </ul>
        {own && (
          <p className="mt-3 text-[11px] text-faint">
            This page is your private dashboard — the share link above shows a
            public view with name + stats only (no email, payments or progress
            history). Treat the link like a business card.
          </p>
        )}
      </div>

      {own && (
        <div className="mt-6 flex flex-wrap gap-3 text-[12px]">
          <Link href="/profile" className="font-medium text-muted hover:text-ink">← Full profile & history</Link>
          <Link href="/passport" className="font-medium text-emerald-400 hover:underline">Skills passport →</Link>
          <Link href="/careers" className="font-medium text-emerald-400 hover:underline">Target roles →</Link>
          <Link href="/sql" className="font-medium text-emerald-400 hover:underline">Keep climbing the SQL ranks →</Link>
        </div>
      )}
    </div>
  );
}
