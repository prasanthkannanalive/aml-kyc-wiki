"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DOC_LESSONS } from "@/lib/doc-studio";

const LS_KEY = "aml-docstudio-v1";

interface DocState {
  read: number[];
  passed: boolean;
}

function loadStates(): Record<string, DocState> {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export default function DocStudio() {
  const [docId, setDocId] = useState<string | null>(null);
  const [states, setStates] = useState<Record<string, DocState>>({});
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  useEffect(() => {
    const s = loadStates();
    queueMicrotask(() => setStates(s));
  }, []);

  const doc = useMemo(
    () => DOC_LESSONS.find((d) => d.id === docId) ?? null,
    [docId]
  );
  const st = docId ? states[docId] : undefined;

  const save = (id: string, next: DocState) => {
    setStates((s) => {
      const merged = { ...s, [id]: next };
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(merged));
      } catch {}
      return merged;
    });
  };

  const toggleRead = (i: number) => {
    if (!doc) return;
    const cur = st ?? { read: [], passed: false };
    const read = cur.read.includes(i)
      ? cur.read.filter((x) => x !== i)
      : [...cur.read, i].sort((a, b) => a - b);
    save(doc.id, { ...cur, read });
  };

  const allRead = !!doc && doc.sections.every((_, i) => st?.read.includes(i));

  const answer = (oi: number) => {
    if (!doc || picked !== null) return;
    setPicked(oi);
    setAnswered((n) => n + 1);
    if (oi === doc.checks[qi].answer) setScore((s) => s + 1);
  };

  const nextQ = () => {
    setPicked(null);
    setQi((i) => Math.min(i + 1, doc!.checks.length - 1));
  };

  const finishQuiz = () => {
    if (!doc) return;
    const passed = score >= Math.ceil(doc.checks.length * 0.6);
    save(doc.id, { read: doc.sections.map((_, i) => i), passed });
    setQi(0);
    setPicked(null);
    setScore(0);
    setAnswered(0);
  };

  /* ---------- doc picker ---------- */
  if (!doc) {
    const done = DOC_LESSONS.filter((d) => states[d.id]?.passed).length;
    return (
      <div>
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-faint">
            {done}/{DOC_LESSONS.length} mastered
          </p>
          <p className="text-[11px] text-faint">
            Read → check yourself → keep the PDF as reference
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {DOC_LESSONS.map((d) => {
            const s = states[d.id];
            const pct = s
              ? Math.round((s.read.length / d.sections.length) * 100)
              : 0;
            return (
              <button
                key={d.id}
                onClick={() => {
                  setDocId(d.id);
                  setQi(0);
                  setPicked(null);
                  setScore(0);
                  setAnswered(0);
                }}
                className="group rounded-2xl border border-line bg-surface/50 p-4 text-left transition-colors hover:border-emerald-400/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={`font-mono text-[9px] font-bold uppercase tracking-widest ${d.accent}`}>
                      {d.source} · {d.year}
                    </p>
                    <h3 className="mt-1 text-sm font-bold leading-5 text-ink">
                      {d.title}
                    </h3>
                  </div>
                  {s?.passed && (
                    <span className="shrink-0 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                      ✓
                    </span>
                  )}
                </div>
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-muted">
                  {d.why}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[9px] text-faint">
                    {d.minutes} min
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ---------- doc reader ---------- */
  const check = doc.checks[qi];
  const quizDone = answered >= doc.checks.length;

  return (
    <div>
      {/* doc header */}
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-line bg-surface/50 p-5">
        <div>
          <p className={`font-mono text-[10px] font-bold uppercase tracking-widest ${doc.accent}`}>
            {doc.source} · {doc.year} · {doc.sections.length} sections ·{" "}
            {doc.checks.length} checks
          </p>
          <h2 className="mt-1 text-lg font-bold text-ink">{doc.title}</h2>
          <p className="mt-1 max-w-xl text-[12px] leading-5 text-muted">{doc.why}</p>
        </div>
        <div className="flex gap-2">
          <a
            href={doc.pdf}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-line px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:text-ink"
          >
            Full PDF ↗
          </a>
          <button
            onClick={() => setDocId(null)}
            className="rounded-lg border border-line px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:text-ink"
          >
            ← All docs
          </button>
        </div>
      </div>

      {/* sections */}
      <div className="mt-4 space-y-3">
        {doc.sections.map((sec, i) => {
          const read = st?.read.includes(i);
          return (
            <div
              key={i}
              className={`rounded-xl border p-4 transition-colors ${
                read ? "border-emerald-400/25 bg-emerald-400/5" : "border-line bg-surface/40"
              }`}
            >
              <button
                onClick={() => toggleRead(i)}
                className="flex w-full items-center gap-3 text-left"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold ${
                    read
                      ? "border-emerald-400 bg-emerald-400 text-zinc-950"
                      : "border-line text-faint"
                  }`}
                >
                  {read ? "✓" : i + 1}
                </span>
                <span className="text-sm font-semibold text-ink">{sec.title}</span>
                <span className="ml-auto text-[10px] text-faint">
                  {read ? "read" : "tap to mark read"}
                </span>
              </button>
              <ul className="mt-3 space-y-1.5 pl-8">
                {sec.points.map((p, j) => (
                  <li key={j} className="flex gap-2 text-[12.5px] leading-5 text-body">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400/60" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* checkpoint quiz */}
      <div className="mt-5 rounded-2xl border border-emerald-400/25 bg-emerald-400/5 p-5">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-400">
            Checkpoint {Math.min(qi + 1, doc.checks.length)}/{doc.checks.length}
            {answered > 0 && ` · score ${score}/${answered}`}
          </p>
          {!allRead && (
            <p className="text-[10px] text-amber-300/90">
              mark all sections read to unlock the pass
            </p>
          )}
        </div>

        {quizDone ? (
          <div className="mt-4">
            <p className="text-sm font-bold text-ink">
              {score >= Math.ceil(doc.checks.length * 0.6)
                ? `✓ ${doc.title} mastered — ${score}/${doc.checks.length}`
                : `Score ${score}/${doc.checks.length} — review the sections and retake`}
            </p>
            <div className="mt-3 flex gap-2">
              {score < Math.ceil(doc.checks.length * 0.6) && (
                <button
                  onClick={() => {
                    setQi(0);
                    setPicked(null);
                    setScore(0);
                    setAnswered(0);
                  }}
                  className="rounded-lg bg-emerald-400 px-4 py-2 text-[12px] font-semibold text-zinc-950 hover:bg-emerald-300"
                >
                  Retake checks →
                </button>
              )}
              <button
                onClick={() => setDocId(null)}
                className="rounded-lg border border-line px-4 py-2 text-[12px] font-semibold text-muted hover:text-ink"
              >
                Next document →
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm font-semibold leading-6 text-ink">{check.q}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {check.options.map((opt, oi) => {
                const isAnswer = oi === check.answer;
                const isPicked = picked === oi;
                return (
                  <button
                    key={oi}
                    onClick={() => answer(oi)}
                    disabled={picked !== null}
                    className={`rounded-xl border px-4 py-3 text-left text-[12.5px] font-medium transition-colors ${
                      picked !== null
                        ? isAnswer
                          ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300"
                          : isPicked
                            ? "border-red-400/50 bg-red-400/10 text-red-300"
                            : "border-line text-muted"
                        : "border-line bg-surface/60 text-body hover:border-emerald-400/40 hover:text-ink"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <div className="mt-3 rounded-xl border border-line bg-surface/60 px-4 py-3">
                <p className="text-[12px] leading-5 text-muted">{check.explain}</p>
                <button
                  onClick={nextQ}
                  className="mt-2 rounded-lg bg-emerald-500/15 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/40 hover:bg-emerald-500/25"
                >
                  {qi + 1 >= doc.checks.length ? "Finish →" : "Next check →"}
                </button>
              </div>
            )}
          </>
        )}

        {quizDone && allRead && (
          <button
            onClick={finishQuiz}
            className="mt-3 rounded-lg bg-emerald-400 px-4 py-2 text-[12px] font-semibold text-zinc-950 hover:bg-emerald-300"
          >
            Mark {doc.title} complete ✓
          </button>
        )}
      </div>

      <p className="mt-4 text-center text-[11px] text-faint">
        Distilled study notes — always verify against the{" "}
        <a href={doc.pdf} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline">
          source PDF
        </a>
        .{" "}
        <Link href="/library" className="text-emerald-400 hover:underline">
          Full resource library →
        </Link>
      </p>
    </div>
  );
}
