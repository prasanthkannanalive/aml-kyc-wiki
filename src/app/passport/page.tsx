import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { buildPassport } from "@/lib/passport";
import { TIER_STYLE } from "@/lib/badges";
import ViewTracker from "@/components/ViewTracker";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ u?: string }>;
}): Promise<Metadata> {
  const { u } = await searchParams;
  const base: Metadata = {
    title: "Skills Passport — Verified AML/KYC Competencies | AML/KYC Wiki",
    description:
      "A verifiable skills passport: course completion, exam passes, badges and practice scores — all computed server-side from recorded activity.",
  };
  if (!u) return base;
  const target = await getUserById(u).catch(() => null);
  if (!target) return base;
  const name = target.name || "AML/KYC Analyst";
  return {
    ...base,
    title: `${name} — AML/KYC Skills Passport`,
    description: `${name}'s verified AML/KYC skills passport — courses completed, assessments passed and badges earned on AML/KYC Wiki.`,
    alternates: { canonical: `/passport?u=${u}` },
  };
}
export const dynamic = "force-dynamic";

function Bar({ pct, passed }: { pct: number; passed?: boolean }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-ink/10">
      <div
        className={`h-full rounded-full ${passed ? "bg-emerald-400" : "bg-emerald-500/70"}`}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  );
}

export default async function PassportPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string }>;
}) {
  const { u } = await searchParams;
  const sessionUser = await getSessionUser();

  if (u) {
    const target = await getUserById(u);
    if (!target) notFound();
    const data = await buildPassport(target.id);
    if (!data) notFound();
    return <PassportView name={target.name} data={data} publicView />;
  }

  if (!sessionUser) redirect("/login?next=/passport");
  const data = await buildPassport(sessionUser.id);
  return (
    <>
      <ViewTracker type="search" id="passport" />
      <PassportView name={sessionUser.name} data={data} own userId={sessionUser.id} />
    </>
  );
}

function PassportView({
  name,
  data,
  own,
  publicView,
  userId,
}: {
  name: string;
  data: Awaited<ReturnType<typeof buildPassport>>;
  own?: boolean;
  publicView?: boolean;
  userId?: string;
}) {
  if (!data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-ink">No skills on record yet</h1>
        <p className="mt-2 text-sm text-muted">
          Read a chapter, pass an assessment or earn a badge — your passport
          builds itself from recorded activity.
        </p>
        <Link href="/courses" className="mt-4 inline-block rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950">
          Start the free course →
        </Link>
      </div>
    );
  }

  const { stats, perCourse, earnedBadges, totalBadges, examPasses, skillsScore } = data;
  const started = perCourse.filter((c) => c.read > 0);
  const shareUrl = userId ? `/passport?u=${userId}` : "";

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
        {publicView ? "Public skills passport" : "Your skills passport"}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{name}</h1>
      <p className="mt-1 text-sm text-muted">
        Verified AML/KYC competencies — every entry is computed server-side
        from recorded activity on the platform.
      </p>

      {/* headline */}
      <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Skills score
            </p>
            <p className="mt-1 text-4xl font-black text-ink">{skillsScore}<span className="text-lg text-muted">/100</span></p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg font-bold text-ink">{examPasses.length}</p>
              <p className="text-[10px] uppercase tracking-wide text-faint">Assessments passed</p>
            </div>
            <div>
              <p className="text-lg font-bold text-ink">{earnedBadges.length}<span className="text-xs text-muted">/{totalBadges}</span></p>
              <p className="text-[10px] uppercase tracking-wide text-faint">Badges</p>
            </div>
            <div>
              <p className="text-lg font-bold text-ink">{stats.chaptersDone}</p>
              <p className="text-[10px] uppercase tracking-wide text-faint">Chapters done</p>
            </div>
          </div>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface">
          <Bar pct={skillsScore} />
        </div>
        {own && shareUrl && (
          <p className="mt-3 text-[11px] text-faint">
            Share this passport:{" "}
            <span className="font-mono text-emerald-300">amlkyc.wiki{shareUrl}</span>
          </p>
        )}
      </div>

      {/* competencies */}
      <div className="mt-6 rounded-2xl border border-line bg-surface/60 p-5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink">Competencies by course</h2>
        <div className="mt-4 space-y-3">
          {started.length === 0 ? (
            <p className="text-sm text-muted">No course activity yet.</p>
          ) : (
            started.map((c) => (
              <div key={c.slug} className="flex items-center gap-3">
                <div className="w-44 shrink-0 sm:w-56">
                  <p className="truncate text-xs font-semibold text-body">{c.title}</p>
                  <p className="font-mono text-[10px] text-faint">{c.code}</p>
                </div>
                <div className="flex-1"><Bar pct={c.pct} passed={c.passed} /></div>
                <span className="w-16 text-right font-mono text-[11px] text-muted">
                  {c.pct}%{c.passed ? " ✓" : ""}
                </span>
              </div>
            ))
          )}
        </div>
        <p className="mt-3 text-[11px] text-faint">
          Bar = chapters completed. ✓ = final assessment passed — verifiable
          certificate at <span className="font-mono">/verify/&#123;id&#125;</span>.
        </p>
      </div>

      {/* badges */}
      {earnedBadges.length > 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-surface/60 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-ink">
            Badges earned <span className="font-mono text-xs text-faint">({earnedBadges.length}/{totalBadges})</span>
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {earnedBadges.map((b) => (
              <div key={b.id} className={`rounded-xl border p-3 text-center ${TIER_STYLE[b.tier]}`} title={b.desc}>
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-current/30 text-lg font-bold">
                  {b.title[0]}
                </div>
                <div className="mt-1.5 text-xs font-semibold leading-4">{b.title}</div>
                <div className="mt-0.5 text-[10px] leading-3 opacity-80">{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* practice record */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "SQL rank", value: stats.sqlRankLabel },
          { label: "SQL quests", value: String(stats.sqlQuests) },
          { label: "Quiz accuracy", value: stats.quizAccuracy != null ? `${stats.quizAccuracy}%` : "—" },
          { label: "Best simulation", value: stats.simBest != null ? `${stats.simBest}%` : "—" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-surface/60 p-4 text-center">
            <div className="text-sm font-bold text-emerald-400">{s.value}</div>
            <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-faint">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-line bg-surface/50 p-5">
        <h2 className="text-sm font-bold text-ink">How this is verified</h2>
        <ul className="mt-2 space-y-1.5 text-[12px] leading-5 text-muted">
          <li>▸ Course progress and exam passes are stored server-side per account — they cannot be edited in the browser</li>
          <li>▸ Course completion issues a certificate verifiable by anyone at{" "}
            <span className="font-mono text-emerald-300">amlkyc.wiki/verify/&#123;cert-id&#125;</span></li>
          <li>▸ SQL rank, quests and streaks are computed from checkpoint records, not self-reported</li>
        </ul>
        <div className="mt-3 flex flex-wrap gap-3 text-[12px]">
          <Link href="/portfolio" className="font-medium text-emerald-400 hover:underline">Proof-of-work dashboard →</Link>
          <Link href="/leaderboard" className="font-medium text-emerald-400 hover:underline">Leaderboard →</Link>
          {own && <Link href="/profile" className="font-medium text-muted hover:text-ink">Full profile & history →</Link>}
        </div>
      </div>
    </div>
  );
}
