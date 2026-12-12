/* Bot/abuse checks for auth endpoints.
 *
 * Layered defense (all server-side, no external calls unless Turnstile is
 * configured):
 *  1. Honeypot — bots fill every field; the hidden "website" input must be empty.
 *  2. Timing — humans take >1.5s to fill the form; instant POSTs are bots.
 *  3. Turnstile — when TURNSTILE_SECRET is set, a valid Cloudflare Turnstile
 *     token is required (widget renders only when NEXT_PUBLIC_TURNSTILE_SITE_KEY
 *     is also set, so the two always stay in sync).
 */

const MIN_ELAPSED_MS = 1500;
const MAX_ELAPSED_MS = 60 * 60 * 1000;

export function botCheckError(body: {
  honeypot?: unknown;
  elapsed?: unknown;
}): string | null {
  if (typeof body.honeypot === "string" && body.honeypot.trim() !== "") {
    return "Unable to process this request.";
  }
  if (body.elapsed !== undefined) {
    const elapsed = Number(body.elapsed);
    if (
      !Number.isFinite(elapsed) ||
      elapsed < MIN_ELAPSED_MS ||
      elapsed > MAX_ELAPSED_MS
    ) {
      return "Unable to process this request.";
    }
  }
  return null;
}

/** Verify a Cloudflare Turnstile token. No-op (returns true) when
 *  TURNSTILE_SECRET is unset — the feature activates once keys are added. */
export async function verifyTurnstile(
  token: unknown,
  ip: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) return true;
  if (typeof token !== "string" || !token) return false;
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      }
    );
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
