"use client";

import { useState } from "react";

const EXP_OPTIONS = [
  { label: "0–2 yrs", exp: "0-2" },
  { label: "2–5 yrs", exp: "2-5" },
  { label: "5+ yrs", exp: "5+" },
] as const;

const TRACK_OPTIONS = [
  { label: "Transaction Monitoring", disc: "transaction-monitoring" },
  { label: "KYC / Onboarding", disc: "kyc-onboarding" },
  { label: "Sanctions & Screening", disc: "sanctions-screening" },
  { label: "Crypto / VASP", disc: "crypto-compliance" },
  { label: "Fraud Operations", disc: "fraud-operations" },
  { label: "FinCrime Ops", disc: "financial-crime-ops" },
] as const;

const CITY_OPTIONS = [
  { label: "Chennai", region: "Chennai" },
  { label: "Bengaluru", region: "Bengaluru" },
  { label: "Hyderabad", region: "Hyderabad" },
  { label: "Mumbai", region: "Mumbai" },
  { label: "Delhi NCR", region: "Delhi NCR" },
  { label: "Remote", region: "Remote" },
] as const;

/** 60-second role diagnostic — sets the job feed's filters and jumps to it. */
export default function RoleDiagnostic() {
  const [exp, setExp] = useState<string | null>(null);
  const [disc, setDisc] = useState<string | null>(null);
  const [region, setRegion] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const ready = exp && disc && region;

  const apply = () => {
    if (!ready) return;
    window.dispatchEvent(
      new CustomEvent("jobfeed:filters", {
        detail: { exp, disc, region },
      })
    );
    setDone(true);
    document.getElementById("open-roles")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-5">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
        60-second diagnostic
      </p>
      <h2 className="mt-1 text-base font-bold text-ink">Find your openings</h2>
      <p className="mt-1 text-[11.5px] leading-5 text-muted">
        Three taps — we&apos;ll filter the live feed to your stage, track and city.
      </p>

      <div className="mt-3 space-y-3">
        <div>
          <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-faint">Experience</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {EXP_OPTIONS.map((o) => (
              <button
                key={o.exp}
                onClick={() => setExp(o.exp)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  exp === o.exp
                    ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                    : "border-line text-muted hover:border-emerald-400/40 hover:text-ink"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-faint">Target track</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {TRACK_OPTIONS.map((o) => (
              <button
                key={o.disc}
                onClick={() => setDisc(o.disc)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  disc === o.disc
                    ? "border-violet-400/60 bg-violet-400/15 text-violet-300"
                    : "border-line text-muted hover:border-violet-400/40 hover:text-ink"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-faint">City / mode</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {CITY_OPTIONS.map((o) => (
              <button
                key={o.region}
                onClick={() => setRegion(o.region)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  region === o.region
                    ? "border-sky-400/60 bg-sky-400/15 text-sky-300"
                    : "border-line text-muted hover:border-sky-400/40 hover:text-ink"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={apply}
        disabled={!ready}
        className="mt-4 w-full rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
      >
        {done ? "✓ Filters applied — feed updated below" : "Show my openings →"}
      </button>
      {!ready && (
        <p className="mt-1.5 text-center text-[10px] text-faint">
          Pick one option in each row to continue
        </p>
      )}
    </div>
  );
}
