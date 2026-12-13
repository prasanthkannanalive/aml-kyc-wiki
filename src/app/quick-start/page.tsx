import Link from "next/link";
import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import { readChapterBody, estimateMins } from "@/lib/chapters";
import {
  QUICK_START_COURSE,
  QUICK_START_QUIZ,
  QUICK_START_QUIZ_KEY,
  QUICK_START_STEPS,
} from "@/lib/quick-start";
import ModuleQuiz from "@/components/ModuleQuiz";
import QuickStartCertButton from "@/components/QuickStartCertButton";

export const metadata: Metadata = {
  title: "90-Minute Quick Start — Free AML/KYC Foundations + Certificate",
  description:
    "Go from zero to a verifiable AML/KYC foundations certificate in about 90 minutes: six curated chapters on risk-based compliance, KYC/CDD, structuring, funnel accounts and SARs, then a 10-question assessment.",
};

export const dynamic = "force-dynamic";

export default async function QuickStartPage() {
  const user = await getSessionUser();
  const progress = user ? await getProgress(user.id) : {};
  const passed = !!progress["passed:quick-start"];

  const steps = QUICK_START_STEPS.map((s) => {
    const body = readChapterBody(QUICK_START_COURSE, s.num);
    return {
      ...s,
      mins: body ? estimateMins(body) : 0,
      done: !!progress[`chapter:${QUICK_START_COURSE}/${s.num}`],
    };
  });
  const totalMins = steps.reduce((n, s) => n + s.mins, 0);
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Quick Start · ~{Math.round(totalMins / 5) * 5 + 15} minutes
      </p>
      <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">
        AML/KYC foundations in 90 minutes
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Six curated chapters from the{" "}
        <Link
          href={`/courses/${QUICK_START_COURSE}`}
          className="font-medium text-emerald-400 hover:underline"
        >
          KYC/CDD &amp; Transaction Monitoring course
        </Link>
        , then a 10-question assessment. Pass and you get a verifiable
        certificate at <span className="font-mono">amlkyc.wiki/verify/…</span>{" "}
        you can share with employers.
      </p>

      {/* Progress */}
      <div className="mt-8 rounded-2xl border border-line bg-surface/50 p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-ink">
            {doneCount}/{steps.length} chapters read
            {passed ? " · assessment passed" : ""}
          </span>
          <span className="text-xs text-muted">
            {passed ? "Certificate ready to claim ↓" : "Work top to bottom"}
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all"
            style={{
              width: `${Math.round(((doneCount + (passed ? 1 : 0)) / (steps.length + 1)) * 100)}%`,
            }}
          />
        </div>
      </div>

      {/* Steps */}
      <ol className="mt-6 space-y-3">
        {steps.map((s, i) => (
          <li key={s.num}>
            <Link
              href={`/courses/${QUICK_START_COURSE}/chapters/${s.num}`}
              className={`flex items-center gap-4 rounded-xl border p-4 transition-colors ${
                s.done
                  ? "border-emerald-400/30 bg-emerald-400/5"
                  : "border-line bg-surface/50 hover:border-emerald-400/30"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  s.done
                    ? "bg-emerald-400/20 text-emerald-300"
                    : "bg-surface-2 text-muted"
                }`}
              >
                {s.done ? "✓" : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">
                  {s.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted">
                  {s.blurb}
                </span>
              </span>
              <span className="shrink-0 text-xs text-muted">
                {s.mins} min{user ? "" : " · sign-in to track"}
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {/* Assessment */}
      <div className="mt-10">
        <h2 className="text-xl font-bold text-ink">Final assessment</h2>
        <p className="mt-1 text-sm text-muted">
          10 questions · pass at {Math.ceil(QUICK_START_QUIZ.length * 0.7)}/10
          correct · about 10 minutes. Your score is verified server-side.
        </p>
        <div className="mt-4">
          <ModuleQuiz
            moduleTitle="Quick Start final assessment"
            questions={QUICK_START_QUIZ}
            trackId="quickstart/final"
          />
        </div>
      </div>

      {/* Certificate */}
      <div className="mt-10 rounded-2xl border border-amber-300/30 bg-amber-300/5 p-6">
        <h2 className="text-lg font-bold text-ink">Your certificate</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Passing the assessment unlocks a verifiable
          &ldquo;AML/KYC Quick Start — Foundations&rdquo; certificate with a
          public verification URL and a skills list for recruiters.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {user ? (
            passed ? (
              <QuickStartCertButton />
            ) : (
              <span className="text-xs text-muted">
                Pass the assessment above to claim it.
              </span>
            )
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
              >
                Sign in to save progress
              </Link>
              <Link
                href="/signup"
                className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-body transition-colors hover:border-emerald-400/40"
              >
                Create free account
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Upsell */}
      <div className="mt-6 rounded-2xl border border-line bg-surface/50 p-6">
        <h2 className="text-lg font-bold text-ink">
          Ready for the full certification track?
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          The Quick Start covers the foundations. The{" "}
          <Link
            href={`/courses/${QUICK_START_COURSE}`}
            className="font-medium text-emerald-400 hover:underline"
          >
            Certified KYC/CDD &amp; Transaction Monitoring Analyst
          </Link>{" "}
          course goes deeper — 37 chapters across risk rating, entity
          verification, PEPs, investigations and SAR filing — with module
          checks, a final exam and a professional certificate.
        </p>
        <Link
          href={`/courses/${QUICK_START_COURSE}`}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Continue to the full course →
        </Link>
      </div>

      <p className="mt-8 text-xs leading-5 text-muted">
        The Quick Start certificate is a course-completion credential issued by
        AML/KYC Wiki — not an external accreditation or government licence.
      </p>
    </div>
  );
}
