import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail, hitRateLimit, touchLogin } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { botCheckError, verifyTurnstile } from "@/lib/botcheck";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "anon";
    const body = await req.json();
    const botErr = botCheckError(body);
    if (botErr) {
      return NextResponse.json({ error: botErr }, { status: 400 });
    }
    if (!(await verifyTurnstile(body["cf-turnstile-response"], ip))) {
      return NextResponse.json(
        { error: "Verification failed — please try again." },
        { status: 400 }
      );
    }
    const { email, password } = body;
    // Per-IP cap in addition to email+IP — distributed guessing across
    // many accounts still hits this ceiling.
    const ipRl = await hitRateLimit(`loginip:${ip}`, 60, 600);
    if (!ipRl.allowed) {
      return NextResponse.json(
        { error: "Too many attempts — try again later." },
        { status: 429 }
      );
    }
    const rl = await hitRateLimit(
      `login:${String(email ?? "").toLowerCase()}:${ip}`,
      8,
      600
    );
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many attempts — try again in ${rl.retryAfterSec ?? 60}s.` },
        { status: 429 }
      );
    }
    const user = await getUserByEmail(String(email ?? ""));
    if (!user || !verifyPassword(String(password ?? ""), user.salt, user.hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }
    await setSessionCookie(user.id);
    await touchLogin(user.id);
    return NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
