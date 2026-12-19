import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * club.amlkyc.wiki — the community club subdomain.
 * The root path serves the forum board; every other path falls through to
 * the main site so club members can still reach courses, labs and pricing.
 *
 * *.netlify.app deploy/preview URLs serve the same pages as amlkyc.wiki —
 * mark them noindex so Google doesn't treat them as duplicates.
 */
export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";

  if (host.endsWith(".netlify.app")) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (host.startsWith("club.") && request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/forum";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  // all pages; skip API routes, Next internals and files with an extension
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
