"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { TeamAssignment } from "@/lib/db";

const PRACTICE_TARGETS: [string, string][] = [
  ["TM Console shift — work the alert queue", "/tm-console"],
  ["SQL IDE — run the AML query lessons", "/sql"],
  ["Alert Sandbox — triage mock alerts", "/sandbox"],
  ["Playground — 100 judgment scenarios", "/playground"],
  ["Data Lab — tune detection rules", "/labs"],
  ["Job Simulation — full analyst shift", "/job-simulation"],
  ["Cert Mock — timed exam practice", "/cert-mocks"],
  ["SAR Writer — draft a filing", "/sar-writer"],
  ["Crypto Risk Spotter — tag the typologies", "/crypto-risk"],
  ["Daily Challenge — today's 5 alerts", "/challenge"],
];

export default function TeamAssignments({
  teamId,
  isManager,
  userId,
  memberNames,
  assignments,
}: {
  teamId: string;
  isManager: boolean;
  userId: string;
  memberNames: Record<string, string>;
  assignments: TeamAssignment[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState(PRACTICE_TARGETS[0][0]);
  const [href, setHref] = useState(PRACTICE_TARGETS[0][1]);
  const [note, setNote] = useState("");
  const [due, setDue] = useState("");

  const post = async (payload: Record<string, string>) => {
    setBusy(true);
    try {
      await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, ...payload }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  if (assignments.length === 0 && !isManager) return null;

  return (
    <div className="border-t border-line/60 px-5 py-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Practice assignments {assignments.length > 0 && `· ${assignments.length}`}
        </p>
        {isManager && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="rounded-md border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
          >
            {showForm ? "Cancel" : "+ Assign practice"}
          </button>
        )}
      </div>

      {showForm && isManager && (
        <div className="mt-3 rounded-xl border border-line bg-surface/50 p-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={href}
              onChange={(e) => {
                const t = PRACTICE_TARGETS.find(([, h]) => h === e.target.value);
                setHref(e.target.value);
                if (t) setTitle(t[0]);
              }}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
            >
              {PRACTICE_TARGETS.map(([label, h]) => (
                <option key={h} value={h}>{label}</option>
              ))}
            </select>
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
            />
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Assignment title"
            className="mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note for the team (optional) — e.g. focus on structuring alerts"
            className="mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
          <button
            disabled={busy || !title.trim()}
            onClick={() =>
              post({ action: "assign", aTitle: title, aHref: href, aNote: note, aDue: due }).then(() => {
                setShowForm(false);
                setNote("");
                setDue("");
              })
            }
            className="mt-3 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-50"
          >
            Assign to team
          </button>
        </div>
      )}

      {assignments.length > 0 && (
        <ul className="mt-3 space-y-2">
          {assignments.map((a) => {
            const done = !!a.completions[userId];
            const doneCount = Object.keys(a.completions).length;
            const overdue = a.dueDate && !done && a.dueDate < new Date().toISOString().slice(0, 10);
            return (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line/70 bg-surface/40 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <Link href={a.href} className="text-sm font-medium text-emerald-300 hover:underline">
                    {a.title}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {doneCount}/{Object.keys(memberNames).length || "?"} done
                    {a.dueDate && (
                      <span className={overdue ? "ml-2 font-medium text-rose-400" : "ml-2 text-faint"}>
                        due {a.dueDate}
                      </span>
                    )}
                    {a.note && <span className="ml-2 text-faint">— {a.note}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isManager && (
                    <button
                      onClick={() => post({ action: "unassign", assignId: a.id })}
                      disabled={busy}
                      className="text-[11px] text-faint transition-colors hover:text-rose-300"
                    >
                      remove
                    </button>
                  )}
                  {!done ? (
                    <button
                      onClick={() => post({ action: "complete", assignId: a.id })}
                      disabled={busy}
                      className="rounded-md border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20 disabled:opacity-50"
                    >
                      Mark done
                    </button>
                  ) : (
                    <button
                      onClick={() => post({ action: "uncomplete", assignId: a.id })}
                      disabled={busy}
                      className="rounded-md border border-emerald-400/40 bg-emerald-400/20 px-2.5 py-1 text-[11px] font-medium text-emerald-300"
                    >
                      ✓ Done · undo
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
