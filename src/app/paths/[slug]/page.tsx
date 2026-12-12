import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEARNING_PATHS, pathStats } from "@/lib/paths";
import { COUNTRY_AML } from "@/lib/banking";
import { getJurisdictionProfile, getRoleProfile } from "@/lib/jurisdiction";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import PathCertificate from "@/components/PathCertificate";
import ViewTracker from "@/components/ViewTracker";
import { jsonLdScript } from "@/lib/jsonld";

export function generateStaticParams() {
  return LEARNING_PATHS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = LEARNING_PATHS.find((x) => x.slug === slug);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
  return p
    ? {
        title: `${p.title} — Learning Path`,
        description: p.tagline,
        alternates: { canonical: `${siteUrl}/paths/${p.slug}` },
      }
    : {};
}

const fmtMins = (m: number) => (m >= 60 ? `~${Math.round(m / 60)}h` : `~${m}m`);

export default async function PathPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const stats = pathStats(slug);
  if (!stats) notFound();
  const { path, courses, totalMins, totalChapters } = stats;

  const user = await getSessionUser();
  const progress = user ? await getProgress(user.id) : {};
  const aml = path.country ? COUNTRY_AML.find((c) => c.country === path.country) : null;
  const jur = path.country ? getJurisdictionProfile(path.country) : null;
  const roleDeep = !path.country ? getRoleProfile(path.slug) : null;
  const deep = jur ?? roleDeep;
  const isJurisdiction = !!path.country;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: path.title,
    description: path.tagline,
    itemListElement: courses.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${c.title} (${c.code})`,
      url: `${siteUrl}/courses/${c.slug}`,
    })),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id={`path-${slug}`} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <nav className="text-sm text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/paths" className="hover:text-ink">Learning Paths</Link>
        <span className="mx-2">/</span>
        <span className="text-body">{path.title}</span>
      </nav>

      <h1 className="mt-6 text-3xl font-bold tracking-tight">{path.title}</h1>
      <p className="mt-3 max-w-2xl text-muted">{path.tagline}</p>
      <p className="mt-2 text-xs text-faint">For: {path.audience}</p>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span>{courses.length} courses</span>
        <span>·</span>
        <span>{totalChapters} chapters</span>
        <span>·</span>
        <span>~{Math.round(totalMins / 60)} hours total</span>
      </div>

      {/* jurisdiction regulatory stack */}
      {aml && (
        <div className="mt-6 rounded-xl border border-sky-400/30 bg-sky-400/5 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-sky-300">
            {aml.country} regulatory stack
          </h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Core law", aml.law],
              ["Financial intelligence unit", aml.fiu],
              ["Supervisor", aml.supervisor],
              ["Filing rule", aml.filing],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[10px] font-semibold uppercase tracking-widest text-muted">{k}</dt>
                <dd className="mt-1 text-xs leading-5 text-body">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[11px] text-faint">
            Step-by-step filing walkthrough:{" "}
            <Link href="/filing" className="text-sky-300 hover:underline">
              /filing
            </Link>{" "}
            · full framework:{" "}
            <Link href="/regulators" className="text-sky-300 hover:underline">
              /regulators
            </Link>
          </p>
        </div>
      )}

      {/* deep-dive: process, bodies, employers, roles */}
      {deep && (
        <>
          <h2 className="mt-10 text-xl font-bold tracking-tight">
            {isJurisdiction ? `How the process flows in ${path.country}` : `How the work flows — ${path.title}`}
          </h2>
          <p className="mt-1 text-sm text-muted">
            The lifecycle a compliance team actually runs — onboarding through
            examination — with the timing each step runs on.
          </p>
          <ol className="mt-5 space-y-0">
            {deep.phases.map((ph, i) => (
              <li key={ph.step} className="relative flex gap-4 pb-6 last:pb-0">
                {i < deep.phases.length - 1 && (
                  <span className="absolute left-[15px] top-9 h-[calc(100%-2.25rem)] w-px bg-line" />
                )}
                <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 font-mono text-xs font-bold text-emerald-300">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 rounded-xl border border-line bg-surface/50 px-4 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold text-ink">{ph.step}</h3>
                    {ph.timing && (
                      <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                        {ph.timing}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted">{ph.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <h2 className="mt-10 text-xl font-bold tracking-tight">
            {isJurisdiction ? "Regulatory bodies & timing" : "Key bodies & frameworks"}
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-2/60 text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 font-medium">Body</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Timing / deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {deep.bodies.map((b) => (
                  <tr key={b.name} className="align-top transition-colors hover:bg-surface-2/50">
                    <td className="px-4 py-3.5 font-semibold text-ink">{b.name}</td>
                    <td className="px-4 py-3.5 text-xs leading-5 text-muted">{b.role}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[10px] font-semibold text-body">
                        {b.timing}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-10 text-xl font-bold tracking-tight">
            {isJurisdiction ? `Who hires for this in ${path.country}` : `Who hires for ${path.title}`}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {deep.employers.map((e) => (
              <span
                key={e}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-body"
              >
                {e}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-faint">
            Roles below reflect recurring demand on job boards — responsibilities
            are typical of the title in this market.
          </p>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-2/60 text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Key responsibilities</th>
                  <th className="px-4 py-3 font-medium">Typical employers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {deep.roles.map((r) => (
                  <tr key={r.title} className="align-top transition-colors hover:bg-surface-2/50">
                    <td className="px-4 py-3.5 font-semibold text-ink">{r.title}</td>
                    <td className="px-4 py-3.5 text-xs leading-5 text-muted">{r.responsibilities}</td>
                    <td className="px-4 py-3.5 text-xs leading-5 text-body">{r.employers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* how to read this track */}
      {deep && (
        <div className="mt-10 rounded-2xl border border-line bg-surface/40 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted">
            How to read this track
          </h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              isJurisdiction
                ? ["Regulatory stack", "The market's core law, its FIU (where suspicions are filed) and its supervisor (who examines firms). Everything else on the page hangs off these three."]
                : ["The discipline", "What this role actually does day-to-day — the alert lifecycle, filing duties and the standards (FATF and national regimes) it operates under."],
              [isJurisdiction ? "How the process flows" : "How the work flows", "The real lifecycle a compliance team runs — from onboarding CDD through monitoring, alert investigation and SAR/STR filing to regulatory examination. Each step shows its deadline so you learn the timing, not just the theory."],
              [isJurisdiction ? "Regulatory bodies & timing" : "Key bodies & frameworks", "Every body that touches the workflow — FIU, supervisor, enforcement, free-zone regulators — with what it does and when it acts (filing deadlines, exam cycles, blocking rules)."],
              ["Who's hiring", isJurisdiction ? "The employer types that actually employ AML staff in this market — banks, fintechs, VASPs, consultancies — so you know where this knowledge gets used." : "The employer types that hire for this discipline — banks, platforms, FIUs, consultancies — so you know where this knowledge gets used."],
              ["Roles table", "Recurring job titles with their day-to-day responsibilities and typical employers — use it to aim your applications and interviews."],
              ["Course sequence", "The courses this path sequences, ordered foundations-first. The discipline content above is what differentiates this track — the courses are the shared craft."],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-line/60 bg-surface/50 px-3.5 py-2.5">
                <dt className="text-xs font-semibold text-ink">{k}</dt>
                <dd className="mt-0.5 text-[11px] leading-4.5 text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* ordered courses */}
      <div className="mt-8 space-y-3">
        {courses.map((c, i) => {
          const done = Object.keys(progress).filter(
            (k) => k.startsWith(`done:${c.slug}/`) || k === `done:${c.slug}`
          ).length;
          const pct = c.chapters ? Math.min(100, Math.round((done / c.chapters) * 100)) : 0;
          return (
            <Link
              key={c.slug}
              href={`/courses/${c.slug}`}
              className="group flex items-center gap-4 rounded-xl border border-line bg-surface/50 p-4 transition-colors hover:border-emerald-400/40"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 font-mono text-sm font-bold text-emerald-300">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                    {c.code}
                  </span>
                  <h2 className="truncate text-sm font-bold text-ink group-hover:text-emerald-300">
                    {c.title}
                  </h2>
                </div>
                <p className="mt-0.5 text-[11px] text-muted">
                  {c.chapters} chapters · {fmtMins(c.mins)}
                  {user && pct > 0 && ` · ${pct}% complete`}
                </p>
                {user && pct > 0 && (
                  <div className="mt-1.5 h-1 w-full max-w-xs overflow-hidden rounded-full bg-line/60">
                    <div className="h-full rounded-full bg-emerald-400" style={{ width: `${pct}%` }} />
                  </div>
                )}
              </div>
              <span className="shrink-0 text-xs font-medium text-muted group-hover:text-emerald-300">
                {pct === 100 ? "Review →" : pct > 0 ? "Continue →" : "Start →"}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="rounded-xl border border-line bg-surface/40 p-5 text-sm leading-6 text-muted">
          <h3 className="font-semibold text-ink">How this path works</h3>
          <p className="mt-2">
            Courses are ordered the way the discipline builds — foundations
            first, applied judgment last. You can take them in any order, but
            the sequence is deliberate. Each course ends with module quizzes,
            a final exam and a verifiable certificate; pass every final exam on
            this path and a path certificate unlocks below.
          </p>
          <p className="mt-3 text-xs text-faint">
            Progress shown is for signed-in members; guest progress is tracked in
            your browser per course.
          </p>
        </div>
        <PathCertificate
          pathTitle={path.title}
          courses={courses.map((c) => ({ slug: c.slug, title: c.title, code: c.code }))}
          totalChapters={totalChapters}
        />
      </div>
    </div>
  );
}
