"use client";

import { useMemo, useState } from "react";

/** Interactive structuring spotter — paste transaction amounts and it flags
 *  sub-threshold clustering, near-limit deposits and velocity patterns the
 *  way a TM rule would. Runs fully client-side. */

const THRESHOLD = 10000; // USD CTR threshold — the classic structuring line

function parseAmounts(raw: string): number[] {
  return raw
    .split(/[\s,;\n]+/)
    .map((t) => parseFloat(t.replace(/[^0-9.]/g, "")))
    .filter((n) => Number.isFinite(n) && n > 0);
}

export default function StructuringSpotter() {
  const [raw, setRaw] = useState(
    "9400\n9650\n9800\n9200\n9500\n8750\n9900"
  );
  const amounts = useMemo(() => parseAmounts(raw), [raw]);

  const analysis = useMemo(() => {
    if (amounts.length === 0) return null;
    const total = amounts.reduce((a, b) => a + b, 0);
    const under = amounts.filter((a) => a < THRESHOLD);
    const nearLimit = under.filter((a) => a >= THRESHOLD * 0.8);
    const over = amounts.filter((a) => a >= THRESHOLD);
    const avg = total / amounts.length;
    const spread = Math.max(...amounts) - Math.min(...amounts);

    // structuring score: many sub-threshold amounts clustered near the limit
    let score = 0;
    const reasons: string[] = [];
    if (under.length >= 3) {
      score += 30;
      reasons.push(`${under.length} deposits kept under the $${THRESHOLD.toLocaleString()} CTR threshold`);
    }
    if (nearLimit.length >= 3) {
      score += 30;
      reasons.push(`${nearLimit.length} amounts sit in the 80–99% band just below the limit`);
    }
    if (over.length === 0 && under.length >= 5) {
      score += 20;
      reasons.push(`Zero reportable transactions despite $${Math.round(total).toLocaleString()} total volume`);
    }
    if (amounts.length >= 5 && spread / avg < 0.6) {
      score += 10;
      reasons.push("Amounts are suspiciously uniform — deliberate sizing, not organic spending");
    }
    if (amounts.length >= 8) {
      score += 10;
      reasons.push("High transaction count in a short window — velocity component");
    }

    const verdict =
      score >= 60
        ? { label: "STRUCTURING PATTERN", tone: "text-rose-300 border-rose-400/50 bg-rose-400/10" }
        : score >= 30
          ? { label: "REVIEW — possible structuring", tone: "text-amber-300 border-amber-400/50 bg-amber-400/10" }
          : { label: "NO CLEAR PATTERN", tone: "text-emerald-300 border-emerald-400/50 bg-emerald-400/10" };

    return { total, count: amounts.length, under: under.length, nearLimit: nearLimit.length, over: over.length, score: Math.min(score, 100), reasons, verdict };
  }, [amounts]);

  return (
    <div className="rounded-2xl border border-line bg-surface/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-ink">Structuring Spotter</h3>
        <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
          Free · runs in your browser
        </span>
      </div>
      <p className="mt-1 text-xs leading-5 text-muted">
        Paste transaction amounts (one per line or comma-separated). The spotter
        applies CTR-threshold logic — it flags deposits clustered just under
        $10,000 the way a TM rule would.
      </p>
      <textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={5}
        spellCheck={false}
        className="mt-3 w-full rounded-xl border border-line bg-surface-2 p-3 font-mono text-xs text-ink outline-none focus:border-emerald-400/50"
        placeholder="9400&#10;9650&#10;9800"
      />
      {analysis && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ["Transactions", analysis.count],
              ["Total volume", `$${Math.round(analysis.total).toLocaleString()}`],
              ["Under $10k", analysis.under],
              ["Near-limit (80%+)", analysis.nearLimit],
            ].map(([k, v]) => (
              <div key={k as string} className="rounded-lg border border-line bg-surface-2 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted">{k}</p>
                <p className="mt-0.5 text-sm font-bold text-ink">{v}</p>
              </div>
            ))}
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div
              className={`h-full rounded-full ${analysis.score >= 60 ? "bg-rose-400" : analysis.score >= 30 ? "bg-amber-400" : "bg-emerald-400"}`}
              style={{ width: `${analysis.score}%` }}
            />
          </div>
          <span className={`inline-block rounded-lg border px-3 py-1.5 text-xs font-bold ${analysis.verdict.tone}`}>
            {analysis.verdict.label}
          </span>
          {analysis.reasons.length > 0 && (
            <ul className="space-y-1">
              {analysis.reasons.map((r) => (
                <li key={r} className="flex items-start gap-2 text-xs leading-5 text-body">
                  <span className="mt-0.5 text-amber-400">▸</span>
                  {r}
                </li>
              ))}
            </ul>
          )}
          <p className="text-[10px] leading-4 text-faint">
            Educational simulation only — real TM systems weigh dozens of
            features (velocity, counterparties, customer risk) alongside
            thresholds. Threshold shown is the US CTR line; other regimes use
            different reporting triggers.
          </p>
        </div>
      )}
    </div>
  );
}
