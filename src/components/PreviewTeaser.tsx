import Link from "next/link";

const MAX_NAMES = 3;

/** Preview-end teaser — names the specific locked cases a free user
 *  would unlock next, instead of a generic "upgrade" line. */
export function PreviewTeaser({
  total,
  unit = "cases",
  names = [],
  href = "/pricing#get-pro",
  cta = "Unlock with Pro",
}: {
  total: number;
  unit?: string;
  names?: string[];
  href?: string;
  cta?: string;
}) {
  const shown = names.filter(Boolean).slice(0, MAX_NAMES);
  const rest = names.length - shown.length;
  return (
    <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/5 px-4 py-3 text-center">
      <p className="text-sm font-semibold text-emerald-200">
        Free preview — Pro unlocks all {total} {unit}
      </p>
      {shown.length > 0 && (
        <p className="mt-1.5 text-xs leading-5 text-zinc-400">
          Up next:{" "}
          {shown.map((n, i) => (
            <span key={i}>
              {i > 0 && <span className="text-zinc-600"> · </span>}
              <span className="font-medium text-zinc-200">{n}</span>
            </span>
          ))}
          {rest > 0 && <span className="text-zinc-500"> +{rest} more</span>}
        </p>
      )}
      <Link
        href={href}
        className="mt-2.5 inline-block rounded-lg bg-emerald-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
      >
        {cta} →
      </Link>
    </div>
  );
}
