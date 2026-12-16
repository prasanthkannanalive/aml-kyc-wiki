"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";

// Passwordless sign-in button — shown only where WebAuthn is supported.
export default function PasskeyAuth() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    const ok = browserSupportsWebAuthn();
    queueMicrotask(() => setSupported(ok));
  }, []);

  if (!supported) return null;

  const signIn = async () => {
    setError("");
    setLoading(true);
    try {
      const optRes = await fetch("/api/passkey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "authOptions" }),
      });
      const optData = await optRes.json().catch(() => ({}));
      if (!optRes.ok) {
        setError(optData.error ?? "Passkey sign-in unavailable.");
        return;
      }
      const response = await startAuthentication({ optionsJSON: optData.options });
      const verifyRes = await fetch("/api/passkey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "authVerify", response }),
      });
      const verifyData = await verifyRes.json().catch(() => ({}));
      if (!verifyRes.ok) {
        setError(verifyData.error ?? "Passkey sign-in failed.");
        return;
      }
      try {
        sessionStorage.setItem("aml-welcome", "1");
      } catch {}
      window.dispatchEvent(new Event("aml:auth"));
      router.push("/profile");
      router.refresh();
    } catch (e) {
      // user-cancelled or platform error
      if (e instanceof Error && e.name !== "NotAllowedError") {
        setError("Passkey sign-in failed — try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={signIn}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface py-3 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/60 hover:text-emerald-300 disabled:opacity-50"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 1.5v5M8 6.5 5.5 4M8 6.5 10.5 4" />
          <path d="M3 8.5a5 5 0 0 1 10 0v3a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 11.5v-3Z" />
        </svg>
        {loading ? "Waiting for passkey…" : "Sign in with a passkey"}
      </button>
      {error && <p className="mt-2 text-center text-sm text-red-400">{error}</p>}
    </div>
  );
}
