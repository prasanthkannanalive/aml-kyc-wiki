import { NextRequest, NextResponse } from "next/server";
import { hitRateLimit, recordPageView } from "@/lib/db";

/** POST /api/pv — lightweight first-party page-view beacon.
 *  Body: { path, ref?, utm? } — records daily aggregates for the admin
 *  dashboard. No PII beyond coarse geo/UA-derived device bucket. */
export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
    const rl = await hitRateLimit(`pv:${ip}`, 240, 60);
    if (!rl.allowed) return NextResponse.json({ ok: false }, { status: 429 });

    const body = await req.json().catch(() => ({}));
    const path = typeof body.path === "string" ? body.path.slice(0, 200) : "";
    if (!path.startsWith("/")) return NextResponse.json({ ok: false }, { status: 400 });

    // skip static assets / api noise
    if (/\.(png|jpe?g|svg|ico|webp|css|js|woff2?|mp4)(\?|$)/i.test(path)) {
      return NextResponse.json({ ok: true });
    }

    const fields = [`page|${path}`];

    // referrer host
    let refHost = "";
    try {
      const ref =
        typeof body.ref === "string" ? body.ref : req.headers.get("referer") ?? "";
      if (ref) {
        const u = new URL(ref, "https://amlkyc.wiki");
        if (!u.hostname.endsWith("amlkyc.wiki")) refHost = u.hostname.slice(0, 80);
      }
    } catch {}
    if (refHost) fields.push(`ref|${refHost}`);
    else fields.push("ref|direct");

    // UTM campaign
    if (body.utm && typeof body.utm === "object") {
      const u = body.utm as Record<string, unknown>;
      const parts = [u.source, u.medium, u.campaign]
        .map((v) => (typeof v === "string" ? v.slice(0, 40) : ""))
        .filter(Boolean);
      if (parts.length) fields.push(`utm|${parts.join("/")}`);
    }

    // coarse geo from CDN/platform headers
    const country =
      req.headers.get("x-nf-geo-country") ??
      req.headers.get("x-vercel-ip-country") ??
      req.headers.get("cf-ipcountry") ??
      req.headers.get("x-country-code") ??
      "";
    if (/^[A-Z]{2}$/.test(country)) fields.push(`geo|${country}`);

    // device bucket from user-agent
    const ua = req.headers.get("user-agent") ?? "";
    const dev = /bot|crawl|spider|slurp|headless/i.test(ua)
      ? "bot"
      : /ipad|tablet/i.test(ua)
        ? "tablet"
        : /mobi|iphone|android/i.test(ua)
          ? "mobile"
          : "desktop";
    fields.push(`dev|${dev}`);

    await recordPageView(fields);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
