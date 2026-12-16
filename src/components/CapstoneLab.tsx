"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CAPSTONE_EXAM,
  CAPSTONE_KYC,
  CAPSTONE_SAR,
  CAPSTONE_TXNS,
  type RiskBand,
} from "@/lib/capstone-data";

/* ------------------------------------------------------------------ */
/* Capstone Case File — one investigation end-to-end: KYC risk rating, */
/* transaction triage, SAR decision + narrative, examiner questions.  */
/* Each stage must be passed to advance; final scorecard shows the    */
/* full exam-correct answer key.                                      */
/* ------------------------------------------------------------------ */

const STAGES = ["KYC review", "Alert triage", "SAR decision", "Examiner Q&A"] as const;

const BAND_STYLE: Record<RiskBand, string> = {
  low: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  medium: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  high: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};

export default function CapstoneLab({ preview = false }: { preview?: boolean }) {
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);

  /* stage 1 */
  const [band, setBand] = useState<RiskBand | null>(null);
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const [s1ok, setS1ok] = useState(false);
  const [s1wrong, setS1Wrong] = useState(false);

  /* stage 2 */
  const [pickedTxns, setPickedTxns] = useState<Set<string>>(new Set());
  const [s2ok, setS2ok] = useState(false);
  const [s2wrong, setS2Wrong] = useState(false);

  /* stage 3 */
  const [decision, setDecision] = useState<string | null>(null);
  const [narrative, setNarrative] = useState("");
  const [s3result, setS3result] = useState<{
    decisionOk: boolean;
    coverage: number;
    total: number;
  } | null>(null);

  /* stage 4 */
  const [examPicks, setExamPicks] = useState<(number | null)[]>(
    CAPSTONE_EXAM.map(() => null)
  );
  const [examSubmitted, setExamSubmitted] = useState(false);

  const passed = [s1ok, s2ok, s3result !== null, examSubmitted].filter(Boolean).length;

  const reset = () => {
    setStage(0);
    setDone(false);
    setBand(null);
    setMissing(new Set());
    setS1ok(false);
    setS1Wrong(false);
    setPickedTxns(new Set());
    setS2ok(false);
    setS2Wrong(false);
    setDecision(null);
    setNarrative("");
    setS3result(null);
    setExamPicks(CAPSTONE_EXAM.map(() => null));
    setExamSubmitted(false);
  };

  /* ---------- stage 1 ---------- */
  const submitS1 = () => {
    const bandOk = band === CAPSTONE_KYC.answerBand;
    const missingOk =
      missing.size === CAPSTONE_KYC.missingElements.length &&
      CAPSTONE_KYC.missingElements.every((m) => missing.has(m));
    if (bandOk && missingOk) {
      setS1ok(true);
    } else {
      setS1Wrong(true);
    }
  };

  /* ---------- stage 2 ---------- */
  const submitS2 = () => {
    const truth = new Set(
      CAPSTONE_TXNS.filter((t) => t.suspicious).map((t) => t.id)
    );
    const ok =
      pickedTxns.size === truth.size &&
      [...truth].every((id) => pickedTxns.has(id));
    if (ok) setS2ok(true);
    else setS2Wrong(true);
  };

  /* ---------- stage 3 ---------- */
  const s3 = useMemo(() => {
    if (!s3result) return null;
    const lower = narrative.toLowerCase();
    const covered = CAPSTONE_SAR.narrativeElements.map((el) => ({
      ...el,
      hit: el.patterns.some((p) => new RegExp(p, "i").test(lower)),
    }));
    return {
      ...s3result,
      covered,
      hitCount: covered.filter((c) => c.hit).length,
    };
  }, [s3result, narrative]);

  const submitS3 = () => {
    if (!decision) return;
    const lower = narrative.toLowerCase();
    const hits = CAPSTONE_SAR.narrativeElements.filter((el) =>
      el.patterns.some((p) => new RegExp(p, "i").test(lower))
    ).length;
    setS3result({
      decisionOk: decision === CAPSTONE_SAR.answer,
      coverage: hits / CAPSTONE_SAR.narrativeElements.length,
      total: CAPSTONE_SAR.narrativeElements.length,
    });
  };

  const examScore = examPicks.filter(
    (p, i) => p === CAPSTONE_EXAM[i].answer
  ).length;

  /* ================= render ================= */

  if (done) {
    const pct = Math.round((passed / 4) * 100);
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Case closed — investigation review
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100
            ? "Case-ready analyst"
            : pct >= 75
              ? "Defensible investigation"
              : pct >= 50
                ? "Missed a link in the chain"
                : "The file needs rework"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {passed}/4 stages passed · {examScore}/{CAPSTONE_EXAM.length} examiner
          questions correct. In a real case, every stage compounds — a missed
          UBO in stage 1 is what lets the scheme run in stage 3.
        </p>
        <div className="mt-4 space-y-1.5">
          {STAGES.map((s, i) => (
            <div
              key={s}
              className="flex items-center justify-between rounded-lg border border-line bg-surface/50 px-3 py-2 text-xs"
            >
              <span className="text-muted">{s}</span>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                  [s1ok, s2ok, s3result !== null, examSubmitted][i]
                    ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                    : "border-rose-400/40 bg-rose-400/10 text-rose-300"
                }`}
              >
                {[s1ok, s2ok, s3result !== null, examSubmitted][i]
                  ? "passed"
                  : "failed"}
              </span>
            </div>
          ))}
        </div>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Open a new case file
        </button>
      </div>
    );
  }

  if (preview && stage > 0) {
    return (
      <div className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
          Pro feature
        </p>
        <h3 className="mt-2 text-lg font-bold text-ink">
          Stage {stage + 1} of 4 is part of Pro
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted">
          You completed the KYC/CDD review stage — stages 2–4 (alert triage,
          SAR narrative and examiner Q&A) need a Pro plan. One case, four
          compounding skills.
        </p>
        <Link
          href="/pricing"
          className="mt-4 inline-block rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-300 transition-colors hover:bg-amber-400/20"
        >
          Unlock the full case file
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      {/* stage rail */}
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Capstone · {CAPSTONE_KYC.customer}
        </p>
        <div className="flex gap-1">
          {STAGES.map((s, i) => (
            <span
              key={s}
              className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                i === stage
                  ? "bg-emerald-400/20 text-emerald-300"
                  : i < stage
                    ? "bg-emerald-400/10 text-emerald-400/70"
                    : "bg-zinc-800 text-zinc-500"
              }`}
            >
              {i + 1}
            </span>
          ))}
        </div>
      </div>

      <div className="p-5">
        {/* ============ STAGE 1: KYC ============ */}
        {stage === 0 && (
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Stage 1 · KYC/CDD review — onboarding file under periodic review
            </p>
            <h3 className="mt-1 text-lg font-bold text-ink">
              {CAPSTONE_KYC.customer}
            </h3>
            <span className="text-[11px] text-faint">{CAPSTONE_KYC.segment}</span>
            <ul className="mt-3 space-y-1.5">
              {CAPSTONE_KYC.facts.map((f, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
                  {f}
                </li>
              ))}
            </ul>

            <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Assign the inherent-risk band
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {(["low", "medium", "high"] as RiskBand[]).map((b) => (
                <button
                  key={b}
                  onClick={() => !s1ok && setBand(b)}
                  disabled={s1ok}
                  className={`rounded-xl border p-3 text-center text-sm font-bold capitalize transition-colors ${
                    band === b
                      ? BAND_STYLE[b]
                      : "border-line bg-surface/40 text-muted hover:border-emerald-400/40"
                  } ${s1ok ? "cursor-default" : "cursor-pointer"}`}
                >
                  {b}
                </button>
              ))}
            </div>

            <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Which CDD elements are genuinely missing? (select all)
            </p>
            <div className="mt-2 space-y-1.5">
              {CAPSTONE_KYC.elementOptions.map((e) => {
                const sel = missing.has(e);
                const isMissing = CAPSTONE_KYC.missingElements.includes(e);
                let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
                if (s1ok) {
                  if (isMissing) cls = "border-emerald-400/50 bg-emerald-400/10";
                  else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
                } else if (sel) {
                  cls = "border-emerald-400/50 bg-emerald-400/10";
                }
                return (
                  <button
                    key={e}
                    onClick={() => {
                      if (s1ok) return;
                      setMissing((s) => {
                        const n = new Set(s);
                        if (n.has(e)) n.delete(e);
                        else n.add(e);
                        return n;
                      });
                    }}
                    className={`flex w-full items-center gap-2 rounded-xl border p-2.5 text-left text-[13px] font-medium text-ink transition-colors ${cls} ${s1ok ? "cursor-default" : "cursor-pointer"}`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                        sel ? "border-emerald-400 bg-emerald-400/20 text-emerald-300" : "border-zinc-600"
                      }`}
                    >
                      {sel ? "✓" : ""}
                    </span>
                    {e}
                    {s1ok && isMissing && (
                      <span className="ml-auto font-mono text-[9px] font-bold uppercase text-emerald-400">
                        missing
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {!s1ok ? (
              <>
                <button
                  onClick={submitS1}
                  disabled={!band || missing.size === 0}
                  className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
                >
                  Complete KYC review
                </button>
                {s1wrong && (
                  <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/5 p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                      Not quite — recheck the risk drivers
                    </p>
                    <p className="mt-1 text-[12px] leading-5 text-muted">
                      Unresolved UBO through an offshore holdco, undocumented
                      source of wealth and nominee-director arrangements each
                      independently elevate the rating. Operational documents
                      (VAT certs, board resolutions) are not CDD gaps.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  Stage 1 complete
                </p>
                <p className="mt-1.5 text-[13px] leading-5 text-muted">
                  {CAPSTONE_KYC.explanation}
                </p>
                <button
                  onClick={() => setStage(1)}
                  className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
                >
                  Proceed to alert triage →
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============ STAGE 2: triage ============ */}
        {stage === 1 && (
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Stage 2 · Alert triage — 8 transactions from the case file
            </p>
            <p className="mt-1 text-[13px] text-muted">
              Tick every transaction that is suspicious. Routine activity stays
              unmarked — over-flagging is its own finding.
            </p>
            <div className="mt-3 space-y-1.5">
              {CAPSTONE_TXNS.map((t) => {
                const sel = pickedTxns.has(t.id);
                let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
                if (s2ok) {
                  if (t.suspicious) cls = "border-emerald-400/50 bg-emerald-400/10";
                  else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
                } else if (sel) {
                  cls = "border-emerald-400/50 bg-emerald-400/10";
                }
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      if (s2ok) return;
                      setPickedTxns((s) => {
                        const n = new Set(s);
                        if (n.has(t.id)) n.delete(t.id);
                        else n.add(t.id);
                        return n;
                      });
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${cls} ${s2ok ? "cursor-default" : "cursor-pointer"}`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                        sel ? "border-emerald-400 bg-emerald-400/20 text-emerald-300" : "border-zinc-600"
                      }`}
                    >
                      {sel ? "✓" : ""}
                    </span>
                    <span className="w-16 shrink-0 font-mono text-[10px] text-faint">
                      {t.date}
                    </span>
                    <span className="flex-1 text-[12.5px] leading-4 text-ink">
                      {t.desc}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-muted">
                      {t.amount}
                    </span>
                    {s2ok && t.suspicious && (
                      <span className="shrink-0 font-mono text-[9px] font-bold uppercase text-emerald-400">
                        suspicious
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {!s2ok ? (
              <>
                <button
                  onClick={submitS2}
                  disabled={pickedTxns.size === 0}
                  className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
                >
                  Submit triage ({pickedTxns.size} flagged)
                </button>
                {s2wrong && (
                  <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/5 p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                      Triage mismatch — recount the red flags
                    </p>
                    <p className="mt-1 text-[12px] leading-5 text-muted">
                      Look for: wires to the Dubai entity described as
                      &apos;consulting&apos; or &apos;agent commission&apos; with no matching
                      freight invoice, sub-threshold clustering, the changed
                      explanation, and the unexplained Panama management fee.
                      Salary runs, EU collections and petty cash are routine.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  Stage 2 complete
                </p>
                <p className="mt-1.5 text-[13px] leading-5 text-muted">
                  Four wires stand out: two sub-threshold &apos;consulting&apos;
                  payments, a third with a changed story (&apos;agent commission&apos;,
                  no invoice), and the unexplained Panama &apos;management fee&apos;.
                  Salary, EU collections and petty cash are routine.
                </p>
                <button
                  onClick={() => setStage(2)}
                  className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
                >
                  Decide the SAR →
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============ STAGE 3: SAR ============ */}
        {stage === 2 && (
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Stage 3 · SAR decision — FinCEN 30-day clock running
            </p>
            <p className="mt-1 text-[13px] text-muted">
              Your triage is complete. What&apos;s the disposition?
            </p>
            <div className="mt-3 space-y-2">
              {CAPSTONE_SAR.decisionOptions.map((o) => {
                const sel = decision === o.id;
                const isAnswer = s3result && o.id === CAPSTONE_SAR.answer;
                let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
                if (s3result) {
                  if (o.id === CAPSTONE_SAR.answer)
                    cls = "border-emerald-400/50 bg-emerald-400/10";
                  else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
                } else if (sel) {
                  cls = "border-emerald-400/50 bg-emerald-400/10";
                }
                return (
                  <button
                    key={o.id}
                    onClick={() => !s3result && setDecision(o.id)}
                    disabled={!!s3result}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${cls} ${s3result ? "cursor-default" : "cursor-pointer"}`}
                  >
                    <span className="text-[13px] font-semibold text-ink">
                      {o.label}
                    </span>
                    <span className="ml-2 text-[12px] text-faint">{o.desc}</span>
                    {isAnswer && (
                      <span className="ml-2 font-mono text-[9px] font-bold uppercase text-emerald-400">
                        key
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Draft the SAR narrative — cover who/what/when/where/why/how
            </p>
            <textarea
              value={narrative}
              onChange={(e) => setNarrative(e.target.value)}
              disabled={!!s3result}
              rows={8}
              placeholder="Between 8-20 January 2025, Meridian Freight Systems Ltd…"
              className="mt-2 w-full rounded-xl border border-line bg-black/40 p-3 font-mono text-[12.5px] leading-6 text-slate-200 placeholder:text-slate-600 focus:border-emerald-400/50 focus:outline-none disabled:opacity-80"
            />

            {!s3result ? (
              <button
                onClick={submitS3}
                disabled={!decision || narrative.trim().length < 40}
                className="mt-3 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
              >
                File SAR
              </button>
            ) : (
              s3 && (
                <div className="mt-4 space-y-3">
                  <div
                    className={`rounded-xl border p-4 ${
                      s3.decisionOk
                        ? "border-emerald-400/30 bg-emerald-400/5"
                        : "border-rose-400/30 bg-rose-400/5"
                    }`}
                  >
                    <p
                      className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                        s3.decisionOk ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {s3.decisionOk
                        ? "SAR filed — correct disposition"
                        : "Disposition was wrong"}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-5 text-muted">
                      {CAPSTONE_SAR.explanation}
                    </p>
                  </div>

                  <div className="rounded-xl border border-line bg-black/30 p-4">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                      Narrative coverage — {s3.hitCount}/{s3.total} elements
                    </p>
                    <div className="mt-2 space-y-1">
                      {s3.covered.map((c) => (
                        <div key={c.id} className="flex items-center gap-2 text-[12px]">
                          <span
                            className={`font-mono text-[10px] font-bold ${
                              c.hit ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {c.hit ? "✓" : "✗"}
                          </span>
                          <span className={c.hit ? "text-muted" : "text-rose-300/90"}>
                            {c.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-400/25 bg-amber-400/5 p-4">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                      Model narrative elements
                    </p>
                    <ul className="mt-1.5 space-y-1.5">
                      {CAPSTONE_SAR.modelNarrative.map((m, i) => (
                        <li key={i} className="text-[12px] leading-5 text-muted">
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => setStage(3)}
                    className="w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
                  >
                    Face the examiner →
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {/* ============ STAGE 4: examiner ============ */}
        {stage === 3 && (
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Stage 4 · Examiner Q&A — the SAR is filed; now defend the file
            </p>
            <div className="mt-3 space-y-4">
              {CAPSTONE_EXAM.map((q, qi) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-line bg-surface/40 p-4"
                >
                  <p className="text-[13px] font-semibold leading-5 text-ink">
                    {qi + 1}. {q.question}
                  </p>
                  <div className="mt-2.5 space-y-1.5">
                    {q.options.map((o, oi) => {
                      const sel = examPicks[qi] === oi;
                      let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
                      if (examSubmitted) {
                        if (oi === q.answer)
                          cls = "border-emerald-400/50 bg-emerald-400/10";
                        else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
                      } else if (sel) {
                        cls = "border-emerald-400/50 bg-emerald-400/10";
                      }
                      return (
                        <button
                          key={oi}
                          onClick={() => {
                            if (examSubmitted) return;
                            setExamPicks((p) =>
                              p.map((v, i) => (i === qi ? oi : v))
                            );
                          }}
                          className={`w-full rounded-lg border p-2.5 text-left text-[12.5px] leading-4 text-ink transition-colors ${cls} ${examSubmitted ? "cursor-default" : "cursor-pointer"}`}
                        >
                          {o}
                          {examSubmitted && oi === q.answer && (
                            <span className="ml-2 font-mono text-[9px] font-bold uppercase text-emerald-400">
                              key
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {examSubmitted && (
                    <p className="mt-2.5 border-t border-line pt-2 text-[12px] leading-5 text-muted">
                      {q.why}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {!examSubmitted ? (
              <button
                onClick={() =>
                  examPicks.every((p) => p !== null) && setExamSubmitted(true)
                }
                disabled={examPicks.some((p) => p === null)}
                className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
              >
                Submit to examiner
              </button>
            ) : (
              <button
                onClick={() => setDone(true)}
                className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
              >
                Close the case file
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
