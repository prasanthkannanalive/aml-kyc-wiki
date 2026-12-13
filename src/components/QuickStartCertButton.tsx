"use client";

import { useState } from "react";
import Link from "next/link";

/** Issues a verifiable certificate for the 90-minute Quick Start.
 *  Requires a recorded pass on the Quick Start assessment
 *  (passed:quick-start, recorded server-side by /api/quiz/submit). */
export default function QuickStartCertButton() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [certId, setCertId] = useState("");
  const [errMsg, setErrMsg] = useState("");

  const claim = async () => {
    setState("loading");
    setErrMsg("");
    try {
      const r = await fetch("/api/cert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug: "quick-start" }),
      });
      const d = await r.json();
      if (d?.id) {
        setCertId(d.id);
        setState("done");
      } else {
        setErrMsg(d?.error ?? "Could not issue certificate.");
        setState("error");
      }
    } catch {
      setErrMsg("Network error — try again.");
      setState("error");
    }
  };

  if (state === "done" && certId)
    return (
      <Link
        href={`/verify/${certId}`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold text-emerald-300 transition-colors hover:bg-emerald-400/20"
      >
        🏅 Certificate issued — verify it →
      </Link>
    );

  return (
    <span className="inline-flex flex-col gap-1">
      <button
        onClick={claim}
        disabled={state === "loading"}
        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/50 bg-amber-300/10 px-3 py-1.5 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-300/20 disabled:opacity-50"
      >
        {state === "loading" ? "Issuing…" : "Claim certificate 🏅"}
      </button>
      {state === "error" && (
        <span className="text-[10px] text-rose-300">{errMsg}</span>
      )}
    </span>
  );
}
