import { NextRequest, NextResponse } from "next/server";
import {
  GH_STATE_COOKIE,
  authorizeUrl,
  githubEnabled,
  newState,
} from "@/lib/github";

// Starts the GitHub OAuth flow: state cookie + redirect to GitHub.

export async function GET(req: NextRequest) {
  if (!githubEnabled()) {
    return NextResponse.redirect(new URL("/login?error=github", req.url));
  }
  const state = newState();
  const res = NextResponse.redirect(authorizeUrl(req.nextUrl.origin, state));
  res.cookies.set(GH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
    path: "/",
  });
  return res;
}
