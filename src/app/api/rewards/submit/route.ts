import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { addShareSubmission, getShareSubmissions, hitRateLimit } from "@/lib/db";

const PLATFORMS: Record<string, RegExp> = {
  instagram: /(^|\.)instagram\.com$/,
  telegram: /(^|\.)t\.me$|(^|\.)telegram\.me$/,
  whatsapp: /(^|\.)wa\.me$|(^|\.)whatsapp\.com$/,
  x: /(^|\.)twitter\.com$|(^|\.)x\.com$/,
  linkedin: /(^|\.)linkedin\.com$/,
  youtube: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/,
  other: /^/,
};

// POST { platform, url, note? } — submit a social post for reward review.
// Admin approves in /admin-akw → a one-time code is minted, emailed and pushed.
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    }
    const rl = await hitRateLimit(`share:${user.id}`, 5, 86400);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Daily submission limit reached — try again tomorrow." },
        { status: 429 }
      );
    }
    const { platform, url, note } = (await req.json().catch(() => ({}))) as {
      platform?: string;
      url?: string;
      note?: string;
    };
    const pf = (platform ?? "").toLowerCase();
    if (!PLATFORMS[pf]) {
      return NextResponse.json({ ok: false, error: "Pick a platform." }, { status: 400 });
    }
    let parsed: URL;
    try {
      parsed = new URL(url ?? "");
    } catch {
      return NextResponse.json({ ok: false, error: "Paste a valid post link." }, { status: 400 });
    }
    if (parsed.protocol !== "https:" || !PLATFORMS[pf].test(parsed.hostname)) {
      return NextResponse.json(
        { ok: false, error: "The link doesn't look like a post on that platform." },
        { status: 400 }
      );
    }
    // one pending submission per user at a time keeps the review queue clean
    const existing = await getShareSubmissions();
    if (existing.some((s) => s.userId === user.id && s.status === "pending")) {
      return NextResponse.json(
        { ok: false, error: "You already have a post under review." },
        { status: 429 }
      );
    }
    await addShareSubmission({
      userId: user.id,
      email: user.email,
      platform: pf,
      url: parsed.toString().slice(0, 500),
      note: typeof note === "string" ? note.slice(0, 300) : undefined,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
