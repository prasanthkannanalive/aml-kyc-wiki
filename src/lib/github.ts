import crypto from "node:crypto";

// GitHub OAuth (authorization-code flow). Requires GITHUB_CLIENT_ID and
// GITHUB_CLIENT_SECRET env vars. Client ID doubles as the public flag so
// the UI can show/hide the button without exposing the secret.

export function githubEnabled(): boolean {
  return !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
}

export const GH_STATE_COOKIE = "gh_oidc";

export function newState(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function authorizeUrl(origin: string, state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: `${origin}/api/auth/github/callback`,
    scope: "read:user user:email",
    state,
  });
  return `https://github.com/login/oauth/authorize?${params}`;
}

export interface GitHubIdentity {
  id: number;
  login: string;
  name?: string;
  email?: string;
}

async function ghFetch<T>(url: string, token: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "amlkyc-wiki",
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`github_api_${res.status}`);
  return (await res.json()) as T;
}

/** Exchange the callback code for a GitHub identity. */
export async function exchangeCode(code: string): Promise<GitHubIdentity> {
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "amlkyc-wiki",
    },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
    cache: "no-store",
  });
  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    error?: string;
  };
  if (!tokenData.access_token) {
    throw new Error(`github_token_${tokenData.error ?? "failed"}`);
  }
  const token = tokenData.access_token;

  const me = await ghFetch<GitHubIdentity>("https://api.github.com/user", token);

  // user.email is null when the user keeps their address private — the
  // /user/emails endpoint still lists verified addresses.
  let email = me.email?.toLowerCase() ?? "";
  if (!email) {
    try {
      const emails = await ghFetch<
        { email: string; primary: boolean; verified: boolean }[]
      >("https://api.github.com/user/emails", token);
      const pick =
        emails.find((e) => e.primary && e.verified) ??
        emails.find((e) => e.verified);
      email = pick?.email.toLowerCase() ?? "";
    } catch {
      // no email scope access — fall through to synthetic address
    }
  }
  return { ...me, email };
}
