import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { setUserPassword } from "@/lib/db";

// POST { currentPassword?, newPassword } — set or change account password.
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  const { currentPassword, newPassword } = (await req.json().catch(() => ({}))) as {
    currentPassword?: string;
    newPassword?: string;
  };
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    return NextResponse.json(
      { error: "New password must be at least 8 characters." },
      { status: 400 }
    );
  }
  // Require the current password for anyone who has (or could have) a real
  // one. Only Logto SSO accounts (@sso.local) may set a first password
  // without it — their session is already the auth, and their stored hash
  // was random anyway. Google-OAuth users keep signing in via Google.
  const isSso = user.email.endsWith("@sso.local");
  if (user.passwordSet || !isSso) {
    if (
      typeof currentPassword !== "string" ||
      !verifyPassword(currentPassword, user.salt, user.hash)
    ) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 403 }
      );
    }
  }
  const { salt, hash } = hashPassword(newPassword);
  await setUserPassword(user.id, salt, hash);
  return NextResponse.json({ ok: true });
}
