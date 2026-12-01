import type { Metadata } from "next";
import Link from "next/link";
import ModuleQuiz from "@/components/ModuleQuiz";
import SqlHubTabs from "@/components/SqlHubTabs";
import ChainTmLab from "@/components/ChainTmLab";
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

  const units = [
    { name: "Guided lessons", items: lessonItems },
    { name: "Investigation scenarios", items: challengeItems },
    { name: "Capstone", items: finalItems },
  ];
  const total = units.reduce((n, u) => n + u.items.length, 0);
  const finished = units.reduce(
    (n, u) => n + u.items.filter((i) => i.done).length,
    0
  );
  const pct = total ? Math.round((finished / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Technical skills track
      </p>
      <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">
        {SQL_TRACK_INTRO.title}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">{SQL_TRACK_INTRO.body}</p>

      {/* Codecademy-style course path */}
      <div className="mt-8 rounded-2xl border border-line bg-surface/60 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-ink">Your learning path</h2>
          <span className="font-mono text-[11px] text-muted">
            {finished}/{total} · {pct}%
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-4 space-y-4">
          {units.map((u) => (
            <div key={u.name}>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                {u.name}
              </p>
              <ul className="mt-2 grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
                {u.items.map((it) => (
                  <li key={it.id}>
                    <Link
                      href={it.href}
                      className="group flex items-center gap-2.5 rounded-lg px-1.5 py-2 transition-colors hover:bg-surface-2/60"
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
                          {it.meta}
                          {it.pro && !pro ? " · Pro" : ""}
                        </span>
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
          ))}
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
