import { NextRequest, NextResponse } from "next/server";
import { attributeReferral, createUser, getUserByEmail, setProUntil, touchLogin } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import {
  GH_STATE_COOKIE,
  exchangeCode,
  githubEnabled,
} from "@/lib/github";

// GitHub OAuth callback — verifies state, exchanges the code, then maps the
// GitHub identity onto our user store by email (one roof: same account as
// email/Google/Logto sign-in) and sets our session cookie.

export async function GET(req: NextRequest) {
  const fail = (reason: string) => {
    return NextResponse.redirect(
      new URL(`/login?error=github&reason=${encodeURIComponent(reason)}`, req.url)
    );
  };
  if (!githubEnabled()) return fail("not_configured");

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const ghError = req.nextUrl.searchParams.get("error");
  if (ghError) return fail(`github_returned_${ghError}`);
  const saved = req.cookies.get(GH_STATE_COOKIE)?.value;
  if (!code || !state || !saved || state !== saved) {
    return fail("state_mismatch");
  }

  try {
    const gh = await exchangeCode(code);

    // No public/verified email → stable synthetic address keyed by the
    // GitHub user id so repeat logins land on the same account.
    const email =
      gh.email || `github.${gh.id}@sso.local`;
    let user = await getUserByEmail(email);
    const nickname = gh.name?.trim() || gh.login || "Explorer";
    if (!user) {
      const { salt, hash } = hashPassword(
        crypto.randomUUID() + crypto.randomUUID()
      );
      user = await createUser({
        email,
        name: nickname,
        salt,
        hash,
      });
      // 7-day reverse trial — full Pro, no card; lapses to free automatically
      await setProUntil(user.id, new Date(Date.now() + 7 * 864e5).toISOString());
      await attributeReferral(user.id, req.cookies.get("aml_ref")?.value);
    }
    await setSessionCookie(user.id);
    await touchLogin(user.id);
    const res = NextResponse.redirect(new URL("/profile?welcome=1", req.url));
    res.cookies.delete(GH_STATE_COOKIE);
    return res;
  } catch (e) {
    return fail(e instanceof Error ? e.message.slice(0, 120) : "exchange_error");
  }
}
