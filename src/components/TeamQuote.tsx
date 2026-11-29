"use client";

import { useState } from "react";
import Link from "next/link";

const PER_SEAT_INR = 4999;
const MIN_SEATS = 5;

export default function TeamQuote() {
  const [seats, setSeats] = useState(10);
  const total = Math.max(seats, MIN_SEATS) * PER_SEAT_INR;
  return (
    <div className="mt-4 rounded-xl border border-line bg-surface/60 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        Team / cohort pricing
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-muted">
          Seats
          <input
            type="number"
            min={MIN_SEATS}
            max={500}
            value={seats}
            onChange={(e) =>
              setSeats(Math.max(MIN_SEATS, Math.min(500, Number(e.target.value) || MIN_SEATS)))
            }
            className="w-20 rounded-lg border border-line bg-background/60 px-2 py-1.5 text-center font-mono text-sm text-ink"
          />
        </label>
        <span className="text-sm text-muted">
          × ₹{PER_SEAT_INR.toLocaleString("en-IN")}/seat/yr ={" "}
          <span className="font-bold text-emerald-300">
            ₹{total.toLocaleString("en-IN")}/yr
          </span>
        </span>
      </div>
      <p className="mt-2 text-[11px] text-faint">
        Min {MIN_SEATS} seats · includes cohort dashboard, custom SOP scenarios &
        priority onboarding. Launch pricing available for founding cohorts.
      </p>
      <Link
        href={`/contact?topic=team-demo&seats=${Math.max(seats, MIN_SEATS)}`}
        className="mt-3 inline-block rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
      >
        Request quote for {Math.max(seats, MIN_SEATS)} seats →
      </Link>
    </div>
  );
}
