import { NextRequest, NextResponse } from "next/server";
import { createUser, getUserByEmail, hitRateLimit, setProUntil, touchLogin } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { botCheckError, verifyTurnstile } from "@/lib/botcheck";

export async function POST(req: NextRequest) {
  try {
    // Every signup grants a 7-day Pro trial — cap account farming per IP.
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
    const rl = await hitRateLimit(`signup:${ip}`, 5, 3600);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many signups — try again later." },
        { status: 429 }
      );
    }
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
    const { email, password, name } = body;
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      password.length < 8 ||
      !email.includes("@")
    ) {
      return NextResponse.json(
        { error: "Valid email and password (min 8 chars) required." },
        { status: 400 }
      );
    }
    if (await getUserByEmail(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    const { salt, hash } = hashPassword(password);
    const user = await createUser({
      email: email.toLowerCase(),
      name: typeof name === "string" && name.trim() ? name.trim() : email.split("@")[0],
      salt,
      hash,
      passwordSet: true,
    });
    // 7-day reverse trial — full Pro, no card; lapses to free automatically
    await setProUntil(user.id, new Date(Date.now() + 7 * 864e5).toISOString());
    await setSessionCookie(user.id);
    await touchLogin(user.id);
    // Day-1 welcome email — fire and forget; no-op until RESEND_API_KEY is set
    sendEmail({
      to: user.email,
      subject: "Welcome to AML/KYC Wiki — your 7-day Pro trial is live",
      html: `<div style="font-family:system-ui,sans-serif;max-width:520px">
        <h2 style="margin:0 0 12px">Welcome${user.name ? `, ${user.name}` : ""} 👋</h2>
        <p>Your account is ready and <strong>7 days of full Pro access</strong> just started — SAR writer, job simulation, SQL IDE and cert mocks are all unlocked, no card needed.</p>
        <p style="margin:24px 0"><a href="https://amlkyc.wiki/sandbox" style="background:#10b981;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Start your first alert scenario →</a></p>
        <p style="font-size:12px;color:#888">You'll get a daily digest with one real AML case study each morning. Unsubscribe anytime via the link in any email.</p>
      </div>`,
    }).catch(() => {});
    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } });
  } catch {
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
