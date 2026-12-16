import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * club.amlkyc.wiki — the community club subdomain.
 * The root path serves the forum board; every other path falls through to
 * the main site so club members can still reach courses, labs and pricing.
 */
export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (host.startsWith("club.") && request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/forum";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
