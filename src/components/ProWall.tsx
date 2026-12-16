import Link from "next/link";
import TrackEvent from "@/components/TrackEvent";

/** The upgrade wall shown to non-Pro users who have already tried free content. */
export function ProWall({
  tool,
  blurb,
}: {
  tool: string;
  blurb: string;
}) {
  return (
    <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-8 text-center">
      <TrackEvent type="paywall" id={tool} />
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/15 text-xl">
        🔒
      </div>
      <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
        Pro tool
      </p>
      <h3 className="mt-1 text-lg font-bold text-ink">{tool}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{blurb}</p>
      <div className="mx-auto mt-4 flex max-w-lg flex-wrap items-center justify-center gap-1.5">
        {[
          ["🚨", "TM console", "/tm-console"],
          ["🧩", "Capstone", "/capstone"],
          ["🎯", "200 drills", "/drills"],
          ["📝", "SAR writer", "/sar-writer"],
          ["💻", "SQL IDE", "/sql/ide"],
          ["🧪", "Cert mocks", "/cert-mocks"],
        ].map(([icon, label, href]) => (
          <Link
            key={href}
            href={href}
            className="rounded-full border border-line bg-surface/60 px-2.5 py-1 text-[10px] font-medium text-muted transition-colors hover:border-emerald-400/40 hover:text-ink"
          >
            {icon} {label}
          </Link>
        ))}
      </div>
      <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/pricing#get-pro"
          className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          Unlock with Pro — ₹999/mo
        </Link>
        <span className="text-xs text-faint">
          The first module of every course and the daily challenge stay free
        </span>
      </div>
    </div>
  );
}

/**
 * Shown to signed-in users who have not yet completed any free content.
 * The paywall only appears after they have tried the free course —
 * this points them at it instead of asking for money up front.
 */
export function StarterWall({ tool }: { tool: string }) {
  return (
    <div className="rounded-2xl border border-zinc-400/20 bg-zinc-400/5 p-8 text-center">
      <TrackEvent type="paywall" id={`starter:${tool}`} />
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-400/15 text-xl">
        📖
      </div>
      <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
        Free first
      </p>
      <h3 className="mt-1 text-lg font-bold text-ink">{tool} is a Pro tool</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
        The first module of every course and the daily challenge are free —
        start there and Pro unlocks the full programmes and every scored tool.
      </p>
      <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/courses"
          className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          Start the free course →
        </Link>
        <Link
          href="/sandbox"
          className="text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          or try the free alert sandbox
        </Link>
      </div>
    </div>
  );
}
