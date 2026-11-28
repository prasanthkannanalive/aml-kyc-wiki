import crypto from "node:crypto";

// Logto OIDC helpers — plain fetch, no SDK dependency.
// Env: LOGTO_ENDPOINT (https://xxx.logto.app), LOGTO_APP_ID, LOGTO_APP_SECRET (confidential apps),
//      optional LOGTO_APP_TYPE=spa for public PKCE-only clients.

export function logtoEnabled() {
  return !!(process.env.LOGTO_ENDPOINT && process.env.LOGTO_APP_ID);
}

const ENDPOINT = () => process.env.LOGTO_ENDPOINT!.replace(/\/$/, "");
const APP_ID = () => process.env.LOGTO_APP_ID!;
const APP_SECRET = () => process.env.LOGTO_APP_SECRET;
// Scopes the Logto app is allowed to request — some apps only permit `openid`.
// LOGTO_SCOPE env overrides; the callback auto-retries with "openid" on
// invalid_scope, so the default can stay rich.
const SCOPE = () => process.env.LOGTO_SCOPE ?? "openid profile email";

export function redirectUri(origin: string) {
  return `${origin}/api/auth/logto/callback`;
}

function b64url(buf: Buffer | string) {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export interface LogtoAuthRequest {
  url: string;
  cookieValue: string; // state|nonce|verifier packed for the callback cookie
}

export function buildAuthorizeRequest(
  origin: string,
  scope: string = SCOPE()
): LogtoAuthRequest {
  const state = b64url(crypto.randomBytes(24));
  const nonce = b64url(crypto.randomBytes(24));
  const verifier = b64url(crypto.randomBytes(48));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());

  const params = new URLSearchParams({
    client_id: APP_ID(),
    redirect_uri: redirectUri(origin),
    response_type: "code",
    scope,
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  return {
    url: `${ENDPOINT()}/oidc/auth?${params.toString()}`,
    cookieValue: `${state}.${nonce}.${verifier}`,
  };
}

export interface LogtoUser {
  sub: string;
  email?: string;
  name?: string;
}

async function tokenRequest(
  origin: string,
  code: string,
  verifier: string,
  withSecret: boolean
): Promise<Response> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri(origin),
    client_id: APP_ID(),
    code_verifier: verifier,
  });
  if (withSecret && APP_SECRET()) body.set("client_secret", APP_SECRET()!);
  return fetch(`${ENDPOINT()}/oidc/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
}

export async function exchangeCode(
  origin: string,
  code: string,
  verifier: string
): Promise<LogtoUser | null> {
  // Confidential apps need client_secret; SPA/public apps reject it. Try with
  // the secret first, then retry without if the token endpoint refuses.
  let tokenRes = await tokenRequest(origin, code, verifier, true);
  if (!tokenRes.ok && APP_SECRET()) {
    tokenRes = await tokenRequest(origin, code, verifier, false);
  }
  if (!tokenRes.ok) {
    const detail = await tokenRes.text().catch(() => "");
    throw new Error(`logto token exchange failed (${tokenRes.status}): ${detail.slice(0, 300)}`);
  }
  const tokens = (await tokenRes.json()) as { access_token?: string };
  if (!tokens.access_token) throw new Error("logto token response missing access_token");

  const meRes = await fetch(`${ENDPOINT()}/oidc/me`, {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
    cache: "no-store",
  });
  if (!meRes.ok) {
    const detail = await meRes.text().catch(() => "");
    throw new Error(`logto /oidc/me failed (${meRes.status}): ${detail.slice(0, 300)}`);
  }
  const me = (await meRes.json()) as LogtoUser;
  if (!me.sub) throw new Error("logto /oidc/me missing sub");
  return me;
}
