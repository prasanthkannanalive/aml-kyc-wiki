"use client";

import { useCallback, useEffect, useState } from "react";
import {
  browserSupportsWebAuthn,
  platformAuthenticatorIsAvailable,
  startRegistration,
} from "@simplewebauthn/browser";

interface PasskeyInfo {
  id: string;
  deviceType?: string;
  backedUp?: boolean;
  createdAt: string;
}

export default function PasskeyManager() {
  const [supported, setSupported] = useState(false);
  const [creds, setCreds] = useState<PasskeyInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const res = await fetch("/api/passkey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "list" }),
    });
    if (res.ok) {
      const d = await res.json();
      setCreds(d.credentials ?? []);
    }
  }, []);

  useEffect(() => {
    const ok = browserSupportsWebAuthn();
    queueMicrotask(() => setSupported(ok));
    queueMicrotask(() => refresh().catch(() => {}));
  }, [refresh]);

  if (!supported) return null;

  const add = async () => {
    setError("");
    setLoading(true);
    try {
      const optRes = await fetch("/api/passkey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regOptions" }),
      });
      const optData = await optRes.json().catch(() => ({}));
      if (!optRes.ok) {
        setError(optData.error ?? "Could not start passkey setup.");
        return;
      }
      const response = await startRegistration({ optionsJSON: optData.options });
      const verifyRes = await fetch("/api/passkey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regVerify", response }),
      });
      const verifyData = await verifyRes.json().catch(() => ({}));
      if (!verifyRes.ok) {
        setError(verifyData.error ?? "Passkey setup failed.");
        return;
      }
      await refresh();
    } catch (e) {
      if (e instanceof Error && e.name !== "NotAllowedError") {
        setError("Passkey setup failed — try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    setError("");
    const res = await fetch("/api/passkey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove", id }),
    });
    if (res.ok) await refresh();
    else setError("Could not remove passkey.");
  };

  return (
    <div className="rounded-2xl border border-line bg-surface/70 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">Passkeys</h3>
          <p className="mt-1 text-xs text-faint">
            Sign in with Face ID, Touch ID, or your device PIN — no password needed.
          </p>
        </div>
        <button
          type="button"
          onClick={add}
          disabled={loading}
          className="shrink-0 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
        >
          {loading ? "Waiting…" : creds.length ? "Add another" : "Add passkey"}
        </button>
      </div>

      {creds.length > 0 && (
        <ul className="mt-4 space-y-2">
          {creds.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between rounded-lg border border-line/60 bg-background/50 px-3 py-2 text-xs"
            >
              <span className="text-muted">
                {c.deviceType === "multiDevice"
                  ? "Synced passkey"
                  : c.deviceType === "singleDevice"
                    ? "Device passkey"
                    : "Passkey"}
                {c.backedUp ? " (backed up)" : ""}
                <span className="ml-2 text-faint">
                  added {new Date(c.createdAt).toLocaleDateString()}
                </span>
              </span>
              <button
                type="button"
                onClick={() => remove(c.id)}
                className="text-faint transition-colors hover:text-red-400"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
      <PlatformHint />
    </div>
  );
}

function PlatformHint() {
  const [isPlatform, setIsPlatform] = useState<boolean | null>(null);
  useEffect(() => {
    platformAuthenticatorIsAvailable()
      .then(setIsPlatform)
      .catch(() => setIsPlatform(null));
  }, []);
  if (isPlatform === null) return null;
  return (
    <p className="mt-3 text-[11px] text-faint/70">
      {isPlatform
        ? "This device supports platform passkeys (Face ID / Touch ID / Windows Hello)."
        : "Tip: passkeys sync across devices via iCloud Keychain or Google Password Manager."}
    </p>
  );
}
