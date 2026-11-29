import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail, hitRateLimit, touchLogin } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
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
