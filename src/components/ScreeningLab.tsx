"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  SCREEN_MATCHES as SCREEN_MATCHES_SRC,
  MEDIA_ITEMS as MEDIA_ITEMS_SRC,
  PEP_PROFILES as PEP_PROFILES_SRC,
  TM_ROWS as TM_ROWS_SRC,
  type ScreenMatch,
  type MediaItem,
  type PepProfile,
  type TmRow,
} from "@/lib/screening-lab";

/** Screening Lab — four-part analyst workflow in one exercise:
 *  1. Sanctions list-hit disposition  2. Adverse-media relevance
 *  3. PEP classification            4. Hidden patterns in a dummy ledger */

const MODULES = ["Sanctions hits", "Adverse media", "PEP screening", "TM patterns"] as const;

function VerdictButton({ active, correct, wrong, children, onClick, disabled }: {
  active?: boolean; correct?: boolean; wrong?: boolean; children: React.ReactNode;
  onClick: () => void; disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-colors disabled:cursor-default ${
        correct
          ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-200"
          : wrong
            ? "border-rose-400/60 bg-rose-400/15 text-rose-200"
            : active
              ? "border-amber-400/60 bg-amber-400/15 text-amber-200"
              : "border-line bg-surface-2 text-muted hover:border-emerald-400/30 hover:text-body"
      }`}
    >
      {children}
    </button>
  );
}

export default function ScreeningLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users get the first item in each module only.
  const SCREEN_MATCHES = preview ? SCREEN_MATCHES_SRC.slice(0, 1) : SCREEN_MATCHES_SRC;
  const MEDIA_ITEMS = preview ? MEDIA_ITEMS_SRC.slice(0, 1) : MEDIA_ITEMS_SRC;
  const PEP_PROFILES = preview ? PEP_PROFILES_SRC.slice(0, 1) : PEP_PROFILES_SRC;
  const TM_ROWS = useMemo(
    () => (preview ? TM_ROWS_SRC.slice(0, 1) : TM_ROWS_SRC),
    [preview]
  );
  const [mod, setMod] = useState(0);
  const [screenIdx, setScreenIdx] = useState(0);
  const [screenPicks, setScreenPicks] = useState<Record<number, string>>({});
  const [mediaPicks, setMediaPicks] = useState<Record<number, string>>({});
  const [pepPicks, setPepPicks] = useState<Record<number, string>>({});
  const [tmPicked, setTmPicked] = useState<Set<string>>(new Set());
  const [tmChecked, setTmChecked] = useState(false);

  const screenItem: ScreenMatch = SCREEN_MATCHES[screenIdx];

  const screenScore = Object.entries(screenPicks).filter(
    ([i, v]) => SCREEN_MATCHES[Number(i)].verdict === v
  ).length;
  const mediaScore = Object.entries(mediaPicks).filter(
    ([i, v]) => MEDIA_ITEMS[Number(i)].relevance === v
  ).length;
  const pepScore = Object.entries(pepPicks).filter(
    ([i, v]) => PEP_PROFILES[Number(i)].kind === v
  ).length;

  const tmStats = useMemo(() => {
    if (!tmChecked) return null;
    const truth = TM_ROWS.filter((r) => r.suspicious);
    const pickedSusp = TM_ROWS.filter((r) => tmPicked.has(r.id) && r.suspicious);
    const pickedClean = TM_ROWS.filter((r) => tmPicked.has(r.id) && !r.suspicious);
    const missed = truth.filter((r) => !tmPicked.has(r.id));
    // precision/recall style score
    const score = Math.max(
      0,
      Math.round(
        ((pickedSusp.length / Math.max(truth.length, 1)) * 60 +
          (pickedClean.length === 0 ? 25 : Math.max(0, 25 - pickedClean.length * 8))) * 1
      )
    );
    return { score, pickedSusp: pickedSusp.length, missed: missed.length, falsePos: pickedClean.length, truth: truth.length };
  }, [tmChecked, tmPicked, TM_ROWS]);

  const totalScore = screenScore + mediaScore + pepScore + (tmStats?.score ?? 0);
  const maxScore = SCREEN_MATCHES.length + MEDIA_ITEMS.length + PEP_PROFILES.length + 85;
  const pct = Math.round((totalScore / maxScore) * 100);

  const pickScreen = (v: string) => {
    setScreenPicks((p) => ({ ...p, [screenIdx]: v }));
    setTimeout(() => setScreenIdx((i) => (i + 1) % SCREEN_MATCHES.length), 900);
  };

  const toggleTm = (id: string) => {
    if (tmChecked) return;
    setTmPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  return (
    <div className="space-y-5">
      {preview && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/5 px-4 py-2.5 text-center text-[11px] text-emerald-200">
          <span>
            First item per module free — up next:{" "}
            <span className="font-medium text-emerald-100">
              {[
                SCREEN_MATCHES_SRC[1] && `Screen: ${SCREEN_MATCHES_SRC[1].customer}`,
                MEDIA_ITEMS_SRC[1] && `Media: “${MEDIA_ITEMS_SRC[1].headline}”`,
                PEP_PROFILES_SRC[1] && `PEP: ${PEP_PROFILES_SRC[1].name}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
            . The full queues are Pro.
          </span>
          <Link href="/pricing#get-pro" className="shrink-0 font-semibold text-emerald-300 underline underline-offset-2 hover:text-emerald-200">
            Unlock the lab →
          </Link>
        </div>
      )}
      {/* module tabs */}
      <div className="flex flex-wrap gap-2">
        {MODULES.map((m, i) => (
          <button
            key={m}
            onClick={() => setMod(i)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              mod === i ? "bg-emerald-400 text-emerald-950" : "border border-line bg-surface-2 text-muted hover:text-body"
            }`}
          >
            {i + 1}. {m}
          </button>
        ))}
        <span className="ml-auto self-center text-xs font-bold text-emerald-300">
          Readiness {pct}%
        </span>
      </div>

      {/* ── Module 1: sanctions hits ── */}
      {mod === 0 && (
        <div className="rounded-2xl border border-line bg-surface/50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">Sanctions screening — disposition each hit</h3>
            <span className="text-xs text-muted">{screenScore}/{SCREEN_MATCHES.length} correct</span>
          </div>
          <div className="mt-4 rounded-xl border border-line bg-surface-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-ink">Customer: {screenItem.customer}</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  Watchlist candidate: {screenItem.candidate} · score {screenItem.score}% · {screenItem.detail}
                </p>
              </div>
              <span className="text-[10px] text-faint">Hit {screenIdx + 1}/{SCREEN_MATCHES.length}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <VerdictButton onClick={() => pickScreen("true")}>True match</VerdictButton>
              <VerdictButton onClick={() => pickScreen("verify")}>Needs verification</VerdictButton>
              <VerdictButton onClick={() => pickScreen("namesake")}>Namesake — clear</VerdictButton>
            </div>
            {screenPicks[screenIdx] && (
              <p className={`mt-3 rounded-lg p-2.5 text-[11px] leading-4 ${SCREEN_MATCHES[screenIdx].verdict === screenPicks[screenIdx] ? "bg-emerald-400/10 text-emerald-200" : "bg-rose-400/10 text-rose-200"}`}>
                <span className="font-semibold">{SCREEN_MATCHES[screenIdx].verdict === screenPicks[screenIdx] ? "✓ Correct" : "✗ It was " + (SCREEN_MATCHES[screenIdx].verdict === "true" ? "a true match" : SCREEN_MATCHES[screenIdx].verdict === "verify" ? "needs-verification" : "a namesake")}.</span>{" "}
                {screenItem.why}
              </p>
            )}
          </div>
          <div className="mt-3 flex gap-1.5">
            {SCREEN_MATCHES.map((_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${screenPicks[i] ? (SCREEN_MATCHES[i].verdict === screenPicks[i] ? "bg-emerald-400" : "bg-rose-400") : "bg-surface-2"}`} />
            ))}
          </div>
        </div>
      )}

      {/* ── Module 2: adverse media ── */}
      {mod === 1 && (
        <div className="rounded-2xl border border-line bg-surface/50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">Adverse media — rate the AML relevance</h3>
            <span className="text-xs text-muted">{mediaScore}/{MEDIA_ITEMS.length} correct</span>
          </div>
          <div className="mt-4 space-y-2">
            {MEDIA_ITEMS.map((m: MediaItem, i: number) => (
              <div key={m.headline} className="rounded-xl border border-line bg-surface-2 p-3">
                <p className="text-xs font-semibold text-ink">{m.headline}</p>
                <p className="text-[10px] text-muted">{m.source}</p>
                <div className="mt-2 flex gap-2">
                  {(["high", "medium", "noise"] as const).map((v) => (
                    <VerdictButton
                      key={v}
                      onClick={() => setMediaPicks((p) => ({ ...p, [i]: v }))}
                      correct={mediaPicks[i] === v && m.relevance === v ? true : undefined}
                      wrong={mediaPicks[i] === v && m.relevance !== v ? true : undefined}
                    >
                      {v === "high" ? "🔴 High risk" : v === "medium" ? "🟡 Medium" : "⚪ Noise"}
                    </VerdictButton>
                  ))}
                </div>
                {mediaPicks[i] && (
                  <p className="mt-2 text-[11px] leading-4 text-body">
                    <span className="font-semibold text-emerald-300">Answer: {m.relevance}.</span> {m.why}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Module 3: PEP screening ── */}
      {mod === 2 && (
        <div className="rounded-2xl border border-line bg-surface/50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">PEP screening — classify each profile</h3>
            <span className="text-xs text-muted">{pepScore}/{PEP_PROFILES.length} correct</span>
          </div>
          <div className="mt-4 space-y-2">
            {PEP_PROFILES.map((p: PepProfile, i: number) => (
              <div key={p.name} className="rounded-xl border border-line bg-surface-2 p-3">
                <p className="text-xs font-semibold text-ink">{p.name}</p>
                <p className="text-[11px] text-muted">{p.role} · {p.detail}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(["domestic", "foreign", "rca", "none"] as const).map((v) => (
                    <VerdictButton
                      key={v}
                      onClick={() => setPepPicks((x) => ({ ...x, [i]: v }))}
                      correct={pepPicks[i] === v && p.kind === v ? true : undefined}
                      wrong={pepPicks[i] === v && p.kind !== v ? true : undefined}
                    >
                      {v === "domestic" ? "Domestic PEP" : v === "foreign" ? "Foreign PEP" : v === "rca" ? "RCA/associate" : "Not a PEP"}
                    </VerdictButton>
                  ))}
                </div>
                {pepPicks[i] && (
                  <p className="mt-2 text-[11px] leading-4 text-body">
                    <span className="font-semibold text-emerald-300">{p.kind === "domestic" ? "Domestic PEP" : p.kind === "foreign" ? "Foreign PEP" : p.kind === "rca" ? "Relative/Close Associate" : "Not a PEP"}.</span>{" "}
                    {p.action}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Module 4: TM hidden patterns ── */}
      {mod === 3 && (
        <div className="rounded-2xl border border-line bg-surface/50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">Transaction monitoring — flag every suspicious row</h3>
            <span className="text-xs text-muted">
              {TM_ROWS.filter((r) => tmPicked.has(r.id)).length} flagged · {tmStats ? `${tmStats.score}/85` : ""}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            A dummy ledger from a real monitoring queue. Click every transaction that belongs in a SAR narrative — structuring, funneling, layering, velocity.
          </p>
          <div className="mt-3 max-h-[420px] overflow-y-auto rounded-xl border border-line">
            <table className="w-full text-left text-[11px]">
              <thead className="sticky top-0 bg-surface-2 text-muted">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Description</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2">Dir</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {TM_ROWS.map((r: TmRow) => {
                  const picked = tmPicked.has(r.id);
                  const revealed = tmChecked;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => toggleTm(r.id)}
                      className={`cursor-pointer border-t border-line/50 transition-colors ${
                        picked ? "bg-amber-400/10" : "hover:bg-surface-2/60"
                      } ${revealed && r.suspicious && !picked ? "bg-rose-400/5" : ""}`}
                    >
                      <td className="px-3 py-1.5 text-muted">{r.date}</td>
                      <td className="px-3 py-1.5 text-body">{r.desc}</td>
                      <td className="px-3 py-1.5 text-right font-mono text-ink">
                        {r.direction === "out" ? "−" : "+"}${r.amount.toLocaleString()}
                      </td>
                      <td className="px-3 py-1.5 text-muted">{r.direction === "in" ? "↓" : "↑"}</td>
                      <td className="px-3 py-1.5">
                        {revealed && (
                          <span className={r.suspicious ? "text-rose-300" : "text-emerald-300"}>
                            {r.suspicious ? "🚩" : "·"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!tmChecked ? (
            <button
              onClick={() => setTmChecked(true)}
              className="mt-3 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
            >
              Submit alert selection ({tmPicked.size} flagged)
            </button>
          ) : tmStats && (
            <div className="mt-3 rounded-xl border border-line bg-surface-2 p-3">
              <p className="text-xs font-bold text-ink">
                Score {tmStats.score}/85 · found {tmStats.pickedSusp}/{tmStats.truth} suspicious · {tmStats.falsePos} false positives · missed {tmStats.missed}
              </p>
              <div className="mt-2 max-h-36 space-y-1 overflow-y-auto">
                {TM_ROWS.filter((r) => r.suspicious).map((r) => (
                  <p key={r.id} className="text-[10px] leading-4 text-muted">
                    <span className={tmPicked.has(r.id) ? "text-emerald-300" : "text-rose-300"}>
                      {tmPicked.has(r.id) ? "✓" : "✗"}
                    </span>{" "}
                    {r.desc} — {r.why}
                  </p>
                ))}
              </div>
              <button
                onClick={() => { setTmChecked(false); setTmPicked(new Set()); }}
                className="mt-2 text-[11px] font-semibold text-emerald-400 hover:underline"
              >
                Reset &amp; retry
              </button>
            </div>
          )}
        </div>
      )}

      {/* readiness summary */}
      <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-emerald-400/10 via-transparent to-transparent p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-ink">Analyst readiness score</p>
            <p className="mt-0.5 text-[11px] text-muted">
              Sanctions {screenScore}/{SCREEN_MATCHES.length} · Media {mediaScore}/{MEDIA_ITEMS.length} · PEP {pepScore}/{PEP_PROFILES.length} · TM {tmStats ? `${tmStats.score}/85` : "—"}
            </p>
          </div>
          <p className="text-3xl font-bold text-emerald-300">{pct}%</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-3 text-[11px] leading-4 text-muted">
          {pct >= 80
            ? "Screening-ready — this is the judgement layer compliance teams are hired for."
            : pct >= 50
              ? "Solid base — revisit the modules you missed; screening judgement is trained, not read."
              : "Work through each module — start with sanctions hits, then media, then PEPs, then the ledger."}
        </p>
      </div>
    </div>
  );
}
