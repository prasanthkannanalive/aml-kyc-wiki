import type { Metadata } from "next";
import Link from "next/link";
import SqlIde from "@/components/SqlIde";
import ReaderMode from "@/components/ReaderMode";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import { isProPlan } from "@/components/ProGate";
import { sqlRank, sqlXpFromProgress } from "@/lib/sql-meta";

export const metadata: Metadata = {
  title: "SQL IDE for AML Analysts — Guided Lessons & Investigation Workspace",
  description:
    "Hands-on SQL workspace for AML/KYC analysts — guided lessons, investigation scenarios and a free scratchpad.",
  alternates: { canonical: "/sql/ide" },
};

export default async function SqlIdePage({
  searchParams,
}: {
  searchParams: Promise<{ lesson?: string; challenge?: string }>;
}) {
  const sp = await searchParams;
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  const progress = user ? await getProgress(user.id) : {};
  const doneIds = (prefix: string) =>
    Object.keys(progress)
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length));

  return (
    <>
      <ReaderMode />
      <div className="dark flex h-dvh flex-col bg-[#080c14] px-3 py-4 text-slate-200 sm:px-5 sm:py-6">
      {/* slim top bar — back to track + context */}
      <div className="mx-auto mb-3 flex max-w-[1700px] items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs">
          <Link
            href="/sql"
            className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            ← SQL track
          </Link>
          <span className="hidden font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400 sm:inline">
            AML/KYC SQL IDE
          </span>
          {!pro && (
            <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
              FREE PREVIEW
            </span>
          )}
        </div>
        <p className="hidden font-mono text-[10px] text-slate-600 md:block">
          SQLite · runs entirely in your browser
        </p>
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-[1700px] flex-1 flex-col">
        <SqlIde
          initialLessonId={sp.lesson}
          initialChallengeId={sp.challenge}
          doneLessons={doneIds("sqlpass:sql-lesson/")}
          doneChallenges={doneIds("sqlpass:sql-challenge/")}
          rankLabel={sqlRank(sqlXpFromProgress(progress)).label}
          pro={pro}
        />
      </div>
      </div>
    </>
  );
}
