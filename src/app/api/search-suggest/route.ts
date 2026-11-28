import { NextResponse } from "next/server";
import { buildSearchItems } from "@/lib/search-index";
import type { SearchItem } from "@/components/SearchBrowser";

export const dynamic = "force-dynamic";

/** Live search suggestions — same scoring as the /search results page. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.toLowerCase().trim() ?? "";
  if (q.length < 2) return NextResponse.json({ results: [] });

  const terms = q.split(/\s+/).filter(Boolean);
  const results = buildSearchItems()
    .map((item) => {
      const hay = `${item.title} ${item.subtitle} ${item.text}`.toLowerCase();
      const score = terms.reduce(
        (s, t) =>
          s +
          (item.title.toLowerCase().includes(t) ? 3 : 0) +
          (hay.includes(t) ? 1 : 0),
        0
      );
      return { item, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r): SearchItem => r.item);

  return NextResponse.json({ results });
}
