import type { Metadata } from "next";
import Link from "next/link";
import DocStudio from "@/components/DocStudio";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Doc Studio — Interactive Regulatory Document Study",
  description:
    "Turn FATF recommendations, FinCEN SAR guidance, FIU-IND VDA rules and Wolfsberg monitoring standards into interactive lessons — distilled sections, checkpoint quizzes and progress tracking instead of raw PDFs.",
};

export default function DocStudioPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="doc-studio" />
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Interactive study
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Doc Studio</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        The primary-source documents behind this knowledge base, rebuilt for
        studying: each regulatory PDF is distilled into tight sections you
        read, then a checkpoint quiz proves you absorbed it. The full PDF
        stays one click away as reference — but you&apos;ll learn faster from
        the interactive version.
      </p>
      <div className="mt-8">
        <DocStudio />
      </div>
      <p className="mt-8 text-center text-xs text-muted">
        Want the raw documents instead?{" "}
        <Link href="/library" className="text-emerald-400 hover:underline">
          Document Library →
        </Link>{" "}
        ·{" "}
        <Link href="/cheatsheets" className="text-emerald-400 hover:underline">
          Cheat sheets →
        </Link>
      </p>
    </div>
  );
}
