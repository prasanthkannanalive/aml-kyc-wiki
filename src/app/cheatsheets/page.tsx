import type { Metadata } from "next";
import Link from "next/link";
import { CHEAT_SHEETS } from "@/lib/cheatsheets";
import CheatStudyDeck from "@/components/CheatStudyDeck";

export const metadata: Metadata = {
  title: "Cheat Sheets — Quick Recap of Every Course & Tool",
  description:
    "One-page quick recaps for every AML/KYC course — key distinctions, numbers that matter, traps to remember — plus a practice toolkit reference for the sandbox, labs and exams.",
};

export default function CheatSheetsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Quick review
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Cheat sheets
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        The 30-second version of each course — the distinctions interviewers
        probe, the numbers that matter, and the traps that fail candidates.
        Print any sheet or keep it open before a quiz, exam or shift.
      </p>

      <div className="mt-10 space-y-10">
        {CHEAT_SHEETS.map((s, si) => {
          const [, textAccent] = s.accent.split(" ");
          // "border-sky-400/40" → "bg-sky-400" for the accent bar
          const barColor = `bg-${s.accent.split(" ")[0].replace(/^border-/, "").replace("/40", "")}`;
          return (
            <section
              key={s.slug}
              className="overflow-hidden rounded-2xl border border-line bg-surface/40"
            >
              {/* sheet header — like a document title bar */}
              <div className="relative border-b border-line/70 bg-surface-2/50 px-6 py-5">
                <div className={`absolute inset-y-0 left-0 w-1.5 ${barColor}`} />
                <div className="flex flex-wrap items-start justify-between gap-3 pl-3">
                  <div>
                    <p
                      className={`font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${textAccent}`}
                    >
                      Cheat sheet {String(si + 1).padStart(2, "0")} ·{" "}
                      {s.sections.length} panels
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight text-ink">
                      {s.title}
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      {s.subtitle}
                    </p>
                  </div>
                  <Link
                    href={s.href}
                    className="rounded-lg border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
                  >
                    {s.cta} →
                  </Link>
                </div>
              </div>

              {/* sheet body — graph-paper grid with aligned label/detail rows */}
              <div className="grid gap-px bg-line/40 md:grid-cols-2">
                {s.sections.map((sec, sci) => (
                  <div
                    key={sec.title}
                    className="bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:22px_22px] p-5"
                  >
                    <h3 className="flex items-center gap-2">
                      <span
                        className={`font-mono text-[10px] font-bold ${textAccent}`}
                      >
                        {String.fromCharCode(65 + sci)}
                      </span>
                      <span
                        className={`font-mono text-[10px] font-bold uppercase tracking-widest ${textAccent}`}
                      >
                        {sec.title}
                      </span>
                    </h3>
                    <dl className="mt-3">
                      {sec.rows.map((r) => (
                        <div
                          key={r.k}
                          className="flex gap-3 border-b border-line/30 py-2 last:border-b-0"
                        >
                          <dt className="w-24 shrink-0 pt-px font-mono text-[10px] font-bold uppercase leading-4 tracking-wide text-faint sm:w-28">
                            {r.k}
                          </dt>
                          <dd className="text-[13px] leading-5 text-body">
                            {r.v}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>

              <div className="border-t border-line/70 px-6 py-4">
                <CheatStudyDeck sections={s.sections} />
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-muted">
        Cheat sheets distil the courses — they don&apos;t replace them.{" "}
        <Link href="/walkthrough" className="text-emerald-400 hover:underline">
          Take the walkthrough
        </Link>{" "}
        if you&apos;re new here.{" "}
        <Link href="/typologies" className="text-emerald-400 hover:underline">
          Typologies cheat sheet →
        </Link>{" "}
        ·{" "}
        <Link href="/banking" className="text-emerald-400 hover:underline">
          Banking &amp; exams →
        </Link>
      </p>
    </div>
  );
}
