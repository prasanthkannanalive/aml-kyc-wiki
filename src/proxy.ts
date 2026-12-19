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

  // game.amlkyc.wiki — alias lives on this site, but the game platform owns
  // the experience: send visitors to amlkyc-game with Game mode preselected.
  if (host.split(".")[0] === "game") {
    const url = new URL("https://amlkyc-game.netlify.app");
    url.pathname = request.nextUrl.pathname;
    url.search = request.nextUrl.search;
    if (url.pathname === "/" && !url.searchParams.has("mode")) {
      url.searchParams.set("mode", "game");
    }
    return NextResponse.redirect(url, 301);
  }

  if (host.startsWith("club.") && request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/forum";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  // all pages and public files (game.* must catch /hq.html etc.);
  // skip API routes and Next internals
  matcher: ["/((?!api/|_next/).*)"],
};
