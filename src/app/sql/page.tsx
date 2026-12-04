import type { Metadata } from "next";
import Link from "next/link";
import ModuleQuiz from "@/components/ModuleQuiz";
import SqlHubTabs from "@/components/SqlHubTabs";
import SqlLevelUp from "@/components/SqlLevelUp";
import SqlLiveProgress from "@/components/SqlLiveProgress";
import ChainTmLab from "@/components/ChainTmLab";
import ChainalysisLab from "@/components/ChainalysisLab";
import ProGate, { isProPlan } from "@/components/ProGate";
import { ProWall, StarterWall } from "@/components/ProWall";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import { SQL_LESSONS } from "@/lib/sql-lessons";
import { SQL_CHALLENGES } from "@/lib/sql-challenges";
import { SQL_SECTIONS, SQL_FINAL, SQL_TRACK_INTRO } from "@/lib/sql-track";

export const metadata: Metadata = {
  title: "SQL & Data Skills for AML/KYC — AML/KYC Wiki",
  description:
    "Learn SQL for transaction monitoring and AML analytics — joins, window functions, structuring detection — plus hands-on practice on Dune, Flipside and BigQuery blockchain data.",
};

interface PathItem {
  id: string;
  title: string;
  meta: string;
  href: string;
  done: boolean;
  pro?: boolean;
  /** dataset/table this item works on — shown as a practical chip */
  table?: string;
}

