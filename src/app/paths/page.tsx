import type { Metadata } from "next";
import Link from "next/link";
import { LEARNING_PATHS } from "@/lib/paths";
import { getJurisdictionProfile } from "@/lib/jurisdiction";
import ViewTracker from "@/components/ViewTracker";

export const metadata: Metadata = {
  title: "AML Learning Paths — Role & Jurisdiction Course Tracks",
  description:
    "Role-based and jurisdiction-based learning paths through the AML/KYC courses — AML analyst, fraud analyst, sanctions specialist, crypto compliance, FIU intelligence, trade finance, and country tracks for the US, UK, EU, Canada, India, Singapore, Australia, UAE, Switzerland and Hong Kong.",
};

/** Acronym → full form, shown as a tooltip on the Regulatory chips. */
const REG_FULL: Record<string, string> = {
  PMLA: "Prevention of Money Laundering Act, 2002 (India)",
  "FIU-IND": "Financial Intelligence Unit – India",
  SEBI: "Securities and Exchange Board of India",
  BSA: "Bank Secrecy Act, 1970 (US)",
  FinCEN: "Financial Crimes Enforcement Network (US Treasury)",
  OFAC: "Office of Foreign Assets Control (US Treasury)",
  MLR: "Money Laundering Regulations 2017 (UK)",
  OFSI: "Office of Financial Sanctions Implementation (UK)",
  NCA: "National Crime Agency (UK)",
  AMLD: "EU Anti-Money Laundering Directives (6th)",
  goAML: "goAML — the global AML reporting platform",
  AMLA: "EU Anti-Money Laundering Authority",
  PCMLTFA: "Proceeds of Crime (Money Laundering) & Terrorist Financing Act (Canada)",
  FINTRAC: "Financial Transactions and Reports Analysis Centre (Canada)",
  MAS: "Monetary Authority of Singapore",
  TTFCA: "Terrorism (Suppression of Financing) Act (Singapore)",
  "AML/CTF Act": "Anti-Money Laundering & Counter-Terrorism Financing Act 2006 (Australia)",
  AUSTRAC: "Australian Transaction Reports and Analysis Centre",
  "Federal AML": "UAE Federal AML Law",
  CBUAE: "Central Bank of the UAE",
  AMLO: "Anti-Money Laundering Ordinance",
  FINMA: "Swiss Financial Market Supervisory Authority",
  MROS: "Money Laundering Reporting Office Switzerland",
  HKMA: "Hong Kong Monetary Authority",
  JFIU: "Joint Financial Intelligence Unit (Hong Kong)",
};

/** "India Compliance (PMLA / FIU-IND / SEBI)" → { title: "India Compliance", reg: "PMLA · FIU-IND · SEBI" } */
function splitRegulatory(title: string) {
  const m = title.match(/\(([^)]+)\)\s*$/);
  if (!m) return { title, reg: null as string | null };
  return {
    title: title.slice(0, m.index).trim(),
    reg: m[1].split("/").map((s) => s.trim()).join(" · "),
  };
}

