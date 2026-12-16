import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  addShareSubmission,
  getShareSubmissions,
  hitRateLimit,
} from "@/lib/db";
import { QUEST_BY_ID } from "@/lib/quests";

// Quest Matrix — members submit proof for growth quests (PH boost,
// social amplification, community seeding, backlinks, referrals).
// GET returns the caller's quest submissions; POST files a new one.
// Reviewed in /admin-akw alongside share rewards.

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
  }
  const subs = (await getShareSubmissions()).filter(
    (s) => s.userId === user.id && s.questId
  );
  return NextResponse.json(
    { submissions: subs },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    }
    const rl = await hitRateLimit(`quest:${user.id}`, 5, 86400);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Daily quest limit reached — try again tomorrow." },
        { status: 429 }
      );
    }
    const { questId, proof, url } = (await req.json().catch(() => ({}))) as {
      questId?: string;
      proof?: string;
      url?: string;
    };
    const quest = questId ? QUEST_BY_ID[questId] : undefined;
    if (!quest) {
      return NextResponse.json({ ok: false, error: "Unknown quest." }, { status: 400 });
    }
    const proofText = typeof proof === "string" ? proof.trim() : "";
    if (proofText.length < 3 || proofText.length > 500) {
      return NextResponse.json(
        { ok: false, error: "Describe your proof (3–500 characters)." },
        { status: 400 }
      );
    }
    let cleanUrl = "";
    if (typeof url === "string" && url.trim()) {
      try {
        const u = new URL(url.trim());
        if (u.protocol !== "https:") throw new Error("bad");
        cleanUrl = u.toString().slice(0, 500);
      } catch {
        return NextResponse.json(
          { ok: false, error: "The link must be a valid https URL." },
          { status: 400 }
        );
      }
    }
    if (quest.proofKind === "url" && !cleanUrl) {
      return NextResponse.json(
        { ok: false, error: "This quest needs a link to the published post." },
        { status: 400 }
      );
    }
    // one open submission per quest keeps the review queue clean
    const existing = await getShareSubmissions();
    const mine = existing.filter((s) => s.userId === user.id && s.questId);
    if (mine.some((s) => s.questId === quest.id && s.status === "pending")) {
      return NextResponse.json(
        { ok: false, error: "This quest is already under review." },
        { status: 429 }
      );
    }
    await addShareSubmission({
      userId: user.id,
      email: user.email,
      platform: "quest",
      url: cleanUrl,
      note: `Quest: ${quest.title} (+${quest.xp} XP) — ${proofText}`,
      questId: quest.id,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
