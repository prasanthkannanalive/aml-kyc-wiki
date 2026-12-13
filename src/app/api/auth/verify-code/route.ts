import { NextRequest, NextResponse } from "next/server";
import {
  attributeReferral,
  createUser,
  deletePendingSignup,
  getPendingSignup,
  getPendingTokenByEmail,
  getUserByEmail,
  hitRateLimit,
  setProUntil,
  touchLogin,
} from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";

/** POST /api/auth/verify-code { email, code } — redeem the 6-digit code from
 *  the verification email: creates the account, starts the Pro trial and
 *  signs the user in. Identical error for wrong code vs no pending signup so
 *  the endpoint can't probe account state. */
export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
    const rl = await hitRateLimit(`verifycode:${ip}`, 20, 3600);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many attempts — try again later." }, { status: 429 });
    }
    const { email, code } = await req.json();
    if (typeof email !== "string" || typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Enter the 6-digit code from your email." }, { status: 400 });
    }

    // Per-target limit — stops distributed guessing against one address even
    // if the attacker rotates IPs. 10 tries/hr per email.
    const emailRl = await hitRateLimit(
      `verifycode-email:${email.toLowerCase()}`,
      10,
      3600
    );
    if (!emailRl.allowed) {
      return NextResponse.json({ error: "Too many attempts — request a new code later." }, { status: 429 });
    }

    const token = await getPendingTokenByEmail(email.toLowerCase());
    const pending = token ? await getPendingSignup(token) : null;
    // generic failure — don't reveal whether a pending signup or account exists
    if (!pending || pending.code !== code) {
      return NextResponse.json({ error: "Invalid or expired code — check the email and try again." }, { status: 400 });
    }

    const existing = await getUserByEmail(pending.email);
    let userId: string;
    if (existing) {
      userId = existing.id;
    } else {
      const user = await createUser({
        email: pending.email,
        name: pending.name,
        salt: pending.salt,
        hash: pending.hash,
        passwordSet: true,
      });
      userId = user.id;
      await setProUntil(user.id, new Date(Date.now() + 7 * 864e5).toISOString());
      await attributeReferral(user.id, pending.ref);
      sendEmail({
        to: user.email,
        subject: "Welcome to AML/KYC Wiki — your 7-day Pro trial is live",
        html: `<div style="font-family:system-ui,sans-serif;max-width:520px">
          <h2 style="margin:0 0 12px">Welcome${user.name ? `, ${user.name}` : ""} 👋</h2>
          <p>Your account is ready and <strong>7 days of full Pro access</strong> just started — SAR writer, job simulation, SQL IDE and cert mocks are all unlocked, no card needed.</p>
          <p style="margin:24px 0"><a href="${SITE}/sandbox" style="background:#10b981;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Start your first alert scenario →</a></p>
        </div>`,
      }).catch(() => {});
    }
    if (token) await deletePendingSignup(token);
    await setSessionCookie(userId);
    await touchLogin(userId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