export default function PathsPage() {
  const paths = LEARNING_PATHS;
  const rolePaths = paths.filter((p) => !p.country);
  const countryPaths = paths.filter((p) => p.country);

  const renderGroup = (
    title: string,
    blurb: string,
    list: typeof paths,
    jurisdiction: boolean
  ) => (
    <section className="mt-12">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-muted">{blurb}</p>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[1100px] text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-2/60 text-left text-xs uppercase tracking-wide text-muted">
              <th className="w-10 px-4 py-3.5 font-medium">#</th>
              {jurisdiction && (
                <th className="px-4 py-3.5 font-medium">Country</th>
              )}
              <th className="px-4 py-3.5 font-medium">Path</th>
              {jurisdiction && (
                <th className="px-4 py-3.5 font-medium">Regulatory</th>
              )}
              <th className="px-4 py-3.5 font-medium">Key points</th>
              {jurisdiction && (
                <th className="px-4 py-3.5 font-medium">Who&apos;s hiring</th>
              )}
              <th className="px-4 py-3.5 font-medium">Built for</th>
              <th className="w-10 px-4 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {list.map((p, i) => {
              const { title: cleanTitle, reg } = jurisdiction
                ? splitRegulatory(p.title)
                : { title: p.title, reg: null };
              const jur = jurisdiction && p.country
                ? getJurisdictionProfile(p.country)
                : null;
              return (
                <tr
                  key={p.slug}
                  className="group align-top transition-colors hover:bg-surface-2/50"
                >
                  <td className="px-4 py-4">
                    <span className="font-mono text-sm font-bold text-faint group-hover:text-emerald-300">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </td>
                  {jurisdiction && (
                    <td className="px-4 py-4">
                      <span className="whitespace-nowrap rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                        {p.country}
                      </span>
                    </td>
                  )}
                  <td className="px-4 py-4">
                    <Link
                      href={`/paths/${p.slug}`}
                      className="font-semibold text-ink hover:text-emerald-300"
                    >
                      {cleanTitle}
                    </Link>
                    <p className="mt-1 max-w-[280px] text-xs leading-5 text-muted">
                      {p.tagline}
                    </p>
                  </td>
                  {jurisdiction && (
                    <td className="px-4 py-4">
                      {reg ? (
                        <div className="flex max-w-[180px] flex-wrap gap-1">
                          {reg.split(" · ").map((r) => (
                            <Link
                              key={r}
                              href="/regulators"
                              title={REG_FULL[r] ?? r}
                              className="cursor-help rounded border border-sky-400/25 bg-sky-400/5 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300 transition-colors hover:border-sky-400/60 hover:bg-sky-400/15"
                            >
                              {r}
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-faint">—</span>
                      )}
                    </td>
                  )}
                  <td className="px-4 py-4">
                    <ul className="max-w-[240px] space-y-1">
                      {p.keyPoints.map((k) => (
                        <li key={k} className="flex gap-1.5 text-xs leading-5 text-body">
                          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                          {k}
                        </li>
                      ))}
                    </ul>
                  </td>
                  {jurisdiction && (
                    <td className="px-4 py-4">
                      {jur ? (
                        <ul className="max-w-[230px] space-y-1">
                          {jur.employers.map((e) => (
                            <li key={e} className="flex gap-1.5 text-xs leading-5 text-body">
                              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                              {e}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-xs text-faint">—</span>
                      )}
                    </td>
                  )}
                  <td className="px-4 py-4">
                    <p className="max-w-[240px] text-xs leading-5 text-muted">
                      {p.audience}
                    </p>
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
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <ViewTracker type="search" id="paths" />
      <h1 className="text-3xl font-bold tracking-tight">Learning Paths</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Not sure where to start? Each path sequences the courses in the order a
        working analyst actually learns them — finish every course and unlock a
        path certificate alongside the per-course credentials.
      </p>

      <Link
        href="/quick-start"
        className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-emerald-400/40 bg-gradient-to-r from-emerald-400/10 via-transparent to-transparent p-5 transition-colors hover:border-emerald-400/60"
      >
        <div>
          <p className="text-sm font-bold text-ink">
            ⚡ Brand new? Try the 90-Minute Quick Start
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            Six curated chapters + a 10-question assessment → verifiable
            foundations certificate. No prerequisites.
          </p>
        </div>
        <span className="shrink-0 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-emerald-950">
          Start free →
        </span>
      </Link>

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
      {/* jurisdiction column legend */}
      <div className="mt-4 rounded-xl border border-line bg-surface/40 px-4 py-3 text-xs leading-5 text-muted">
        <span className="font-semibold text-body">How to read this table — </span>
        <span className="text-sky-300">Country</span> picks the market;{" "}
        <span className="text-sky-300">Regulatory</span> chips are that market&apos;s core law, FIU and supervisor;{" "}
        <span className="text-emerald-300">Key points</span> are the differentiators vs other tracks;{" "}
        <span className="text-body">Who&apos;s hiring</span> lists the employer types that actually staff AML roles there, and{" "}
        <span className="text-body">Built for</span> describes the target audience and credential pairings. Open a row for the full breakdown — process phases with deadlines, regulators &amp; timing, and in-demand roles.
      </div>
    </div>
  );
}
