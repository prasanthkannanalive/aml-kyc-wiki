import crypto from "node:crypto";
import { cookies } from "next/headers";
import { clearUserPlan, getUserById, type User } from "@/lib/db";

const SECRET =
  process.env.AUTH_SECRET ??
  "amlkyc-wiki-dev-secret-change-me-in-production";
const COOKIE = "aml_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function hashPassword(password: string, salt?: string) {
  const s = salt ?? crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, s, 64).toString("hex");
  return { salt: s, hash };
}

export function verifyPassword(password: string, salt: string, hash: string) {
  const test = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return test.length === expected.length && crypto.timingSafeEqual(test, expected);
}

function sign(payload: string) {
  return crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("hex");
}

export function makeSessionToken(userId: string) {
  // iat is signed into the token so sessions actually expire server-side —
  // the cookie maxAge alone is client-enforced and a copied token would
  // otherwise work forever.
  const iat = Date.now().toString(36);
  return `${userId}.${iat}.${sign(`${userId}.${iat}`)}`;
}

export async function setSessionCookie(userId: string) {
  const store = await cookies();
  store.set(COOKIE, makeSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const [userId, iat, sig] = token.split(".");
  if (!userId || !iat || !sig) return null;
  const issuedAt = parseInt(iat, 36);
  if (
    !Number.isFinite(issuedAt) ||
    issuedAt > Date.now() + 60_000 ||
    Date.now() - issuedAt > MAX_AGE * 1000
  ) {
    return null;
  }
  const expected = sign(`${userId}.${iat}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const user = await getUserById(userId);
  if (!user) return null;
  // subscription access expired — revoke lazily on next request
  if (
    (user.plan === "pro" || user.plan === "team") &&
    user.proUntil &&
    Date.parse(user.proUntil) < Date.now()
  ) {
    await clearUserPlan(user.id);
    const { plan: _p, proUntil: _u, ...rest } = user;
    return rest as User;
  }
  return user;
}
