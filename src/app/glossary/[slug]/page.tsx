import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TERM_PAGES, getTermPage, relatedTerms } from "@/lib/glossary-terms";
import ViewTracker from "@/components/ViewTracker";
import { jsonLdScript } from "@/lib/jsonld";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";

export function generateStaticParams() {
  return TERM_PAGES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const term = getTermPage(slug);
  if (!term) return {};
  const title = `${term.term} — Meaning & Definition`;
  const description =
    term.definition.length > 155
      ? `${term.definition.slice(0, 152)}…`
      : term.definition;
  return {
    title,
    description,
    alternates: { canonical: `/glossary/${term.slug}` },
    openGraph: { title, description },
  };
}

export default async function TermPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const term = getTermPage(slug);
  if (!term) notFound();

  const related = relatedTerms(term);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "DefinedTerm",
      name: term.term,
      description: term.definition,
      inDefinedTermSet: `${siteUrl}/glossary`,
      url: `${siteUrl}/glossary/${term.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Glossary", item: `${siteUrl}/glossary` },
        { "@type": "ListItem", position: 3, name: term.term, item: `${siteUrl}/glossary/${term.slug}` },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      {jsonLd.map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(ld) }}
        />
      ))}
      <ViewTracker type="glossary" id={term.slug} />

      <nav className="font-mono text-xs text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span className="mx-1.5 text-faint">/</span>
        <Link href="/glossary" className="hover:text-ink">Glossary</Link>
        <span className="mx-1.5 text-faint">/</span>
        <span className="text-ink">{term.term}</span>
      </nav>

      <div className="mt-6">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          {term.group}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          {term.term}
        </h1>
        <p className="mt-5 text-lg leading-8 text-body">{term.definition}</p>
      </div>

      <div className="mt-10 rounded-xl border border-line bg-surface/50 p-5">
        <p className="text-sm leading-6 text-muted">
          See how {term.term} is used in practice across the{" "}
          <Link href="/courses" className="text-emerald-400 hover:underline">
            AML/KYC courses
          </Link>
          , the{" "}
          <Link href="/labs" className="text-emerald-400 hover:underline">
            hands-on labs
          </Link>{" "}
          and the full{" "}
          <Link href="/glossary" className="text-emerald-400 hover:underline">
            compliance glossary
          </Link>
          .
        </p>
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
            Related terms
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/glossary/${r.slug}`}
                className="rounded-full border border-line bg-surface/60 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-emerald-400/50 hover:text-ink"
              >
                {r.term}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
