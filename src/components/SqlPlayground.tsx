"use client";

import { useEffect, useRef, useState } from "react";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import { generate } from "@/components/DataLab";
import { generateChain } from "@/lib/chain-data";
import { SQL_CHALLENGES, type SqlChallenge } from "@/lib/sql-challenges";
import { CONTACTS, SQL_LESSONS, type SqlLesson } from "@/lib/sql-lessons";

const SEED = 42;

let SQL_PROMISE: Promise<SqlJsStatic> | null = null;
function getSql() {
  if (!SQL_PROMISE)
    SQL_PROMISE = initSqlJs({ locateFile: () => "/sql-wasm.wasm" });
  return SQL_PROMISE;
}

const fmtTs = (ms: number) =>
  new Date(ms).toISOString().slice(0, 16).replace("T", " ");

interface QueryResult {
  columns: string[];
  values: unknown[][];
}

function normRows(values: unknown[][]): string[] {
  return values.map((r) => r.map((v) => String(v)).join("|")).sort();
}

const SCHEMA_HINT: Record<string, string> = {
  transactions:
    "transactions(id, ts, customer, counterparty, type, amount, currency, channel, is_new_cp)",
  chain_transactions:
    "chain_transactions(tx_hash, block_number, block_time, from_address, to_address, value, token, chain)",
  contacts: "contacts(id, name, email, role, country)",
};

const TABLE_LABEL: Record<string, string> = {
  transactions: "bank ledger",
  chain_transactions: "on-chain table",
  contacts: "contacts directory",
};

type Mode = "lessons" | "investigate";

interface LiveCheck {
  err?: string;
  rows?: number;
  cols?: string[];
  goal?: boolean;
}

