import { NextRequest, NextResponse } from "next/server";
import { attributeReferral, createUser, getUserByEmail, setProUntil, touchLogin, updateUserName } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { exchangeCode, logtoEnabled } from "@/lib/logto";

// Logto OIDC callback — verifies state, exchanges the code, then maps the
// Logto identity onto our user store by email (one roof: same account as
// email/Google sign-in) and sets our session cookie.

const COOKIE = "logto_oidc";

export async function GET(req: NextRequest) {
  const fail = (reason: string) => {
    console.error(`[logto-callback] ${reason}`);
    return NextResponse.redirect(
      new URL(`/login?error=logto&reason=${encodeURIComponent(reason)}`, req.url)
    );
  };
  if (!logtoEnabled()) return fail("not_configured");

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const logtoError = req.nextUrl.searchParams.get("error");
  // App doesn't allow profile/email scopes — silently retry with openid only.
  if (logtoError === "invalid_scope") {
    return NextResponse.redirect(new URL("/api/auth/logto?scope=openid", req.url));
  }
  if (logtoError) return fail(`logto_returned_${logtoError}`);
  const saved = req.cookies.get(COOKIE)?.value;
  if (!code || !state || !saved) return fail("missing_params_or_cookie");

  const [savedState, , verifier] = saved.split(".");
  if (state !== savedState || !verifier) return fail("state_mismatch");

  try {
    const me = await exchangeCode(req.nextUrl.origin, code, verifier);
    if (!me?.sub) return fail("no_sub_in_profile");

    // openid-only apps return no email — derive a stable synthetic address
    // from the Logto sub so repeat logins map to the same account.
    const email =
      me.email?.toLowerCase() ??
      `logto.${me.sub.replace(/[^a-zA-Z0-9]/g, "")}@sso.local`;
    let user = await getUserByEmail(email);
    // Friendly nickname: real name from Logto if present, else a clean
    // "Explorer" default — never the raw logto.<sub> string.
    const nickname = me.name?.trim() || "Explorer";
    if (!user) {
      const { salt, hash } = hashPassword(crypto.randomUUID() + crypto.randomUUID());
      user = await createUser({
        email,
        name: nickname,
        salt,
        hash,
      });
      // 7-day reverse trial — full Pro, no card; lapses to free automatically
      await setProUntil(user.id, new Date(Date.now() + 7 * 864e5).toISOString());
      await attributeReferral(user.id, req.cookies.get("aml_ref")?.value);
    } else if (
      user.name === email.split("@")[0] ||
      user.name.startsWith("logto.")
    ) {
      // upgrade legacy auto-generated names to the friendly default
      user = (await updateUserName(user.id, nickname)) ?? user;
    }
    await setSessionCookie(user.id);
    await touchLogin(user.id);
    const res = NextResponse.redirect(new URL("/profile?welcome=1", req.url));
    res.cookies.delete(COOKIE);
    return res;
  } catch (e) {
    return fail(e instanceof Error ? e.message.slice(0, 120) : "exchange_error");
  }
}
