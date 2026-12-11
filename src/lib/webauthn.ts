import crypto from "node:crypto";

/**
 * Passkey (WebAuthn) config + challenge cookie helpers.
 * RP ID defaults to the site hostname; override with WEBAUTHN_RP_ID for
 * exotic deploys. Challenges ride in a short-lived HMAC-signed cookie so
 * the flow stays stateless.
 */

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";

export const rpID =
  process.env.WEBAUTHN_RP_ID ?? new URL(SITE).hostname;

/** Local dev hits the API on localhost — use "localhost" as RP ID there. */
export function rpIDFor(host?: string | null): string {
  if (host === "localhost" || host === "127.0.0.1") return "localhost";
  return rpID;
}
export const rpName = "AML/KYC Wiki";
export const expectedOrigins = [...new Set([SITE, "http://localhost:3000"])];

const SECRET =
  process.env.AUTH_SECRET ??
  "amlkyc-wiki-dev-secret-change-me-in-production";
export const PK_COOKIE = "aml_pk";
const PK_TTL_MS = 5 * 60 * 1000;

function b64url(buf: Buffer | string): string {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

interface PkPayload {
  /** "reg" | "auth" */
  t: string;
  /** base64url challenge */
  c: string;
  /** userId for registration flows */
  u?: string;
  /** expiry (epoch ms) */
  e: number;
}

export function makePkCookie(t: "reg" | "auth", challenge: string, userId?: string): string {
  const payload: PkPayload = { t, c: challenge, u: userId, e: Date.now() + PK_TTL_MS };
  const body = b64url(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

export function readPkCookie(token?: string | null): PkPayload | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(
      Buffer.from(body.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString()
    ) as PkPayload;
    if (!p.c || p.e < Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}