export default function SqlPlayground({
  initialLessonId,
  initialChallengeId,
}: {
  initialLessonId?: string;
  initialChallengeId?: string;
}) {
  const initLessonIdx = initialLessonId
    ? Math.max(
        0,
        SQL_LESSONS.findIndex((l) => l.id === initialLessonId)
      )
    : 0;
  const initChIdx = initialChallengeId
    ? Math.max(
        0,
        SQL_CHALLENGES.findIndex((c) => c.id === initialChallengeId)
      )
    : 0;
  const [ready, setReady] = useState(false);
  const [dbErr, setDbErr] = useState("");
  const dbRef = useRef<Database | null>(null);

  const [mode, setMode] = useState<Mode>(
    initialChallengeId ? "investigate" : "lessons"
  );

  // investigations state
  const [chIdx, setChIdx] = useState(initChIdx);
  const [invSql, setInvSql] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [verdict, setVerdict] = useState<"idle" | "pass" | "fail">("idle");
  const [err, setErr] = useState("");
  const [expectedCount, setExpectedCount] = useState<number | null>(null);
  const [passed, setPassed] = useState<Set<string>>(new Set());

  // lessons state
  const [lessonIdx, setLessonIdx] = useState(initLessonIdx);
  const [stepIdx, setStepIdx] = useState(0);
  const [sql, setSql] = useState("");
  const [live, setLive] = useState<LiveCheck | null>(null);
  const [doneSteps, setDoneSteps] = useState<Set<string>>(new Set());
  const [showHint, setShowHint] = useState(false);

  const challenge: SqlChallenge = SQL_CHALLENGES[chIdx];
  const bankCount = SQL_CHALLENGES.filter((c) => c.dataset === "bank").length;
  const lesson: SqlLesson = SQL_LESSONS[lessonIdx];
  const step = lesson.steps[stepIdx];
  const stepKey = `${lesson.id}:${stepIdx}`;
  const stepDone = doneSteps.has(stepKey);

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const SQL = await getSql();
        const db = new SQL.Database();

        db.run(
          "CREATE TABLE transactions (id INTEGER, ts TEXT, customer TEXT, counterparty TEXT, type TEXT, amount REAL, currency TEXT, channel TEXT, is_new_cp INTEGER)"
        );
        const stmt = db.prepare(
          "INSERT INTO transactions VALUES (?,?,?,?,?,?,?,?,?)"
        );
        for (const t of generate(SEED)) {
          stmt.run([
            t.id,
            fmtTs(t.ts),
            t.customer,
            t.counterparty,
            t.type,
            t.amount,
            t.currency,
            t.channel,
            t.isNewCp ? 1 : 0,
          ]);
        }
        stmt.free();

        db.run(
          "CREATE TABLE chain_transactions (tx_hash TEXT, block_number INTEGER, block_time TEXT, from_address TEXT, to_address TEXT, value REAL, token TEXT, chain TEXT)"
        );
        const cstmt = db.prepare(
          "INSERT INTO chain_transactions VALUES (?,?,?,?,?,?,?,?)"
        );
        for (const t of generateChain(SEED)) {
          cstmt.run([
            t.tx_hash,
            t.block_number,
            t.block_time,
            t.from_address,
            t.to_address,
            t.value,
            t.token,
            t.chain,
          ]);
        }
        cstmt.free();

        db.run(
          "CREATE TABLE contacts (id INTEGER, name TEXT, email TEXT, role TEXT, country TEXT)"
        );
        const pstmt = db.prepare(
          "INSERT INTO contacts VALUES (?,?,?,?,?)"
        );
        for (const c of CONTACTS) {
          pstmt.run([c.id, c.name, c.email, c.role, c.country]);
        }
        pstmt.free();

        if (!dead) {
          dbRef.current = db;
          setReady(true);
        }
      } catch (e) {
        if (!dead) setDbErr(String(e));
      }
    })();
    return () => {
      dead = true;
    };
  }, []);

  /* ---------------- lesson helpers ---------------- */

  const resetStep = () => {
    setSql("");
    setLive(null);
    setShowHint(false);
  };

  const gotoLesson = (i: number) => {
    setLessonIdx(i);
    setStepIdx(0);
    resetStep();
  };

  const gotoStep = (i: number) => {
    setStepIdx(i);
    resetStep();
  };

  // real-time syntax + goal check (debounced)
  useEffect(() => {
    if (mode !== "lessons" || !ready || !sql.trim()) {
      setLive(null);
      return;
    }
    const t = setTimeout(() => {
      const db = dbRef.current;
      if (!db) return;
      try {
        const res = db.exec(sql);
        if (!res.length) {
          setLive({ err: "Query produced no result set." });
          return;
        }
        const r = res[0];
        if (step.check === "result" && step.referenceSql) {
          const exp = db.exec(step.referenceSql)[0];
          const ok =
            normRows(r.values).join("\n") === normRows(exp.values).join("\n");
          setLive({
            rows: r.values.length,
            cols: r.columns,
            goal: ok,
          });
        } else {
          setLive({
            rows: r.values.length,
            cols: r.columns,
            goal: r.values.length > 0,
          });
        }
      } catch (e) {
        setLive({ err: String(e).replace(/^Error:\s*/i, "") });
      }
    }, 450);
    return () => clearTimeout(t);
  }, [sql, mode, ready, stepIdx, lessonIdx, step]);

  const completeStep = () => {
    if (!live?.goal) return;
    setDoneSteps((p) => new Set(p).add(stepKey));
    if (stepIdx + 1 < lesson.steps.length) {
      gotoStep(stepIdx + 1);
    } else {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "quiz", id: `sql-lesson/${lesson.id}` }),
      }).catch(() => {});
    }
  };

  /* ---------------- investigation helpers ---------------- */

  const pick = (i: number) => {
    setChIdx(i);
    setInvSql("");
    setResult(null);
    setVerdict("idle");
    setErr("");
    setExpectedCount(null);
  };

  const run = () => {
    const db = dbRef.current;
    if (!db || !invSql.trim() || busy) return;
    setBusy(true);
    setErr("");
    setVerdict("idle");
    setResult(null);
    try {
      const res = db.exec(invSql);
      if (!res.length || !res[0].values.length) {
        setResult({ columns: res[0]?.columns ?? [], values: [] });
        setErr("Query ran but returned no rows.");
        setBusy(false);
        return;
      }
      const got = res[0];
      setResult({ columns: got.columns, values: got.values });
      const exp = db.exec(challenge.referenceSql)[0];
      setExpectedCount(exp.values.length);
      const gotNorm = normRows(got.values);
      const expNorm = normRows(exp.values);
      const ok =
        gotNorm.length === expNorm.length &&
        gotNorm.every((r, i) => r === expNorm[i]);
      setVerdict(ok ? "pass" : "fail");
      if (ok) {
        setPassed((p) => new Set(p).add(challenge.id));
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "quiz",
            id: `sql-challenge/${challenge.id}`,
          }),
        }).catch(() => {});
      }
    } catch (e) {
      setErr(String(e).replace(/^Error:\s*/i, ""));
    } finally {
      setBusy(false);
    }
  };

  /* ---------------- render ---------------- */

  return (
    <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/5 to-transparent p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Hands-on playground
          </p>
          <h2 className="mt-1 text-xl font-bold text-ink">
            {mode === "lessons"
              ? "Guided SQL lessons — learn by doing"
              : "Investigation scenarios — write the query, crack the case"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {mode === "lessons"
              ? "Step-by-step lessons in the style of SQLBolt. Your query is checked live as you type — syntax errors and goal completion update in real time."
              : "Two live datasets in an in-browser SQLite engine: the bank ledger from the Data Lab, and a Dune-style on-chain table. Each challenge is a real analyst scenario — your SQL is checked against the reference answer."}
          </p>
        </div>
        {ready && mode === "investigate" && (
          <span className="rounded-full border border-line bg-surface/60 px-3 py-1 font-mono text-[11px] text-muted">
            {passed.size}/{SQL_CHALLENGES.length} solved
          </span>
        )}
      </div>

      {/* mode tabs */}
      <div className="mt-5 inline-flex rounded-lg border border-line bg-surface/60 p-1">
        {(
          [
            ["lessons", "📖 Lessons"],
            ["investigate", "🔍 Investigations"],
          ] as [Mode, string][]
        ).map(([m, label]) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
              mode === m
                ? "bg-emerald-400 text-zinc-950"
                : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!ready && !dbErr && (
        <p className="mt-6 text-sm text-muted">Loading SQL engine…</p>
      )}
      {dbErr && (
        <p className="mt-6 text-sm text-red-400">
          SQL engine failed to load: {dbErr}
        </p>
      )}

      {ready && mode === "lessons" && (
        <div className="mt-5 grid gap-5 lg:grid-cols-[220px_1fr]">
          {/* lesson + step nav */}
          <div className="space-y-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                Lessons
              </p>
              <div className="mt-2 space-y-1">
                {SQL_LESSONS.map((l, i) => {
                  const total = l.steps.length;
                  const done = l.steps.filter((_, s) =>
                    doneSteps.has(`${l.id}:${s}`)
                  ).length;
                  return (
                    <button
                      key={l.id}
                      onClick={() => gotoLesson(i)}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        i === lessonIdx
                          ? "border-emerald-400/60 bg-emerald-400/10 text-ink"
                          : "border-line bg-surface/50 text-muted hover:border-emerald-400/40 hover:text-ink"
                      }`}
                    >
                      <span className="block font-semibold">{l.title}</span>
                      <span className="mt-0.5 block font-mono text-[10px] text-faint">
                        {done}/{total} steps · {TABLE_LABEL[l.table]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
                Steps
              </p>
              <ol className="mt-2 space-y-1">
                {lesson.steps.map((s, i) => (
                  <li key={i}>
                    <button
                      onClick={() => gotoStep(i)}
                      className={`flex w-full items-center gap-2 rounded-lg border px-3 py-1.5 text-left text-[11px] transition-colors ${
                        i === stepIdx
                          ? "border-emerald-400/60 bg-emerald-400/10 text-ink"
                          : "border-line bg-surface/50 text-muted hover:text-ink"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-bold ${
                          doneSteps.has(`${lesson.id}:${i}`)
                            ? "bg-emerald-400 text-zinc-950"
                            : i === stepIdx
                              ? "border border-emerald-400 text-emerald-300"
                              : "border border-line text-faint"
                        }`}
                      >
                        {doneSteps.has(`${lesson.id}:${i}`) ? "✓" : i + 1}
                      </span>
                      <span className="truncate">{s.instruction.slice(0, 42)}…</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* lesson workspace */}
          <div>
            <div className="rounded-xl border border-line bg-surface/60 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                {lesson.title} · Step {stepIdx + 1}/{lesson.steps.length} ·{" "}
                {TABLE_LABEL[lesson.table]}
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-ink">
                {step.instruction}
              </p>
              <p className="mt-1 font-mono text-[11px] text-faint">
                Table: <code>{SCHEMA_HINT[lesson.table]}</code>
              </p>
              {showHint && step.hint && (
                <p className="mt-2 rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-xs text-amber-200">
                  💡 {step.hint}
                </p>
              )}
            </div>

            <textarea
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              spellCheck={false}
              placeholder={
                lesson.table === "contacts"
                  ? "SELECT *\nFROM contacts"
                  : lesson.table === "chain_transactions"
                    ? "SELECT chain, COUNT(*) AS txns\nFROM chain_transactions\nGROUP BY chain"
                    : "SELECT customer, SUM(amount) AS total\nFROM transactions\nGROUP BY customer"
              }
              className="mt-4 h-32 w-full resize-y rounded-xl border border-line bg-zinc-950/80 p-4 font-mono text-xs leading-5 text-emerald-200 outline-none placeholder:text-faint/50 focus:border-emerald-400/50"
            />

            {/* live status */}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {live?.err && (
                <span className="rounded-lg border border-red-400/40 bg-red-400/10 px-3 py-1.5 font-mono text-[11px] text-red-300">
                  ✗ {live.err}
                </span>
              )}
              {live && !live.err && !live.goal && (
                <span className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 font-mono text-[11px] text-amber-300">
                  Runs — {live.rows} row{live.rows === 1 ? "" : "s"} · goal not met yet
                </span>
              )}
              {live?.goal && (
                <span className="rounded-lg border border-emerald-400/50 bg-emerald-400/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                  ✓ Goal achieved — {live.rows} row{live.rows === 1 ? "" : "s"}
                </span>
              )}
              {!live && sql.trim() && (
                <span className="font-mono text-[11px] text-faint">checking…</span>
              )}
              <button
                onClick={() => setShowHint((v) => !v)}
                className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
              >
                {showHint ? "Hide hint" : "Need a hint?"}
              </button>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={completeStep}
                disabled={!live?.goal}
                className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {stepIdx + 1 < lesson.steps.length
                  ? "Complete step →"
                  : doneSteps.has(stepKey)
                    ? "Lesson complete ✓"
                    : "Finish lesson"}
              </button>
              {stepIdx === lesson.steps.length - 1 &&
                lesson.steps.every((_, i) => doneSteps.has(`${lesson.id}:${i}`)) && (
                  <span className="text-xs font-semibold text-emerald-300">
                    🏆 {lesson.title} complete — try the next lesson
                  </span>
                )}
            </div>
          </div>
        </div>
      )}

      {ready && mode === "investigate" && (
        <>
          {/* challenge picker */}
          <div className="mt-5 space-y-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Bank ledger scenarios ({bankCount})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SQL_CHALLENGES.map((c, i) =>
                c.dataset === "bank" ? (
                  <button
                    key={c.id}
                    onClick={() => pick(i)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      i === chIdx
                        ? "border-emerald-400/60 bg-emerald-400/10 text-ink"
                        : "border-line bg-surface/60 text-muted hover:border-emerald-400/40 hover:text-ink"
                    }`}
                  >
                    {passed.has(c.id) ? "✓ " : ""}
                    {c.title}
                  </button>
                ) : null
              )}
            </div>
            <p className="pt-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              On-chain scenarios — Dune-style ({SQL_CHALLENGES.length - bankCount})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SQL_CHALLENGES.map((c, i) =>
                c.dataset === "chain" ? (
                  <button
                    key={c.id}
                    onClick={() => pick(i)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      i === chIdx
                        ? "border-sky-400/60 bg-sky-400/10 text-ink"
                        : "border-line bg-surface/60 text-muted hover:border-sky-400/40 hover:text-ink"
                    }`}
                  >
                    {passed.has(c.id) ? "✓ " : ""}
                    ⛓ {c.title}
                  </button>
                ) : null
              )}
            </div>
          </div>

          {/* scenario + prompt */}
          <div className="mt-5 rounded-xl border border-line bg-surface/60 p-4">
            <p
              className={`text-[10px] font-mono font-semibold uppercase tracking-widest ${
                challenge.dataset === "chain" ? "text-sky-400" : "text-emerald-400"
              }`}
            >
              {challenge.dataset === "chain"
                ? "On-chain investigation · Dune-style"
                : "Bank investigation"}
            </p>
            <p className="mt-1.5 text-sm italic leading-6 text-body">
              {challenge.scenario}
            </p>
            <p className="mt-2 text-sm font-semibold text-ink">{challenge.prompt}</p>
            <p className="mt-2 font-mono text-[11px] text-faint">
              hint: {challenge.hint}
            </p>
          </div>

          {/* editor */}
          <textarea
            value={invSql}
            onChange={(e) => {
              setInvSql(e.target.value);
              setVerdict("idle");
              setResult(null);
              setErr("");
            }}
            spellCheck={false}
            placeholder={
              challenge.dataset === "chain"
                ? "SELECT block_time, from_address, to_address, value\nFROM chain_transactions\nWHERE ..."
                : "SELECT customer, SUM(amount) AS total\nFROM transactions\nGROUP BY customer\nORDER BY total DESC"
            }
            className="mt-4 h-32 w-full resize-y rounded-xl border border-line bg-zinc-950/80 p-4 font-mono text-xs leading-5 text-emerald-200 outline-none placeholder:text-faint/50 focus:border-emerald-400/50"
          />

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              onClick={run}
              disabled={busy || !invSql.trim()}
              className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
            >
              {busy ? "Running…" : "▶ Run query"}
            </button>
            <button
              onClick={() => pick(chIdx)}
              className="rounded-lg border border-line px-4 py-2 text-xs font-medium text-muted hover:text-ink"
            >
              Clear
            </button>
            {challenge.tryOn && (
              <a
                href={challenge.tryOn.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-sky-400 hover:underline"
              >
                {challenge.tryOn.label}
              </a>
            )}
            <span className="text-[11px] text-faint">
              Table:{" "}
              <code className="font-mono">{SCHEMA_HINT[challenge.dataset]}</code>
            </span>
          </div>

          {/* verdict */}
          {verdict === "pass" && (
            <div className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 p-4">
              <p className="text-sm font-semibold text-emerald-300">
                ✓ Case cracked — your result set matches the reference exactly.
              </p>
              <p className="mt-1 text-xs leading-5 text-muted">{challenge.explain}</p>
              {chIdx < SQL_CHALLENGES.length - 1 ? (
                <button
                  onClick={() => pick(chIdx + 1)}
                  className="mt-3 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
                >
                  Next scenario →
                </button>
              ) : (
                <p className="mt-3 text-xs font-semibold text-emerald-300">
                  🏆 All scenarios solved — you&apos;re ready for real data.
                </p>
              )}
            </div>
          )}
          {verdict === "fail" && (
            <div className="mt-4 rounded-lg border border-amber-400/40 bg-amber-400/10 p-4">
              <p className="text-sm font-semibold text-amber-300">
                Not quite — expected {expectedCount} row
                {expectedCount === 1 ? "" : "s"}.
              </p>
              <p className="mt-1 text-xs leading-5 text-muted">
                Check your WHERE filters, aggregation and ordering. The hint
                above points at the pattern.
              </p>
            </div>
          )}
          {err && (
            <p className="mt-4 rounded-lg border border-red-400/40 bg-red-400/10 p-3 font-mono text-xs text-red-300">
              {err}
            </p>
          )}

          {/* results */}
          {result && result.values.length > 0 && (
            <div className="mt-4 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface-2/60 text-left text-[10px] uppercase tracking-wide text-muted">
                    {result.columns.map((c) => (
                      <th key={c} className="px-3 py-2 font-medium">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {result.values.slice(0, 50).map((r, i) => (
                    <tr key={i} className="hover:bg-surface-2/40">
                      {r.map((v, j) => (
                        <td key={j} className="px-3 py-1.5 font-mono text-muted">
                          {String(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.values.length > 50 && (
                <p className="border-t border-line px-3 py-2 text-[11px] text-faint">
                  Showing 50 of {result.values.length} rows
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
