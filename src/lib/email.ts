// Minimal Resend wrapper — one function, safe no-op when unconfigured.
// Used by the daily digest cron; wire auth/billing hooks through here too.

const API = "https://api.resend.com/emails";

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const from =
    process.env.EMAIL_FROM ??
    "AML/KYC Wiki <alerts@aml-kyc-wiki.vercel.app>";
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, ...opts }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
