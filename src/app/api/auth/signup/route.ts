import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { attributeReferral, createUser, getUserByEmail, hitRateLimit, normalizeReferralCode, setPendingSignup, touchLogin } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { emailConfigured, sendEmail } from "@/lib/email";
import { botCheckError, verifyTurnstile } from "@/lib/botcheck";

export async function POST(req: NextRequest) {
  try {
    // Cap account farming per IP — signups still unlock paid-tier rewards.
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
    const normEmail = (body.email as string).toLowerCase();
    const ref = normalizeReferralCode(body.ref);
    const { salt, hash } = hashPassword(password);
    const displayName =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim()
        : normEmail.split("@")[0];

    // Per-email cap — prevents using the endpoint to spam verification
    // emails at a victim's inbox from rotating IPs.
    const emailRl = await hitRateLimit(
      `signup-email:${(body.email as string).toLowerCase()}`,
      3,
      3600
    );
    if (!emailRl.allowed) {
      return NextResponse.json({ ok: true, pending: true });
    }

    // Email verification flow — identical response whether or not the email
    // is already registered, so the endpoint can't be used to enumerate
    // accounts. Falls back to instant signup when RESEND_API_KEY is unset.
    if (emailConfigured()) {
      const SITE =
        process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
      const existing = await getUserByEmail(normEmail);
      if (existing) {
        // Tell the mailbox owner — the HTTP response stays identical.
        sendEmail({
          to: email,
          subject: "Someone tried to create an AML/KYC Wiki account with this email",
          html: `<div style="font-family:system-ui,sans-serif;max-width:520px">
            <p>An account already exists for this email address. If this was you, <a href="${SITE}/login">sign in</a> or <a href="${SITE}/login">reset your password</a>. If it wasn't you, you can ignore this email.</p>
          </div>`,
        }).catch(() => {});
      } else {
        const token = crypto.randomUUID();
        const code = String(randomInt(100000, 1000000));
        await setPendingSignup(token, { email: normEmail, name: displayName, salt, hash, code, ref: ref ?? undefined });
        sendEmail({
          to: normEmail,
          subject: "Confirm your AML/KYC Wiki account",
          html: `<div style="font-family:system-ui,sans-serif;max-width:520px">
            <h2 style="margin:0 0 12px">Confirm your email</h2>
            <p>Enter this code on the signup page to activate your account — the first module of every course stays free, no card needed.</p>
            <p style="margin:24px 0;font-size:32px;font-weight:700;letter-spacing:8px;color:#059669">${code}</p>
            <p style="font-size:12px;color:#888">Or click to confirm instantly: <a href="${SITE}/api/auth/verify?token=${token}">${SITE}/api/auth/verify?token=${token}</a><br/>The code and link expire in 24 hours. If you didn't sign up, ignore this email — no account will be created.</p>
          </div>`,
        }).catch(() => {});
      }
      return NextResponse.json({ ok: true, pending: true });
    }

    if (await getUserByEmail(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    const user = await createUser({
      email: normEmail,
      name: displayName,
      salt,
      hash,
      passwordSet: true,
    });
    await attributeReferral(user.id, ref);
    await setSessionCookie(user.id);
    await touchLogin(user.id);
    // Day-1 welcome email — fire and forget; no-op until RESEND_API_KEY is set
    sendEmail({
      to: user.email,
      subject: "Welcome to AML/KYC Wiki — your account is ready",
      html: `<div style="font-family:system-ui,sans-serif;max-width:520px">
        <h2 style="margin:0 0 12px">Welcome${user.name ? `, ${user.name}` : ""} 👋</h2>
        <p>Your account is ready — the <strong>first module of every course is free</strong>, and progress syncs across devices. Pro tools (SAR writer, job simulation, SQL IDE, cert mocks) unlock with a subscription or the ₹599 Sprint Pass.</p>
        <p style="margin:24px 0"><a href="https://amlkyc.wiki/sandbox" style="background:#10b981;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Start your first alert scenario →</a></p>
        <p style="font-size:12px;color:#888">You'll get a daily digest with one real AML case study each morning. Unsubscribe anytime via the link in any email.</p>
      </div>`,
    }).catch(() => {});
    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } });
  } catch {
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
