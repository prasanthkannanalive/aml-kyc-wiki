import type { Metadata } from "next";
import Link from "next/link";
import { glossary } from "@/lib/content";
import { termSlug } from "@/lib/glossary-terms";
import ViewTracker from "@/components/ViewTracker";
import { jsonLdScript } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "AML/KYC Glossary — Compliance Terms Defined",
  description:
    "Plain-language definitions of AML, KYC, CDD, EDD, STR, PEP, UBO and the vocabulary of financial-crime compliance.",
};

export default function GlossaryPage() {
  const groups = glossary.reduce<Record<string, typeof glossary>>((acc, t) => {
    (acc[t.category] ??= []).push(t);
    return acc;
  }, {});

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: "AML/KYC Wiki Glossary",
    description:
      "Plain-language definitions of AML, KYC, CDD, EDD, STR, PEP, UBO and the vocabulary of financial-crime compliance.",
    url: `${siteUrl}/glossary`,
    hasDefinedTerm: glossary.map((t) => ({
      "@type": "DefinedTerm",
      name: t.term,
      description: t.definition,
      inDefinedTermSet: `${siteUrl}/glossary`,
    })),
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <ViewTracker type="glossary" id="all" />
      <h1 className="text-3xl font-bold tracking-tight">Glossary</h1>
      <p className="mt-3 max-w-2xl text-muted">
        The working vocabulary of AML, KYC and financial-crime compliance —
        defined plainly, the way the courses use it.
      </p>

      <div className="mt-10 space-y-10">
        {Object.entries(groups).map(([cat, terms]) => (
          <section key={cat}>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
              {cat}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {terms.map((t) => (
                <Link
                  key={t.term}
                  href={`/glossary/${termSlug(t.term)}`}
                  className="block rounded-xl border border-line bg-surface/50 p-4 transition-colors hover:border-emerald-400/50"
                >
                  <span className="block font-mono text-sm font-semibold text-ink">
                    {t.term}
                  </span>
                  <span className="mt-1.5 block text-sm leading-6 text-muted">
                    {t.definition}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
