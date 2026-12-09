import type { Metadata } from "next";
import { Suspense } from "react";
import { buildSearchItems } from "@/lib/search-index";
import SearchBrowser, { type SearchItem } from "@/components/SearchBrowser";
import SearchBox from "@/components/SearchBox";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the AML/KYC knowledge base — courses, chapters, interview questions and glossary terms.",
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  const items = buildSearchItems();

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Search the Knowledge Base</h1>
      <p className="mt-2 text-sm text-muted">
        {items.length} entries — courses, chapters, interview questions, glossary terms.
      </p>
      <div className="mt-6">
        <SearchBox
          items={items}
          placeholder="Search — try 'hawala', 'EDD', 'sanctions', 'STR'…"
        />
      </div>
      <div className="mt-8">
        <Suspense>
          <SearchBrowser items={items} />
        </Suspense>
      </div>
    </div>
  );
}
