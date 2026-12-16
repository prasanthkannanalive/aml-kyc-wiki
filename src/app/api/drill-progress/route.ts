import { NextRequest, NextResponse } from "next/server";
import {
  getDrillProgress,
  hitRateLimit,
  saveDrillProgress,
} from "@/lib/db";
import { getSessionUser as getUser } from "@/lib/auth";

// Drill Bank progress — per-user best score, streak and missed-drill map,
// so practice state follows the account across devices.

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ progress: null });
  const progress = await getDrillProgress(user.id);
  return NextResponse.json({ progress });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in to sync progress." }, { status: 401 });
    }
    const rl = await hitRateLimit(`drillprog:${user.id}`, 30, 3600);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Slow down." }, { status: 429 });
    }
    const body = (await req.json().catch(() => ({}))) as {
      bestPct?: number;
      bestStreak?: number;
      misses?: Record<string, number>;
    };
    const bestPct = Math.min(100, Math.max(0, Math.round(body.bestPct ?? 0)));
    const bestStreak = Math.min(500, Math.max(0, Math.round(body.bestStreak ?? 0)));
    const misses: Record<string, number> = {};
    for (const [k, v] of Object.entries(body.misses ?? {}).slice(0, 500)) {
      if (/^db-\d{3}$/.test(k) && typeof v === "number" && v > 0) {
        misses[k] = Math.min(99, Math.round(v));
      }
    }
    const progress = await saveDrillProgress(user.id, {
      bestPct,
      bestStreak,
      misses,
    });
    return NextResponse.json({ ok: true, progress });
  } catch {
    return NextResponse.json({ error: "Sync failed." }, { status: 500 });
  }
}
