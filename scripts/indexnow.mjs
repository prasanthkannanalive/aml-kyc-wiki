// IndexNow ping — notifies Bing (and IndexNow-partner engines) of all
// sitemap URLs after each production deploy. Runs as `postbuild` on
// Netlify only; safe to run manually with INDEXNOW_FORCE=1.

const HOST = "amlkyc.wiki";
const KEY = "e7171d16d5f21bc8da222b9139367031";
const SITEMAP = `https://${HOST}/sitemap.xml`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

if (!process.env.NETLIFY && !process.env.INDEXNOW_FORCE) {
  process.exit(0);
}

async function main() {
  const res = await fetch(SITEMAP);
  if (!res.ok) throw new Error(`sitemap fetch failed: ${res.status}`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (urls.length === 0) throw new Error("no URLs found in sitemap");

  const body = {
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: urls,
  };

  const ping = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });

  console.log(
    `[indexnow] submitted ${urls.length} URLs — HTTP ${ping.status}`
  );
}

main().catch((e) => {
  console.error("[indexnow] failed:", e.message);
  process.exit(0); // never fail the build over a ping
});
