import { glossary } from "./content";
import { EXTRA_TERMS } from "./extra-terms";

export interface TermPage {
  slug: string;
  term: string;
  definition: string;
  /** Display grouping — glossary category or extra-term kind. */
  group: string;
}

export function termSlug(term: string): string {
  return term
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Unified, deduped-by-slug list powering /glossary/[slug] programmatic pages.
export const TERM_PAGES: TermPage[] = (() => {
  const seen = new Set<string>();
  const out: TermPage[] = [];
  for (const g of glossary) {
    const slug = termSlug(g.term);
    if (seen.has(slug)) continue;
    seen.add(slug);
    out.push({ slug, term: g.term, definition: g.definition, group: g.category });
  }
  for (const t of EXTRA_TERMS) {
    const slug = termSlug(t.term);
    if (seen.has(slug)) continue;
    seen.add(slug);
    out.push({ slug, term: t.term, definition: t.def, group: t.kind === "acronym" ? "Acronyms" : "Terms" });
  }
  return out;
})();

const BY_SLUG = new Map(TERM_PAGES.map((t) => [t.slug, t]));

export function getTermPage(slug: string): TermPage | undefined {
  return BY_SLUG.get(slug);
}

export function relatedTerms(term: TermPage, limit = 8): TermPage[] {
  return TERM_PAGES.filter((t) => t.slug !== term.slug && t.group === term.group).slice(0, limit);
}
