import type { Metadata } from "next";
import Link from "next/link";
import CryptoRiskSpotter from "@/components/CryptoRiskSpotter";
import { CRYPTO_RISK_CATEGORIES, SEVERITY_ORDER } from "@/lib/crypto-risk";

export const metadata: Metadata = {
  title: "Crypto Risk Categories — Virtual Asset ML/TF Reference",
  description:
    "Every major virtual-asset money-laundering and terrorist-financing risk category — sanctions exposure, mixers, darknet markets, ransomware, scams, theft, privacy coins, unhosted wallets, mule networks — with the red flags analysts actually screen for. Distilled from FATF guidance.",
};

const SEV_STYLE: Record<string, string> = {
  Critical: "bg-rose-400/15 text-rose-300",
  High: "bg-amber-400/15 text-amber-300",
  Elevated: "bg-sky-400/15 text-sky-300",
  Informational: "bg-zinc-400/15 text-zinc-300",
};

export default function CryptoRiskPage() {
  const grouped = SEVERITY_ORDER.map((sev) => ({
    sev,
    items: CRYPTO_RISK_CATEGORIES.filter((c) => c.severity === sev),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Virtual assets
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Crypto risk categories
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        The risk taxonomy behind every chain-analytics score — what each
        category means, how the typology actually works on-chain, and the
        specific red flags screening systems flag. Distilled from FATF
        red-flag guidance and VASP risk-based approach documents.
      </p>

      <div className="mt-6 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-5 py-4">
        <p className="text-sm leading-6 text-emerald-100/90">
          <span className="font-semibold text-emerald-300">How to read this:</span>{" "}
          severity reflects both the regulatory consequence (sanctions exposure
          is strict-liability) and the signal strength in chain analytics.
          A single red flag is never enough — suspicion requires convergence
          of indicators with no logical business explanation, exactly as FATF
          frames it.
        </p>
      </div>

      <div className="mt-10">
        <CryptoRiskSpotter />
      </div>

      <div className="mt-10 space-y-10">
        {grouped.map((g) => (
          <section key={g.sev}>
            <h2 className="flex items-center gap-3 text-lg font-bold text-ink">
              {g.sev} risk
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${SEV_STYLE[g.sev]}`}>
                {g.items.length}
              </span>
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {g.items.map((c) => (
                <article
                  key={c.slug}
                  className="rounded-2xl border border-line bg-surface/60 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-ink">{c.name}</h3>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${SEV_STYLE[c.severity]}`}>
                      {c.severity}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted">{c.blurb}</p>
                  <p className="mt-3 text-[13px] leading-6 text-body">{c.howItWorks}</p>
                  <div className="mt-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                      Red flags
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {c.redFlags.map((f, i) => (
                        <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-3 rounded-lg border border-line bg-surface/40 px-3 py-2.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                      Analyst note
                    </span>
                    <p className="mt-1 text-[13px] leading-5 text-muted">{c.analystNote}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-line bg-surface/60 p-6">
        <h2 className="text-lg font-bold text-ink">Go deeper</h2>
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <Link href="/courses/virtual-asset-compliance" className="rounded-lg border border-line px-4 py-3 text-muted transition-colors hover:border-emerald-400/40 hover:text-ink">
            <span className="font-medium text-emerald-400">Virtual Asset Compliance course</span>
            <span className="mt-0.5 block text-[13px]">— the full VASP programme: Travel Rule, chain analytics, investigations</span>
          </Link>
          <Link href="/typologies" className="rounded-lg border border-line px-4 py-3 text-muted transition-colors hover:border-emerald-400/40 hover:text-ink">
            <span className="font-medium text-emerald-400">Typologies cheat sheet</span>
            <span className="mt-0.5 block text-[13px]">— crypto peel chains, privacy coins, trade-based crypto and more</span>
          </Link>
          <Link href="/research/travel-rule-vasp-guide" className="rounded-lg border border-line px-4 py-3 text-muted transition-colors hover:border-emerald-400/40 hover:text-ink">
            <span className="font-medium text-emerald-400">The Travel Rule, explained</span>
            <span className="mt-0.5 block text-[13px]">— FATF Rec 16 applied to VASPs, thresholds and compliance gaps</span>
          </Link>
          <Link href="/research/mixer-detection-chain-analytics" className="rounded-lg border border-line px-4 py-3 text-muted transition-colors hover:border-emerald-400/40 hover:text-ink">
            <span className="font-medium text-emerald-400">Mixer detection in practice</span>
            <span className="mt-0.5 block text-[13px]">— how chain analytics actually catches tumbling services</span>
          </Link>
        </div>
      </div>

      <p className="mt-6 text-xs leading-5 text-faint">
        Sources: FATF (2020) Virtual Assets Red Flag Indicators of Money
        Laundering and Terrorist Financing; FATF (2021) Updated Guidance: A
        Risk-Based Approach to Virtual Assets and VASPs. Educational
        distillation — always verify against current FATF standards and your
        jurisdiction&apos;s implementation.
      </p>
    </div>
  );
}
