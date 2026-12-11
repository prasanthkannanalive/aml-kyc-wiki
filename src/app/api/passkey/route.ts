import { NextRequest, NextResponse } from "next/server";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";
import type {
  AuthenticationResponseJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/server";
import {
  addWebauthnCredential,
  getWebauthnCredential,
  getWebauthnCredentials,
  getUserById,
  hitRateLimit,
  removeWebauthnCredential,
  touchLogin,
} from "@/lib/db";
import { getSessionUser, setSessionCookie } from "@/lib/auth";
import {
  PK_COOKIE,
  expectedOrigins,
  makePkCookie,
  readPkCookie,
  rpIDFor,
  rpName,
} from "@/lib/webauthn";

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 300,
  path: "/api/passkey",
};

function withPkCookie<T extends Record<string, unknown>>(
  body: T,
  cookie: string
) {
  const res = NextResponse.json(body);
  res.cookies.set(PK_COOKIE, cookie, COOKIE_OPTS);
  return res;
}

function clearPkCookie(res: NextResponse) {
  res.cookies.set(PK_COOKIE, "", { ...COOKIE_OPTS, maxAge: 0 });
}

async function rateLimited(req: NextRequest, key: string, limit: number) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "anon";
  return !(await hitRateLimit(`${key}:${ip}`, limit, 600)).allowed;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action ?? "");
    const rp = rpIDFor(req.nextUrl.hostname);

    /* ---------------- registration options (signed-in user) -------- */
    if (action === "regOptions") {
      const user = await getSessionUser();
      if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
      if (await rateLimited(req, "pkreg", 20)) {
        return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
      }
      const existing = await getWebauthnCredentials(user.id);
      const options = await generateRegistrationOptions({
        rpName,
        rpID: rp,
        userName: user.email,
        userID: new TextEncoder().encode(user.id),
        userDisplayName: user.name || user.email,
        attestationType: "none",
        excludeCredentials: existing.map((c) => ({
          id: c.id,
          transports: c.transports as
            | (
                | "ble"
                | "cable"
                | "hybrid"
                | "internal"
                | "nfc"
                | "smart-card"
                | "usb"
              )[]
            | undefined,
        })),
        authenticatorSelection: {
          residentKey: "preferred",
          userVerification: "preferred",
        },
      });
      return withPkCookie(
        { options },
        makePkCookie("reg", options.challenge, user.id)
      );
    }

    /* ---------------- registration verify --------------------------- */
    if (action === "regVerify") {
      const user = await getSessionUser();
      if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
      const pk = readPkCookie(req.cookies.get(PK_COOKIE)?.value);
      if (!pk || pk.t !== "reg" || pk.u !== user.id) {
        return NextResponse.json({ error: "Passkey session expired — try again." }, { status: 400 });
      }
      const verification = await verifyRegistrationResponse({
        response: body.response as RegistrationResponseJSON,
        expectedChallenge: pk.c,
        expectedOrigin: expectedOrigins,
        expectedRPID: rp,
        requireUserVerification: false,
      });
      if (!verification.verified || !verification.registrationInfo) {
        return NextResponse.json({ error: "Passkey registration failed." }, { status: 400 });
      }
      const { credential, credentialDeviceType, credentialBackedUp } =
        verification.registrationInfo;
      await addWebauthnCredential({
        userId: user.id,
        id: credential.id,
        publicKey: isoBase64URL.fromBuffer(credential.publicKey),
        counter: credential.counter,
        transports: credential.transports,
        deviceType: credentialDeviceType,
        backedUp: credentialBackedUp,
      });
      const res = NextResponse.json({ ok: true });
      clearPkCookie(res);
      return res;
    }

    /* ---------------- authentication options ------------------------ */
    if (action === "authOptions") {
      if (await rateLimited(req, "pkauth", 30)) {
        return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
      }
      const options = await generateAuthenticationOptions({
        rpID: rp,
        userVerification: "preferred",
      });
      return withPkCookie(
        { options },
        makePkCookie("auth", options.challenge)
      );
    }

    /* ---------------- authentication verify ------------------------- */
    if (action === "authVerify") {
      if (await rateLimited(req, "pkauth", 30)) {
        return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
      }
      const pk = readPkCookie(req.cookies.get(PK_COOKIE)?.value);
      if (!pk || pk.t !== "auth") {
        return NextResponse.json({ error: "Passkey session expired — try again." }, { status: 400 });
      }
      const response = body.response as AuthenticationResponseJSON;
      const stored = await getWebauthnCredential(String(response?.id ?? ""));
      if (!stored) {
        return NextResponse.json({ error: "Unknown passkey." }, { status: 401 });
      }
      const verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge: pk.c,
        expectedOrigin: expectedOrigins,
        expectedRPID: rp,
        credential: {
          id: stored.id,
          publicKey: isoBase64URL.toBuffer(stored.publicKey),
          counter: stored.counter,
          transports: stored.transports,
        },
        requireUserVerification: false,
      });
      if (!verification.verified || !verification.authenticationInfo) {
        return NextResponse.json({ error: "Passkey sign-in failed." }, { status: 400 });
      }
      const { credentialID, newCounter } = verification.authenticationInfo;
      if (credentialID !== stored.id) {
        return NextResponse.json({ error: "Passkey verification failed." }, { status: 401 });
      }
      // Clone detection: counter must strictly increase once the
      // authenticator starts reporting one.
      if (stored.counter > 0 && newCounter <= stored.counter) {
        return NextResponse.json({ error: "Passkey verification failed." }, { status: 401 });
      }
      const user = await getUserById(stored.userId);
      if (!user) {
        return NextResponse.json({ error: "Account not found." }, { status: 401 });
      }
      await addWebauthnCredential({
        ...stored,
        counter: newCounter,
      });
      await setSessionCookie(user.id);
      await touchLogin(user.id);
      const res = NextResponse.json({
        ok: true,
        user: { id: user.id, email: user.email, name: user.name },
      });
      clearPkCookie(res);
      return res;
    }

    /* ---------------- list / remove (signed-in user) ----------------- */
    if (action === "list" || action === "remove") {
      const user = await getSessionUser();
      if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
      if (action === "list") {
        const creds = await getWebauthnCredentials(user.id);
        return NextResponse.json({
          credentials: creds.map((c) => ({
            id: c.id,
            deviceType: c.deviceType,
            backedUp: c.backedUp,
            createdAt: c.createdAt,
          })),
        });
      }
      const id = String(body.id ?? "");
      if (!id || !(await removeWebauthnCredential(user.id, id))) {
        return NextResponse.json({ error: "Passkey not found." }, { status: 404 });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Passkey request failed." }, { status: 500 });
  }
}
