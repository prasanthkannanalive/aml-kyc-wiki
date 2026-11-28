import { NextRequest, NextResponse } from "next/server";
import { buildAuthorizeRequest, logtoEnabled } from "@/lib/logto";

// Starts the Logto OIDC flow: sets a short-lived state cookie and redirects
// to the Logto sign-in page.

const COOKIE = "logto_oidc";

export async function GET(req: NextRequest) {
  if (!logtoEnabled()) {
    return NextResponse.redirect(new URL("/login?error=logto", req.url));
  }
  // Optional ?scope=openid fallback — used when Logto rejects richer scopes.
  const scopeParam = req.nextUrl.searchParams.get("scope");
  const scope =
    scopeParam && /^[a-zA-Z0-9:_.\- ]{1,100}$/.test(scopeParam)
      ? scopeParam
      : undefined;
  const { url, cookieValue } = buildAuthorizeRequest(req.nextUrl.origin, scope);
  const res = NextResponse.redirect(url);
  res.cookies.set(COOKIE, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
    path: "/",
  });
  return res;
}
