"use client";

import { useState } from "react";
import Link from "next/link";
import {
  STRUCTURE_EXERCISES as STRUCTURE_EXERCISES_SRC,
  allPersons,
  type StructNode,
} from "@/lib/structure-lab-data";

/* ------------------------------------------------------------------ */
/* Corporate Structure & UBO Lab — unwrap ownership trees like a KYB  */
/* analyst: identify beneficial owners under the threshold, compute   */
/* indirect stakes, and spot nominees/trusts/circular structures.     */
/* ------------------------------------------------------------------ */

const KIND_STYLE: Record<StructNode["kind"], string> = {
  entity: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  person: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  trust: "border-violet-400/40 bg-violet-400/10 text-violet-300",
  nominee: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};

function Node({ n, depth }: { n: StructNode; depth: number }) {
  return (
    <li>
      <div
        className="flex flex-wrap items-center gap-2 py-1"
        style={{ paddingLeft: depth * 18 }}
      >
        {depth > 0 && (
          <span className="font-mono text-[10px] text-faint">
            └ {n.pct}%
          </span>
        )}
        <span
          className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${KIND_STYLE[n.kind]}`}
        >
          {n.kind}
        </span>
        <span className="text-[13px] font-medium text-ink">{n.name}</span>
        {n.note && (
          <span className="text-[11px] text-amber-300/90">· {n.note}</span>
        )}
      </div>
      {n.children && n.children.length > 0 && (
        <ul>
          {n.children.map((c) => (
            <Node key={c.id} n={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

function pctOptions(answer: number): number[] {
  const set = new Set<number>([answer]);
  for (const d of [-15, -10, -5, 5, 10, 15, 20]) {
    const v = answer + d;
    if (v > 0 && v <= 100) set.add(v);
  }
  return [...set].sort((a, b) => a - b).slice(0, 5);
}

export default function StructureLab({ preview = false }: { preview?: boolean }) {
  // Free preview: non-Pro users unwrap the first structure only.
  const STRUCTURE_EXERCISES = preview ? STRUCTURE_EXERCISES_SRC.slice(0, 1) : STRUCTURE_EXERCISES_SRC;
  const [idx, setIdx] = useState(0);
  const [pickedPersons, setPickedPersons] = useState<Set<string>>(new Set());
  const [pickedPct, setPickedPct] = useState<number | null>(null);
  const [pickedAction, setPickedAction] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const ex = STRUCTURE_EXERCISES[idx];
  const q = ex.question;

  const persons = q.type === "ubo" ? allPersons(ex.root) : [];

  const isCorrect = (): boolean => {
    if (!submitted) return false;
    if (q.type === "ubo") {
      if (pickedPersons.size !== q.answerIds.length) return false;
      return q.answerIds.every((id) => pickedPersons.has(id));
    }
    if (q.type === "pct") return pickedPct === q.answer;
    return q.options[pickedAction ?? -1] === q.answer;
  };

  const submit = () => {
    if (submitted) return;
    const ok =
      q.type === "ubo"
        ? pickedPersons.size === q.answerIds.length &&
          q.answerIds.every((id) => pickedPersons.has(id))
        : q.type === "pct"
          ? pickedPct === q.answer
          : pickedAction !== null && q.options[pickedAction] === q.answer;
    if (ok) setScore((s) => s + 1);
    setSubmitted(true);
  };

  const canSubmit =
    q.type === "ubo"
      ? pickedPersons.size > 0
      : q.type === "pct"
        ? pickedPct !== null
        : pickedAction !== null;

  const next = () => {
    if (idx === STRUCTURE_EXERCISES.length - 1) {
      setDone(true);
      return;
    }
    setIdx((i) => i + 1);
    setPickedPersons(new Set());
    setPickedPct(null);
    setPickedAction(null);
    setSubmitted(false);
  };

  const reset = () => {
    setIdx(0);
    setPickedPersons(new Set());
    setPickedPct(null);
    setPickedAction(null);
    setSubmitted(false);
    setScore(0);
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / STRUCTURE_EXERCISES.length) * 100);
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Structure review complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct === 100
            ? "UBO-grade analyst"
            : pct >= 70
              ? "Solid unwrapping"
              : pct >= 40
                ? "Missed the control layer"
                : "Re-walk the ownership math"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {score}/{STRUCTURE_EXERCISES.length} structures resolved correctly.
          In production KYB, every missed UBO is a regulatory finding — and
          every nominee you accept at face value is an enforcement referral
          waiting to happen.
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Run the structures again
        </button>
        {preview && (
          <Link
            href="/pricing#get-pro"
            className="mt-3 block rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Unlock all {STRUCTURE_EXERCISES_SRC.length} structures with Pro →
          </Link>
        )}
      </div>
    );
  }

  const correct = isCorrect();

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          UBO Lab · structure {idx + 1}/{STRUCTURE_EXERCISES.length}
        </p>
        <div className="flex gap-1">
          {STRUCTURE_EXERCISES.map((e, i) => (
            <span
              key={e.id}
              className={`h-1.5 w-4 rounded-full ${
                i < idx
                  ? "bg-emerald-400/70"
                  : i === idx
                    ? "bg-emerald-400/60"
                    : "bg-zinc-700"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold text-ink">{ex.title}</h3>
        <p className="mt-1 text-[13px] leading-5 text-muted">{ex.context}</p>
        <p className="mt-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Ownership tree · UBO threshold {ex.threshold}%
        </p>

        <div className="mt-2 rounded-xl border border-line bg-black/30 p-3">
          <ul>
            <Node n={ex.root} depth={0} />
          </ul>
        </div>

        <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          {q.prompt}
        </p>

        {q.type === "ubo" && (
          <div className="mt-2 space-y-1.5">
            {persons.map((p) => {
              const sel = pickedPersons.has(p.id);
              const isAnswer = q.type === "ubo" && q.answerIds.includes(p.id);
              let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
              if (submitted) {
                if (isAnswer) cls = "border-emerald-400/50 bg-emerald-400/10";
                else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
              } else if (sel) {
                cls = "border-emerald-400/50 bg-emerald-400/10";
              }
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    if (submitted) return;
                    setPickedPersons((s) => {
                      const n = new Set(s);
                      if (n.has(p.id)) n.delete(p.id);
                      else n.add(p.id);
                      return n;
                    });
                  }}
                  className={`flex w-full items-center gap-2 rounded-xl border p-2.5 text-left text-[13px] font-medium text-ink transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                      sel ? "border-emerald-400 bg-emerald-400/20 text-emerald-300" : "border-zinc-600"
                    }`}
                  >
                    {sel ? "✓" : ""}
                  </span>
                  {p.name}
                  {p.note && (
                    <span className="text-[11px] font-normal text-faint">
                      {p.note}
                    </span>
                  )}
                  {submitted && isAnswer && (
                    <span className="ml-auto font-mono text-[9px] font-bold uppercase text-emerald-400">
                      UBO
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {q.type === "pct" && (
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {pctOptions(q.answer).map((v) => {
              const sel = pickedPct === v;
              let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
              if (submitted) {
                if (v === q.answer) cls = "border-emerald-400/50 bg-emerald-400/10";
                else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
              } else if (sel) {
                cls = "border-emerald-400/50 bg-emerald-400/10";
              }
              return (
                <button
                  key={v}
                  onClick={() => !submitted && setPickedPct(v)}
                  disabled={submitted}
                  className={`rounded-xl border p-3 text-center text-sm font-bold text-ink transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
                >
                  {v}%
                </button>
              );
            })}
          </div>
        )}

        {q.type === "action" && (
          <div className="mt-2 space-y-2">
            {q.options.map((o, i) => {
              const sel = pickedAction === i;
              const isAnswer = submitted && o === q.answer;
              let cls = "border-line bg-surface/40 hover:border-emerald-400/40";
              if (submitted) {
                if (o === q.answer) cls = "border-emerald-400/50 bg-emerald-400/10";
                else if (sel) cls = "border-rose-400/50 bg-rose-400/10";
              } else if (sel) {
                cls = "border-emerald-400/50 bg-emerald-400/10";
              }
              return (
                <button
                  key={i}
                  onClick={() => !submitted && setPickedAction(i)}
                  disabled={submitted}
                  className={`w-full rounded-xl border p-3 text-left text-[13px] font-medium leading-5 text-ink transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
                >
                  {o}
                  {isAnswer && (
                    <span className="ml-2 font-mono text-[9px] font-bold uppercase text-emerald-400">
                      key
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {!submitted ? (
          <button
            onClick={submit}
            disabled={!canSubmit}
            className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
          >
            Resolve the structure
          </button>
        ) : (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              correct
                ? "border-emerald-400/30 bg-emerald-400/5"
                : "border-rose-400/30 bg-rose-400/5"
            }`}
          >
            <p
              className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                correct ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {correct ? "Structure resolved" : "Ownership read was wrong"}
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-muted">
              {ex.explanation}
            </p>
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx === STRUCTURE_EXERCISES.length - 1
                ? "See lab score"
                : "Next structure"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
