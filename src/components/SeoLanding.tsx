import Link from "next/link";
import type { ReactNode } from "react";
import { jsonLdScript } from "@/lib/jsonld";
import ScrollReveal from "@/components/fx/ScrollReveal";

export interface LandingLink {
  href: string;
  label: string;
  note?: string;
}

export interface LandingSection {
  heading: string;
  body?: string;
  links?: LandingLink[];
}

/** Shared layout for SEO pillar pages — consistent hero, link cards, FAQ, CTA. */
export default function SeoLanding({
  eyebrow,
  title,
  sub,
  intro,
  sections,
  faqs,
  cta,
}: {
  eyebrow: string;
  title: string;
  sub: string;
  intro: ReactNode;
  sections: LandingSection[];
  faqs?: { q: string; a: string }[];
  cta?: { label: string; href: string };
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      {faqs && faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            }),
          }}
        />
      )}
      <ScrollReveal>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">{sub}</p>
        <div className="mt-6 space-y-4 leading-7 text-body">{intro}</div>
      </ScrollReveal>

      {sections.map((s) => (
        <ScrollReveal key={s.heading}>
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">{s.heading}</h2>
          {s.body && <p className="mt-3 leading-7 text-muted">{s.body}</p>}
          {s.links && s.links.length > 0 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {s.links.map((l) => (
                <Link
                  key={l.href + l.label}
                  href={l.href}
                  className="group rounded-xl border border-line bg-surface/60 p-4 transition-colors hover:border-emerald-500/40"
                >
                  <p className="text-sm font-semibold text-ink group-hover:text-emerald-400">
                    {l.label} →
                  </p>
                  {l.note && <p className="mt-1 text-xs leading-5 text-muted">{l.note}</p>}
                </Link>
              ))}
            </div>
          )}
        </section>
        </ScrollReveal>
      ))}

      {faqs && faqs.length > 0 && (
        <ScrollReveal>
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">Common questions</h2>
          <div className="mt-5 space-y-4">
            {faqs.map((f) => (
              <div key={f.q} className="rounded-xl border border-line bg-surface/60 p-5">
                <h3 className="text-sm font-bold text-ink">{f.q}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
        </ScrollReveal>
      )}

      {cta && (
        <ScrollReveal>
        <div className="mt-12 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center">
          <p className="text-lg font-bold text-ink">{cta.label}</p>
          <Link
            href={cta.href}
            className="mt-4 inline-block rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-400"
          >
            Start free →
          </Link>
        </div>
        </ScrollReveal>
      )}
    </div>
  );
}
