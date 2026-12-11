"use client";

import { useState } from "react";
import LiveRoom from "@/components/LiveRoom";

const ROOMS = [
  { id: "general", name: "General desk", blurb: "Open floor — typologies, career questions, anything AML." },
  { id: "daily-challenge", name: "Daily challenge", blurb: "Debrief today's challenge — compare answers and reasoning." },
  { id: "rail-lab", name: "Rail lab", blurb: "US payment rails — ACH/RTP/FedNow dispositions and edge cases." },
  { id: "cams-prep", name: "CAMS prep", blurb: "Study group for the ACAMS CAMS exam — share notes and mocks." },
];

export default function CommunityRooms() {
  const [room, setRoom] = useState("general");
  const active = ROOMS.find((r) => r.id === room)!;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {ROOMS.map((r) => (
          <button
            key={r.id}
            onClick={() => setRoom(r.id)}
            className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
              room === r.id
                ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-200"
                : "border-line bg-surface/40 text-muted hover:border-emerald-400/30 hover:text-ink"
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-faint">{active.blurb}</p>
      <div className="mt-4">
        <LiveRoom key={room} room={room} />
      </div>
      <p className="mt-3 text-[11px] leading-5 text-faint">
        Rooms refresh every few seconds — messages are public to signed-in
        members. Keep it professional: no solicitation, no off-topic spam.
      </p>
    </div>
  );
}
