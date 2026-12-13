import { NextRequest, NextResponse } from "next/server";
import {
  attributeReferral,
  createUser,
  deletePendingSignup,
  getPendingSignup,
  getUserByEmail,
  setProUntil,
  touchLogin,
} from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";

/** GET /api/auth/verify?token=… — consumes a pending signup, creates the
 *  account, starts the 7-day Pro trial and signs the user in. */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  const pending = token ? await getPendingSignup(token) : null;
  if (!pending) {
    return NextResponse.redirect(`${SITE}/signup?error=link-expired`);
  }
  // Guard against double-click / replay: if the account already exists, just
  // sign in rather than erroring.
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
  await deletePendingSignup(token);
  await setSessionCookie(userId);
  await touchLogin(userId);
  return NextResponse.redirect(`${SITE}/sandbox`);
}
