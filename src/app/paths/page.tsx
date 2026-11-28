import type { Metadata } from "next";
import Link from "next/link";
import { LEARNING_PATHS, pathStats } from "@/lib/paths";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "Learning Paths — AML/KYC Wiki",
  description:
    "Role-based and jurisdiction-based learning paths through the AML/KYC courses — AML analyst, fraud analyst, sanctions specialist, crypto compliance, FIU intelligence, trade finance, and country tracks for the US, UK, EU, Canada, India, Singapore, Australia, UAE, Switzerland and Hong Kong.",
};

function fmtHours(mins: number) {
  const h = mins / 60;
  return h >= 10 ? `~${Math.round(h)}h` : `~${h.toFixed(1)}h`;
}

export default function PathsPage() {
  const paths = LEARNING_PATHS.map((p) => ({ ...p, stats: pathStats(p.slug) }));
  const rolePaths = paths.filter((p) => !p.country);
  const countryPaths = paths.filter((p) => p.country);

  const renderGroup = (
    title: string,
    blurb: string,
    list: typeof paths,
    showCountry: boolean
  ) => (
    <section className="mt-12">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-muted">{blurb}</p>
      <div className="mt-5 overflow-hidden rounded-2xl border border-line">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-2/60 text-left text-xs uppercase tracking-wide text-muted">
              <th className="w-10 px-4 py-3.5 font-medium">#</th>
              {showCountry && (
                <th className="hidden px-4 py-3.5 font-medium sm:table-cell">Country</th>
              )}
              <th className="px-4 py-3.5 font-medium">Path</th>
              <th className="hidden px-4 py-3.5 font-medium lg:table-cell">Built for</th>
              <th className="px-4 py-3.5 text-right font-medium">Courses</th>
              <th className="hidden px-4 py-3.5 text-right font-medium md:table-cell">Chapters</th>
              <th className="px-4 py-3.5 text-right font-medium">Est. time</th>
              <th className="w-10 px-4 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {list.map((p, i) => {
              const s = p.stats;
              return (
                <tr
                  key={p.slug}
                  className="group transition-colors hover:bg-surface-2/50"
                >
                  <td className="px-4 py-4">
                    <span className="font-mono text-sm font-bold text-faint group-hover:text-emerald-300">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </td>
                  {showCountry && (
                    <td className="hidden px-4 py-4 sm:table-cell">
                      <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                        {p.country}
                      </span>
                    </td>
                  )}
                  <td className="px-4 py-4">
                    <Link
                      href={`/paths/${p.slug}`}
                      className="font-semibold text-ink hover:text-emerald-300"
                    >
                      {p.title}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                      {p.tagline}
                    </p>
                  </td>
                  <td className="hidden max-w-[220px] px-4 py-4 text-xs leading-5 text-muted lg:table-cell">
                    <span className="line-clamp-2">{p.audience}</span>
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-body">
                    {s?.courses.length ?? "—"}
                  </td>
                  <td className="hidden px-4 py-4 text-right font-mono text-muted md:table-cell">
                    {s?.totalChapters ?? "—"}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-body">
                    {s ? fmtHours(s.totalMins) : "—"}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      href={`/paths/${p.slug}`}
                      className="text-faint transition-colors group-hover:text-emerald-300"
                      aria-label={`Open ${p.title}`}
                    >
                      →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="paths" />
      <h1 className="text-3xl font-bold tracking-tight">Learning Paths</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Not sure where to start? Each path sequences the courses in the order a
        working analyst actually learns them — finish every course and unlock a
        path certificate alongside the per-course credentials.
      </p>

      {renderGroup(
        "Role paths",
        "Job-shaped sequences — pick the one matching the role you're targeting.",
        rolePaths,
        false
      )}
      {renderGroup(
        "Jurisdiction paths",
        "Country tracks — the same core courses framed to each market's law, FIU and filing regime.",
        countryPaths,
        true
      )}
    </div>
  );
}
