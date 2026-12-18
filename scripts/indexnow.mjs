// Submit sitemap URLs to IndexNow (Bing, Yandex, Seznam, Naver...).
// Usage: node scripts/indexnow.mjs [--dry-run]
const KEY = "4ba01ece30325284e89af2537a577147";
const HOST = "amlkyc.wiki";
const BASE = `https://${HOST}`;
const DRY = process.argv.includes("--dry-run");

const xml = await fetch(`${BASE}/sitemap.xml`).then((r) => r.text());
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`sitemap URLs: ${urls.length}`);

const keyLocation = `${BASE}/${KEY}.txt`;
for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000);
  const body = {
    host: HOST,
    key: KEY,
    keyLocation,
    urlList: batch,
  };
  if (DRY) {
    console.log(`would submit ${batch.length} urls (batch ${i / 10000 + 1})`);
    continue;
  }
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  console.log(`batch ${i / 10000 + 1}: HTTP ${res.status}`);
}
