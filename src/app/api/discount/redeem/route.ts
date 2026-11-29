import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { hitRateLimit, redeemDiscountCode } from "@/lib/db";

// POST { code } — attach a percentage discount to the signed-in account.
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Sign in to redeem a code." },
        { status: 401 }
      );
    }
    const rl = await hitRateLimit(`discount:${user.id}`, 10, 600);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many attempts — try again later." },
        { status: 429 }
      );
    }
    const { code } = await req.json();
    if (typeof code !== "string" || !code.trim()) {
      return NextResponse.json({ ok: false, error: "Enter a code." }, { status: 400 });
    }
    const r = await redeemDiscountCode(user.id, code);
    if (!r.ok) {
      return NextResponse.json({ ok: false, error: r.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true, pct: r.pct });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