export default async function SqlTrackPage({
  searchParams,
}: {
  searchParams: Promise<{ lesson?: string; challenge?: string }>;
}) {
  const sp = await searchParams;
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  const progress = user ? await getProgress(user.id) : {};
  const done = (k: string) => !!progress[k];

  const lessonItems: PathItem[] = SQL_LESSONS.map((l) => ({
    id: l.id,
    title: l.title,
    meta: `${l.steps.length} steps`,
    href: `/sql/ide?lesson=${l.id}`,
    done: done(`sqlpass:sql-lesson/${l.id}`),
    pro: true,
    table: l.table,
  }));

  const challengeItems: PathItem[] = SQL_CHALLENGES.map((c) => ({
    id: c.id,
    title: c.title,
    meta: c.dataset === "bank" ? "bank ledger" : "on-chain table",
    href: `/sql/ide?challenge=${c.id}`,
    done: done(`sqlpass:sql-challenge/${c.id}`),
    pro: true,
    table: c.dataset === "bank" ? "transactions" : "chain_transactions",
  }));

  const finalItems: PathItem[] = [
    {
      id: "final",
      title: "Capstone assessment",
      meta: `${SQL_FINAL.length} questions`,
      href: "#sql-final",
      done: done("sqlpass:sql-track/final"),
    },
  ];

  /* regulatory & tooling gap quests — external/internal resources that
     count toward XP once opened (tracked via sql-tool/ progress keys) */
  const toolItems: PathItem[] = [
    {
      id: "fatf-foundation",
      title: "FATF & BSA/AML foundation",
      meta: "external · fatf-gafi.org",
      href: "https://www.fatf-gafi.org",
      done: done("sqlpass:sql-tool/fatf-foundation"),
      pro: true,
    },
    {
      id: "travel-rule",
      title: "FATF Travel Rule for crypto",
      meta: "regulatory keyword",
      href: "/interview-prep",
      done: done("sqlpass:sql-tool/travel-rule"),
      pro: true,
    },
    {
      id: "sar-drafting",
      title: "SAR/STR narrative drafting",
      meta: "practice · /sar-writer",
      href: "/sar-writer",
      done: done("sqlpass:sql-tool/sar-drafting"),
      pro: true,
    },
    {
      id: "chain-analytics-tools",
      title: "Chainalysis · TRM · Elliptic trials",
      meta: "then drill the Reactor bench",
      href: "/sql",
      done: done("sqlpass:sql-tool/chain-analytics-tools"),
      pro: true,
    },
    {
      id: "cert-prep",
      title: "ACAMS / CAME certification prep",
      meta: "credential signal · /cert-mocks",
      href: "/cert-mocks",
      done: done("sqlpass:sql-tool/cert-prep"),
      pro: true,
    },
  ];

  /* ---------- CryptoZombies-style quest map ---------- */

  type ItemKind = "lesson" | "challenge" | "tool" | "final";
  interface ModuleDef {
    id: string;
    title: string;
    blurb: string;
    items: { kind: ItemKind; id: string }[];
  }

  const MODULES: ModuleDef[] = [
    {
      id: "boot",
      title: "Boot Camp — First Queries",
      blurb: "SELECT, WHERE, ORDER BY — the queries every AML report starts with.",
      items: [
        { kind: "lesson", id: "select-intro" },
        { kind: "lesson", id: "filter-sort" },
        { kind: "challenge", id: "volume-by-customer" },
        { kind: "challenge", id: "structuring-band" },
      ],
    },
    {
      id: "aggregate",
      title: "Aggregate & Detect",
      blurb: "GROUP BY, HAVING, velocity — turn raw rows into typology signals.",
      items: [
        { kind: "lesson", id: "first-aggregates" },
        { kind: "lesson", id: "cte-monitoring" },
        { kind: "challenge", id: "repeat-structurer" },
        { kind: "challenge", id: "velocity-day" },
        { kind: "challenge", id: "round-layering" },
        { kind: "challenge", id: "new-counterparty" },
        { kind: "challenge", id: "same-day-burst" },
      ],
    },
    {
      id: "kyc",
      title: "KYC Context & Windows",
      blurb:
        "JOIN money to identity; window functions for streaks and running totals.",
      items: [
        { kind: "lesson", id: "joins-kyc" },
        { kind: "lesson", id: "window-velocity" },
        { kind: "challenge", id: "kyc-tier-exposure" },
        { kind: "challenge", id: "nightly-batch" },
      ],
    },
    {
      id: "onchain",
      title: "On-Chain Investigator",
      blurb:
        "DuneSQL dialect, peel chains, mixers, fan-in — real chain forensics.",
      items: [
        { kind: "lesson", id: "onchain-basics" },
        { kind: "lesson", id: "onchain-dune-sql" },
        { kind: "challenge", id: "chain-peel-trace" },
        { kind: "challenge", id: "chain-mixer-exposure" },
        { kind: "challenge", id: "chain-usdc-movers" },
        { kind: "challenge", id: "chain-dormant-wake" },
        { kind: "challenge", id: "chain-exchange-inflow" },
        { kind: "challenge", id: "chain-fanin-aggregation" },
      ],
    },
    {
      id: "regtool",
      title: "Regulatory & Tooling Gaps",
      blurb:
        "The non-SQL knowledge JDs screen for — open each resource to close the gap.",
      items: [
        { kind: "tool", id: "fatf-foundation" },
        { kind: "tool", id: "travel-rule" },
        { kind: "tool", id: "sar-drafting" },
        { kind: "tool", id: "chain-analytics-tools" },
        { kind: "tool", id: "cert-prep" },
      ],
    },
    {
      id: "capstone",
      title: "Capstone — Final Assessment",
      blurb: "Prove it end-to-end across every section of the track.",
      items: [{ kind: "final", id: "final" }],
    },
  ];

  const ITEM_XP: Record<ItemKind, number> = {
    lesson: 100,
    challenge: 150,
    tool: 50,
    final: 300,
  };
  const MAX_XP = MODULES.reduce(
    (n, m) => n + m.items.reduce((a, i) => a + ITEM_XP[i.kind], 0),
    0
  );
  const RANKS = [
    { xp: 0, title: "Probationary Analyst" },
    { xp: 500, title: "Associate Analyst" },
    { xp: 1200, title: "Transaction Monitoring Analyst" },
    { xp: 2000, title: "Senior Investigator" },
    { xp: 3000, title: "Head of Financial Crime" },
  ];

  /* resolve module item refs against the flat path items */
  const lookup = new Map<string, PathItem>();
  for (const it of [...lessonItems, ...challengeItems, ...finalItems, ...toolItems])
    lookup.set(`${it.id}`, it);

  const resolvedModules = MODULES.map((m) => ({
    ...m,
    items: m.items
      .map((ref) => {
        const base = lookup.get(ref.id);
        if (!base) return null;
        const kind =
          ref.kind === "lesson"
            ? "lesson"
            : ref.kind === "challenge"
              ? "scenario"
              : ref.kind === "tool"
                ? "resource"
                : "capstone";
        return { ...base, kind, xp: ITEM_XP[ref.kind] };
      })
      .filter(Boolean) as (PathItem & { kind: string; xp: number })[],
  }));

  const total = resolvedModules.reduce((n, m) => n + m.items.length, 0);
  const finished = resolvedModules.reduce(
    (n, m) => n + m.items.filter((i) => i.done).length,
    0
  );
  const earnedXp = resolvedModules.reduce(
    (n, m) => n + m.items.reduce((a, i) => a + (i.done ? i.xp : 0), 0),
    0
  );
  const rankIdx = RANKS.reduce(
    (acc, r, i) => (earnedXp >= r.xp ? i : acc),
    0
  );
  const rank = RANKS[rankIdx];
  const nextRank = RANKS[rankIdx + 1];
  const rankSpan = nextRank ? nextRank.xp - rank.xp : 1;
  const rankPct = nextRank
    ? Math.min(100, Math.round(((earnedXp - rank.xp) / rankSpan) * 100))
    : 100;
  const nextItem = resolvedModules
    .flatMap((m) => m.items)
    .find((i) => !i.done && i.kind !== "capstone");

  /* streak + weekly activity — progress values are ISO timestamps */
  const sqlEntries = Object.entries(progress).filter(([k]) =>
    k.startsWith("sqlpass:")
  );
  const weekAgo = Date.now() - 7 * 864e5;
  const questsThisWeek = sqlEntries.filter(
    ([, ts]) => new Date(ts).getTime() > weekAgo
  ).length;
  const doneDays = new Set(
    sqlEntries.map(([, ts]) => new Date(ts).toISOString().slice(0, 10))
  );
  let streak = 0;
  {
    const d = new Date();
    if (!doneDays.has(d.toISOString().slice(0, 10)))
      d.setDate(d.getDate() - 1); // streak survives until end of today
    while (doneDays.has(d.toISOString().slice(0, 10))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
  }

  /* Learn-tab sections → the quest-map module that practices them */
  const SECTION_MODULE: Record<string, string> = {
    "why-sql": "mod-boot",
    "sql-core": "mod-boot",
    "window-functions": "mod-kyc",
    "aml-patterns": "mod-aggregate",
    "blockchain-sql": "mod-onchain",
    automation: "mod-aggregate",
    "onchain-tools": "mod-regtool",
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <SqlLiveProgress />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Technical skills track
      </p>
      <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">
        {SQL_TRACK_INTRO.title}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">{SQL_TRACK_INTRO.body}</p>

      {/* CryptoZombies-style quest map — modules, XP, ranks */}
      <div className="mt-8 rounded-2xl border border-line bg-surface/60 p-4 sm:p-5">
        <SqlLevelUp level={rankIdx + 1} />

        {/* rank + XP header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Quest map
            </p>
            <h2 className="mt-0.5 text-base font-bold text-ink">
              Level {rankIdx + 1} — {rank.title}
            </h2>
            <p className="mt-0.5 text-[11px] text-muted">
              {nextRank
                ? `${earnedXp - rank.xp} / ${rankSpan} XP to ${nextRank.title}`
                : "Max rank reached — the whole force is yours."}
            </p>
          </div>
          <span className="font-mono text-[11px] text-muted">
            {earnedXp}/{MAX_XP} XP · {finished}/{total} quests
          </span>
        </div>
        {(streak > 0 || questsThisWeek > 0) && (
          <p className="mt-2 font-mono text-[11px] text-slate-400">
            {streak > 0 && (
              <span className="mr-3 text-amber-300">
                🔥 {streak}-day streak
              </span>
            )}
            {questsThisWeek > 0 && (
              <span>{questsThisWeek} quest{questsThisWeek === 1 ? "" : "s"} this week</span>
            )}
          </p>
        )}
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all"
            style={{ width: `${Math.round((earnedXp / MAX_XP) * 100)}%` }}
          />
        </div>

        {/* next mission CTA */}
        {nextItem && (
          <Link
            href={nextItem.href}
            className="group mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 transition-colors hover:border-emerald-400/70 hover:bg-emerald-400/15"
          >
            <span className="min-w-0">
              <span className="block font-mono text-[9px] font-semibold uppercase tracking-widest text-emerald-400">
                ▶ Next mission · +{nextItem.xp} XP
              </span>
              <span className="block truncate text-sm font-bold text-ink">
                {nextItem.title}
              </span>
            </span>
            <span className="shrink-0 text-lg text-emerald-400 transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        )}

        <div className="mt-5 space-y-4">
          {resolvedModules.map((m, mi) => {
            const doneCount = m.items.filter((i) => i.done).length;
            const cleared = doneCount === m.items.length;
            const moduleXp = m.items.reduce((a, i) => a + i.xp, 0);
            return (
              <div
                key={m.id}
                id={`mod-${m.id}`}
                className={`scroll-mt-24 rounded-xl border p-4 transition-colors ${
                  cleared
                    ? "border-emerald-400/40 bg-emerald-400/5"
                    : "border-line bg-surface/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* module node — CryptoZombies level badge */}
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-sm font-bold ${
                      cleared
                        ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-300"
                        : "border-line bg-surface-2 text-faint"
                    }`}
                  >
                    {cleared ? "★" : mi + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-ink">{m.title}</h3>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-faint">
                          {moduleXp} XP
                        </span>
                        {cleared && (
                          <span className="rounded-full border border-emerald-400/50 bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                            Module cleared
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted">{m.blurb}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className={`h-full rounded-full transition-all ${
                          cleared ? "bg-emerald-400" : "bg-sky-400/70"
                        }`}
                        style={{
                          width: `${m.items.length ? Math.round((doneCount / m.items.length) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-faint">
                      {doneCount}/{m.items.length} quests
                    </p>

                    <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
                      {m.items.map((it) => (
                        <li key={it.id}>
                          <Link
                            href={it.href}
                            target={it.href.startsWith("http") ? "_blank" : undefined}
                            rel={it.href.startsWith("http") ? "noreferrer" : undefined}
                            onClick={() => {
                              if (it.kind === "resource")
                                fetch("/api/track", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    type: "quiz",
                                    id: `sql-tool/${it.id}`,
                                  }),
                                }).catch(() => {});
                            }}
                            className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-surface-2/60"
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                                it.done
                                  ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-400"
                                  : "border-line text-faint group-hover:border-emerald-400/50 group-hover:text-emerald-400"
                              }`}
                            >
                              {it.done ? "✓" : it.pro && !pro ? "🔒" : "→"}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span
                                className={`block truncate text-[13px] font-medium ${
                                  it.done ? "text-muted line-through" : "text-ink"
                                }`}
                              >
                                {it.title}
                              </span>
                              <span className="block text-[10px] text-faint">
                                {it.kind} · {it.meta}
                                {it.pro && !pro ? " · Pro" : ""}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 font-mono text-[9px] font-bold ${
                                it.done ? "text-emerald-400/60" : "text-amber-300/80"
                              }`}
                            >
                              +{it.xp}
                            </span>
                            {it.table && (
                              <code className="hidden shrink-0 rounded border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] text-emerald-400/90 lg:inline">
                                {it.table}
                              </code>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[11px] text-faint">
          Progress saves when you&apos;re signed in — reload to update checkmarks.
        </p>
      </div>

      {/* Learn → Practice → Assess, all one click apart */}
      <SqlHubTabs
        practice={
          <>
            <div id="playground" className="scroll-mt-24">
              <Link
                href={
                  sp.lesson
                    ? `/sql/ide?lesson=${sp.lesson}`
                    : sp.challenge
                      ? `/sql/ide?challenge=${sp.challenge}`
                      : "/sql/ide"
                }
                className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-5 transition-colors hover:border-emerald-400/50 sm:p-6"
              >
                <span>
                  <span className="block text-sm font-bold text-ink">
                    AML/KYC SQL IDE
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-muted">
                    {pro
                      ? "Guided lessons, investigation scenarios and a free scratchpad — runs entirely in your browser."
                      : "Free preview: scratchpad + first lesson. Upgrade to unlock all lessons and scenarios."}
                  </span>
                </span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-400 transition-transform group-hover:scale-105">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
              </Link>
              {!pro &&
                (user && !Object.keys(progress).some((k) => k.startsWith("mquizpass:")) ? (
                  <div className="mt-4">
                    <StarterWall tool="Full SQL IDE — all lessons & scenarios" />
                  </div>
                ) : (
                  <div className="mt-4">
                    <ProWall
                      tool="Full SQL IDE — all lessons & scenarios"
                      blurb="6 guided lessons with live query checking, 14 AML investigation scenarios on bank and on-chain data, and the live blockchain TM feed."
                    />
                  </div>
                ))}
            </div>

            <ProGate
              tool="On-chain TM lab"
              blurb="Watch a live blockchain feed and flag suspicious transactions like a monitoring analyst."
            >
              <div className="mt-6" id="tm-shift">
                <ChainTmLab />
              </div>
            </ProGate>

            <ProGate
              tool="Chainalysis-style investigation bench"
              blurb="Trace wallet exposure graphs hop-by-hop and file risk verdicts like a Reactor analyst."
            >
              <ChainalysisLab />
            </ProGate>
          </>
        }
        learn={
          <div>
            <h2 className="text-sm font-bold text-ink">Course content</h2>
            <p className="mt-0.5 text-xs text-muted">
              Seven topics — expand any section for the full detail.
            </p>
            <div className="mt-3 space-y-2">
              {SQL_SECTIONS.map((s, i) => (
                <details
                  key={s.id}
                  id={`sec-${s.id}`}
                  className="group scroll-mt-24 rounded-xl border border-line bg-surface/50"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                    <span className="font-mono text-[10px] font-bold text-faint">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">
                        {s.title}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {s.tagline}
                      </span>
                    </span>
                    <svg
                      className="h-4 w-4 shrink-0 text-faint transition-transform group-open:rotate-180"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="border-t border-line/60 px-4 py-3">
                    {SECTION_MODULE[s.id] && (
                      <Link
                        href={`#${SECTION_MODULE[s.id]}`}
                        className="mb-2 inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-300 transition-colors hover:bg-emerald-400/20"
                      >
                        Practice this module →
                      </Link>
                    )}
                    <ul className="space-y-2">
                      {s.points.map((pt, j) => (
                        <li key={j} className="flex gap-2.5 text-sm leading-6 text-body">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              ))}
            </div>
          </div>
        }
        assess={
          <>
            {done("sqlpass:sql-track/final") && (
              <div className="mb-4 rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-400/15 to-transparent p-5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  Track complete
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink">
                  SQL for AML/KYC — capstone passed ✓
                </h3>
                <p className="mt-1 text-xs leading-5 text-muted">
                  You&apos;ve finished the full track — guided lessons,
                  investigation scenarios and the final assessment. Retake the
                  capstone below anytime, or keep practicing in the IDE.
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
                  <Link href="/sql/ide" className="text-emerald-400 hover:underline">
                    Open the IDE →
                  </Link>
                  <Link href="/tech" className="text-emerald-400 hover:underline">
                    See the role breakdown →
                  </Link>
                </div>
              </div>
            )}
          <section
            id="sql-final"
            className="scroll-mt-24 rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-6 sm:p-8"
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Capstone · Step 3
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink">
              Final assessment — SQL for AML/KYC
            </h2>
            <p className="mt-1 text-sm text-muted">
              {SQL_FINAL.length} questions across all sections. The debrief
              breaks your score down by topic so you know exactly what to revisit.
            </p>
            <ModuleQuiz
              moduleTitle="SQL capstone"
              questions={SQL_FINAL}
              trackId="sql-track/final"
            />
          </section>
          </>
        }
      />

      <p className="mt-10 text-xs leading-5 text-muted">
        Pair this with the{" "}
        <Link href="/tech" className="text-emerald-400 hover:underline">
          tech-skills page
        </Link>{" "}
        for the role-by-role breakdown, and the{" "}
        <Link href="/labs" className="text-emerald-400 hover:underline">
          Data Lab
        </Link>{" "}
        for hands-on rule tuning on synthetic transactions.
      </p>
    </div>
  );
}
