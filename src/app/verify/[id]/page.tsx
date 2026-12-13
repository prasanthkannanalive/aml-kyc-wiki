import Link from "next/link";
import type { Metadata } from "next";
import { getCert } from "@/lib/db";
import { getCourse } from "@/lib/content";

export const metadata: Metadata = {
  title: "Verify Certificate — AML/KYC Wiki",
  description: "Verify an AML/KYC Wiki course-completion certificate.",
};

export const dynamic = "force-dynamic";

export default async function VerifyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cert = await getCert(id.toUpperCase());
  const skills = cert
    ? cert.courseSlug === "quick-start"
      ? [
          "AML/CFT risk-based fundamentals",
          "KYC/CDD & enhanced due diligence",
          "Structuring & smurfing detection",
          "Funnel-account alert triage",
          "SAR/STR narrative fundamentals",
        ]
      : cert.courseSlug === "sql-track"
      ? [
          "SQL querying for transaction monitoring",
          "Alert-volume analysis & threshold tuning",
          "Customer risk profiling",
          "Financial-crime data exploration",
        ]
      : (getCourse(cert.courseSlug)?.outcomes ?? []).slice(0, 5)
    : [];

  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      {cert ? (
        <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 via-transparent to-transparent p-8 text-center sm:p-12">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Certificate of completion
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink sm:text-3xl">
            {cert.courseTitle}
          </h1>
          <p className="mt-1 font-mono text-sm text-muted">{cert.code}</p>

          <div className="mx-auto mt-8 max-w-md rounded-xl border border-line bg-surface/60 p-6">
            <p className="text-xs uppercase tracking-wider text-muted">
              Awarded to the learner who passed the final assessment
            </p>
            <p className="mt-3 break-all font-mono text-lg font-bold text-ink">
              {cert.id}
            </p>
            <div className="mt-4 flex items-center justify-center gap-6 text-xs text-muted">
              <span>
                Issued{" "}
                {new Date(cert.issuedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>

          {skills.length > 0 && (
            <div className="mx-auto mt-6 max-w-md rounded-xl border border-line bg-surface/60 p-4 text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Skills demonstrated
              </p>
              <ul className="mt-2 space-y-1.5">
                {skills.map((s) => (
                  <li key={s} className="flex items-start gap-2 text-xs leading-5 text-body">
                    <span className="mt-0.5 text-emerald-400">✓</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/5 px-4 py-3">
            <span className="text-emerald-400">✓</span>
            <p className="text-xs text-emerald-300">
              Verified — this certificate was issued by AML/KYC Wiki and the
              record matches our registry.
            </p>
          </div>

          <p className="mx-auto mt-6 max-w-md text-xs leading-5 text-muted">
            This is a course-completion credential issued by this knowledge
            base. It is not an external accreditation or government licence.
          </p>

          <div className="mx-auto mt-6 max-w-md">
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki"}/verify/${cert.id}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#0A66C2]/50 bg-[#0A66C2]/10 px-4 py-2 text-xs font-semibold text-[#4da3ff] transition-colors hover:bg-[#0A66C2]/20"
            >
              Share on LinkedIn — add to Licenses &amp; Certifications
            </a>
          </div>

          <div className="mx-auto mt-8 max-w-md rounded-xl border border-line bg-surface/60 p-4 text-left">
            <p className="text-xs font-semibold text-ink">
              Embed this badge on your site or portfolio
            </p>
            <p className="mt-1 text-[11px] leading-4 text-muted">
              Paste this HTML anywhere — it links back to your verified
              certificate:
            </p>
            <code className="mt-2 block overflow-x-auto rounded-lg bg-surface-2 p-3 font-mono text-[10px] leading-4 text-emerald-300">
              {`<a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki"}/verify/${cert.id}" target="_blank" rel="noopener"><img src="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki"}/icon.svg" width="16" height="16" alt="AML/KYC Wiki" style="vertical-align:middle"> Verified AML/KYC Wiki certificate</a>`}
            </code>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-red-400/30 bg-red-400/5 p-10 text-center">
          <p className="text-4xl">✕</p>
          <h1 className="mt-3 text-xl font-bold text-ink">
            Certificate not found
          </h1>
          <p className="mt-2 text-sm text-muted">
            No certificate with ID <span className="font-mono">{id}</span> exists
            in our registry. Check the ID and try again.
          </p>
        </div>
      )}

      <div className="mt-8 text-center">
        <Link
          href="/courses"
          className="text-sm font-medium text-emerald-400 underline-offset-2 hover:underline"
        >
          Browse courses →
        </Link>
      </div>
    </div>
  );
}
