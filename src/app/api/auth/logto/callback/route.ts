import { NextRequest, NextResponse } from "next/server";
import { createUser, getUserByEmail } from "@/lib/db";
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
  if (logtoError) return fail(`logto_returned_${logtoError}`);
  const saved = req.cookies.get(COOKIE)?.value;
  if (!code || !state || !saved) return fail("missing_params_or_cookie");

  const [savedState, , verifier] = saved.split(".");
  if (state !== savedState || !verifier) return fail("state_mismatch");

  try {
    const me = await exchangeCode(req.nextUrl.origin, code, verifier);
    if (!me?.email) return fail("no_email_in_profile");

    const email = me.email.toLowerCase();
    let user = await getUserByEmail(email);
    if (!user) {
      const { salt, hash } = hashPassword(crypto.randomUUID() + crypto.randomUUID());
      user = await createUser({
        email,
        name: me.name?.trim() || email.split("@")[0],
        salt,
        hash,
      });
    }
    await setSessionCookie(user.id);
    const res = NextResponse.redirect(new URL("/profile", req.url));
    res.cookies.delete(COOKIE);
    return res;
  } catch (e) {
    return fail(e instanceof Error ? e.message.slice(0, 120) : "exchange_error");
  }
}
