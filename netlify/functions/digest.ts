// Netlify scheduled function — replacement for the Vercel cron in
// vercel.json ("0 2 * * *" → GET /api/cron/digest).
// It just invokes the Next.js route on the deployed site with the
// CRON_SECRET bearer token, so all digest/drip logic stays in one place.
// Requires env vars: CRON_SECRET (shared with the site), and either
// URL (Netlify provides automatically) or NEXT_PUBLIC_SITE_URL.

interface Config {
  schedule: string;
}

export const config: Config = {
  schedule: "0 2 * * *",
};

async function handler() {
  const base =
    process.env.URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "https://aml-kyc-wiki.vercel.app";
  const secret = process.env.CRON_SECRET;

  const res = await fetch(`${base}/api/cron/digest`, {
    headers: secret ? { authorization: `Bearer ${secret}` } : {},
  });
  const body = await res.text();

  if (!res.ok) {
    throw new Error(`digest cron failed: ${res.status} ${body.slice(0, 200)}`);
  }
  console.log(`digest cron OK: ${body.slice(0, 300)}`);
}

export default handler;
