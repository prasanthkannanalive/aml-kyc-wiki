"use client";

import { useEffect, useMemo, useState } from "react";
import { TM_ALERTS } from "@/lib/tm-console";

/* ------------------------------------------------------------------ */
/* PracticeReport — aggregates the client-side practice signals that   */
/* never reach the server: TM console dispositions, Risk Spotter F1,   */
/* job-sim scores, arcade and review streaks.                          */
/* ------------------------------------------------------------------ */

interface SimData {
  done?: Record<string, number>;
}
interface ArcadeData {
  done?: Record<string, number>;
  streak?: number;
}
interface SpotterData {
  idx?: number;
  results?: { tp: number; fp: number; fn: number; trOk: boolean | null }[];
}
interface TmData {
  dispositions?: Record<string, number>;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface/60 px-4 py-3">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">{label}</p>
      <p className="mt-1 text-xl font-bold text-ink">{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-muted">{sub}</p>}
    </div>
  );
}

export default function PracticeReport() {
  const [data, setData] = useState<{
    tmDone: number;
    tmTotal: number;
    tmScore: number | null;
    spotF1: number | null;
    spotCases: number;
    simBest: number;
    simPlayed: number;
    arcadeStreak: number;
    reviewStreak: number;
  } | null>(null);

  useEffect(() => {
    try {
      // TM console — dispositions are alertId -> option index
      let tmDone = 0;
      let tmPts = 0;
      const tmRaw = localStorage.getItem("tmconsole:v1");
      if (tmRaw) {
        const tm = JSON.parse(tmRaw) as TmData;
        const disps = tm.dispositions ?? {};
        tmDone = Object.keys(disps).length;
        for (const a of TM_ALERTS) {
          const idx = disps[a.id];
          if (idx === undefined) continue;
          const opt = a.options[idx];
          if (opt?.correct) tmPts += 1;
          else if (opt?.partial) tmPts += 0.5;
        }
      }
      const tmScore = tmDone === TM_ALERTS.length ? Math.round((tmPts / TM_ALERTS.length) * 100) : null;

      // Risk spotter
      let spotF1: number | null = null;
      let spotCases = 0;
      const spRaw = localStorage.getItem("spotter:v1");
      if (spRaw) {
        const sp = JSON.parse(spRaw) as SpotterData;
        const rs = sp.results ?? [];
        spotCases = rs.length;
        if (rs.length) {
          const tp = rs.reduce((s, r) => s + r.tp, 0);
          const fp = rs.reduce((s, r) => s + r.fp, 0);
          const fn = rs.reduce((s, r) => s + r.fn, 0);
          const p = tp + fp ? tp / (tp + fp) : 1;
          const r = tp + fn ? tp / (tp + fn) : 1;
          spotF1 = Math.round(((2 * p * r) / (p + r)) * 100);
        }
      }

      // Job simulation
      let simBest = 0;
      let simPlayed = 0;
      const simRaw = localStorage.getItem("aml-sim-v1");
      if (simRaw) {
        const sim = JSON.parse(simRaw) as SimData;
        const vals = Object.values(sim.done ?? {});
        simBest = Math.max(0, ...vals);
        simPlayed = vals.length;
      }

      // Arcade
      let arcadeStreak = 0;
      const arcRaw = localStorage.getItem("aml-arcade-v1");
      if (arcRaw) {
        const arc = JSON.parse(arcRaw) as ArcadeData;
        arcadeStreak = arc.streak ?? 0;
      }

      // Review streak
      let reviewStreak = 0;
      const revRaw = localStorage.getItem("aml-review-streak");
      if (revRaw) {
        const rev = JSON.parse(revRaw);
        reviewStreak = typeof rev === "number" ? rev : (rev?.streak ?? 0);
      }

      queueMicrotask(() =>
        setData({ tmDone, tmTotal: TM_ALERTS.length, tmScore, spotF1, spotCases, simBest, simPlayed, arcadeStreak, reviewStreak })
      );
    } catch {}
  }, []);

  const hasAny = useMemo(() => data && (data.tmDone > 0 || data.spotCases > 0 || data.simPlayed > 0 || data.arcadeStreak > 0), [data]);

  if (!data) return null;
  if (!hasAny) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface/40 p-6 text-center">
        <p className="text-sm text-muted">
          No hands-on practice yet — work a TM Console shift, tag some crypto risk dossiers, or run a
          job simulation and your scores will show up here.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
        Hands-on practice — from this browser
      </p>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="TM Console"
          value={data.tmScore !== null ? `${data.tmScore}%` : `${data.tmDone}/${data.tmTotal}`}
          sub={data.tmScore !== null ? "full shift score" : "alerts dispositioned"}
        />
        <Stat
          label="Risk Spotter"
          value={data.spotF1 !== null ? `${data.spotF1}%` : "—"}
          sub={data.spotCases > 0 ? `${data.spotCases} dossiers tagged` : "no dossiers yet"}
        />
        <Stat
          label="Job Simulation"
          value={data.simPlayed > 0 ? `${data.simBest}%` : "—"}
          sub={data.simPlayed > 0 ? `best of ${data.simPlayed} shifts` : "not played"}
        />
        <Stat
          label="Streaks"
          value={`${data.reviewStreak || data.arcadeStreak}`}
          sub={`review ${data.reviewStreak}d · arcade ${data.arcadeStreak}d`}
        />
      </div>
      <p className="mt-2 text-[11px] text-faint">
        Practice scores live in this browser&apos;s local storage — they sync to your account for
        course progress but console/simulation scores stay local.
      </p>
    </div>
  );
}
