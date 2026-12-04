import Link from "next/link";

export interface ToolMenuItem {
  label: string;
  desc: string;
  /** internal path or external URL — omit for locked rows */
  href?: string;
  /** true = usable by free users right now */
  free?: boolean;
}

export interface PrereqNote {
  /** the knowledge you need */
  note: string;
  /** where to practice it */
  practice: string;
  href?: string;
}

export interface ToolMenuConfig {
  icon: string;
  title: string;
  blurb: string;
  /** "starter" = hasn't passed a module check yet; "pro" = paywall stage */
  stage?: "starter" | "pro";
  items: ToolMenuItem[];
  prereqs: PrereqNote[];
  /** free entry point into (or alongside) the tool */
  freeHref: string;
  freeLabel: string;
}

/** Paywall that behaves like a menu — shows what's inside the Pro tool,
 *  the free way to start today, and the prerequisite knowledge worth
 *  building first. */
export default function ProToolMenu({ config }: { config: ToolMenuConfig }) {
  const starter = config.stage === "starter";
  return (
    <div className="rounded-2xl border border-line bg-surface/60 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-xl">
          {config.icon}
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            {starter ? "Free first · Pro tool" : "Pro tool"}
          </p>
          <h3 className="mt-0.5 text-lg font-bold text-ink">{config.title}</h3>
          <p className="mt-1 text-sm leading-6 text-muted">{config.blurb}</p>
        </div>
      </div>

      {/* what's inside */}
      <p className="mt-6 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
        What&apos;s inside
      </p>
      <ul className="mt-2 divide-y divide-line/60 rounded-xl border border-line bg-surface/40">
        {config.items.map((it) => {
          const inner = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-ink">
                  {it.label}
                </span>
                <span className="block text-[11px] leading-5 text-muted">
                  {it.desc}
                </span>
              </span>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                  it.free
                    ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                    : "border-line text-faint"
                }`}
              >
                {it.free ? "Free" : "Pro"}
              </span>
              {it.href && (
                <span className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400">
                  →
                </span>
              )}
            </>
          );
          return (
            <li key={it.label}>
              {it.href ? (
                <Link
                  href={it.href}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2/60"
                >
                  {inner}
                </Link>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3 opacity-70">
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* prerequisite knowledge */}
      <p className="mt-6 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
        Know this first — free ways to practice
      </p>
      <ul className="mt-2 space-y-2">
        {config.prereqs.map((p) => (
          <li
            key={p.note}
            className="flex items-start gap-2.5 rounded-lg border border-line/60 bg-surface/30 px-3 py-2.5"
          >
            <span className="mt-0.5 text-emerald-400">✓</span>
            <span className="min-w-0 flex-1 text-[12px] leading-5 text-body">
              {p.note}
              <span className="block text-[11px] text-muted">
                Practice:{" "}
                {p.href ? (
                  <Link
                    href={p.href}
                    className="font-medium text-emerald-400 hover:underline"
                  >
                    {p.practice} →
                  </Link>
                ) : (
                  p.practice
                )}
              </span>
            </span>
          </li>
        ))}
      </ul>

      {/* CTAs */}
      <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href={config.freeHref}
          className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
        >
          {config.freeLabel} →
        </Link>
        <Link
          href="/pricing#get-pro"
          className="text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          or unlock everything with Pro — ₹999/mo
        </Link>
      </div>
      {starter && (
        <p className="mt-3 text-center text-[11px] text-faint">
          New here? Course reading, chapter checks and the daily challenge are
          free — the upgrade wall appears after your first module check.
        </p>
      )}
    </div>
  );
}
