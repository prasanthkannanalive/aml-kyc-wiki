import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/* Live remote compliance openings — pulled from free public job APIs
 * (Remotive + RemoteOK, no key required), filtered to AML/KYC/financial-
 * crime keywords. India-specific reqs stay in the curated feed; this
 * endpoint covers the remote/global layer. */

export interface LiveJob {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  postedAt: string;
  source: "remotive" | "remoteok" | "jobicy";
  tags: string[];
}

const KEYWORDS =
  /\b(aml|kyc|kyb|financial crime|compliance|transaction monitoring|sanctions|investigations?|fraud|counterpart(y|ies)|risk operations|risk analyst|regulatory|grc|governance|internal audit|legal counsel|policy)\b/i;

const HARD_EXCLUDE =
  /\b(engineer|developer|software|data scien|machine learning|designer|marketing|sales|nurse|teacher|driver|chef|warehouse|construction|copywriter|content creator|wordpress|patient care|service desk|office assistant|inside sales)\b/i;

async function fetchJson(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, {
    headers: { "User-Agent": "aml-kyc-wiki/1.0", ...headers },
    signal: AbortSignal.timeout(12000),
    next: { revalidate: 1800 },
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

async function remotive(): Promise<LiveJob[]> {
  const searches = [
    "compliance",
    "financial crime",
    "kyc",
    "risk analyst",
    "regulatory",
    "fraud",
    "grc",
  ];
  const out: LiveJob[] = [];
  for (const s of searches) {
    try {
      const data = await fetchJson(
        `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(s)}&limit=25`
      );
      for (const j of data.jobs ?? []) {
        const hay = `${j.title} ${j.tags?.join(" ") ?? ""} ${j.category ?? ""}`;
        if (!KEYWORDS.test(hay) || HARD_EXCLUDE.test(j.title)) continue;
        out.push({
          id: `rv-${j.id}`,
          title: j.title,
          company: j.company_name,
          location: j.candidate_required_location || "Remote",
          url: j.url,
          postedAt: j.publication_date?.slice(0, 10) ?? "",
          source: "remotive",
          tags: (j.tags ?? []).slice(0, 6),
        });
      }
    } catch {}
  }
  return out;
}

async function jobicy(): Promise<LiveJob[]> {
  const tags = ["compliance", "legal", "risk", "fraud", "kyc"];
  const out: LiveJob[] = [];
  for (const tag of tags) {
    try {
      const data = await fetchJson(
        `https://jobicy.com/api/v2/remote-jobs?count=50&tag=${tag}`
      );
      for (const j of data.jobs ?? []) {
        const hay = `${j.jobTitle ?? ""} ${j.jobIndustry ?? ""} ${j.jobType ?? ""} ${(j.jobDescription ?? "").slice(0, 400)}`;
        if (!KEYWORDS.test(hay) || HARD_EXCLUDE.test(j.jobTitle ?? "")) continue;
        out.push({
          id: `jy-${j.id}`,
          title: j.jobTitle,
          company: j.companyName,
          location: j.jobGeo || "Remote",
          url: j.url,
          postedAt: (j.pubDate ?? "").slice(0, 10),
          source: "jobicy",
          tags: [tag, j.jobIndustry, j.jobType].filter(Boolean).slice(0, 6),
        });
      }
    } catch {}
  }
  return out;
}

async function remoteok(): Promise<LiveJob[]> {
  try {
    const data = await fetchJson("https://remoteok.com/api");
    if (!Array.isArray(data)) return [];
    const out: LiveJob[] = [];
    for (const j of data.slice(1)) {
      // j[0] is API metadata, not a job
      const hay = `${j.position ?? ""} ${j.tags?.join(" ") ?? ""}`;
      if (!KEYWORDS.test(hay) || HARD_EXCLUDE.test(j.position ?? "")) continue;
      out.push({
        id: `ro-${j.id}`,
        title: j.position,
        company: j.company,
        location: j.location || "Remote",
        url: j.url || `https://remoteok.com/remote-jobs/${j.id}`,
        postedAt: j.date ? new Date(j.date * 1000).toISOString().slice(0, 10) : "",
        source: "remoteok",
        tags: (j.tags ?? []).slice(0, 6),
      });
    }
    return out;
  } catch {
    return [];
  }
}

export async function GET() {
  const [rv, ro, jy] = await Promise.all([remotive(), remoteok(), jobicy()]);
  // dedupe by normalized title+company, newest first
  const seen = new Set<string>();
  const jobs = [...jy, ...rv, ...ro]
    .filter((j) => {
      const k = `${j.title}|${j.company}`.toLowerCase().replace(/[^a-z0-9]+/g, "");
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
    .slice(0, 40);
  return NextResponse.json({ jobs, fetchedAt: new Date().toISOString() });
}
