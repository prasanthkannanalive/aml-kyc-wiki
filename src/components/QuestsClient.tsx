"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { QUESTS, type Quest } from "@/lib/quests";

interface Submission {
  id: string;
  questId?: string;
  status: "pending" | "approved" | "rejected";
}

const STATUS_STYLE: Record<string, string> = {
  pending: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  approved: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  rejected: "border-red-400/40 bg-red-400/10 text-red-300",
};

function statusLabel(s?: Submission): string {
  if (!s) return "";
  if (s.status === "pending") return "Under review";
  if (s.status === "approved") return "Approved";
  return "Not approved — resubmit";
}

export default function QuestsClient() {
  const [user, setUser] = useState<{ id: string; name: string } | null>(null);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [proof, setProof] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      fetch("/api/auth/me")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.user) setUser(d.user);
          setLoaded(true);
        })
        .catch(() => setLoaded(true));
      fetch("/api/quests")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.submissions) setSubs(d.submissions);
        })
        .catch(() => {});
    });
  }, []);

  const byQuest = useMemo(() => {
    const m = new Map<string, Submission>();
    for (const s of subs) {
      if (s.questId && !m.has(s.questId)) m.set(s.questId, s);
    }
    return m;
  }, [subs]);

  const earnedXp = QUESTS.reduce(
    (sum, q) => sum + (byQuest.get(q.id)?.status === "approved" ? q.xp : 0),
    0
  );
  const pendingXp = QUESTS.reduce(
    (sum, q) => sum + (byQuest.get(q.id)?.status === "pending" ? q.xp : 0),
    0
  );
  const doneCount = QUESTS.filter((q) => byQuest.get(q.id)?.status === "approved").length;

  function openForm(id: string) {
    setOpen(id);
    setUrl("");
    setProof("");
    setMsg(null);
  }

  async function submit(q: Quest) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/quests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questId: q.id, proof, url }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        setMsg({ ok: true, text: "Proof submitted — XP lands once it's verified." });
        setSubs((prev) => [
          { id: `local-${q.id}`, questId: q.id, status: "pending" },
          ...prev,
        ]);
        setOpen(null);
      } else {
        setMsg({ ok: false, text: d.error || "Submission failed — try again." });
      }
    } catch {
      setMsg({ ok: false, text: "Network error — try again." });
    } finally {
      setBusy(false);
    }
  }

  if (!loaded) {
    return <div className="py-16 text-center text-sm text-zinc-500">Loading quests…</div>;
  }

  return (
    <div className="space-y-5">
      {/* header / XP summary */}
      <div className="rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-400/10 to-transparent p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-zinc-100">Quest Matrix</h2>
            <p className="mt-1 max-w-xl text-xs leading-5 text-zinc-400">
              Earn XP for actions that build the commons — Product Hunt momentum,
              social proof, niche community reach and backlinks. Every quest is
              verified before XP counts.
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-3xl font-bold text-emerald-300">
              {user ? earnedXp : "—"}
              <span className="ml-1 text-sm font-medium text-zinc-500">XP</span>
            </p>
            <p className="text-[11px] text-zinc-500">
              {doneCount}/{QUESTS.length} quests verified
              {pendingXp > 0 && ` · ${pendingXp} XP pending review`}
            </p>
          </div>
        </div>
      </div>

      {!user && (
        <div className="rounded-xl border border-amber-400/30 bg-amber-400/5 px-4 py-3 text-center text-xs text-amber-200">
          <Link href="/login" className="font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200">
            Sign in
          </Link>{" "}
          to submit quest proof and earn XP.
        </div>
      )}

      {/* quest cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {QUESTS.map((q, i) => {
          const sub = byQuest.get(q.id);
          const approved = sub?.status === "approved";
          const pending = sub?.status === "pending";
          const rejected = sub?.status === "rejected";
          const isOpen = open === q.id;
          return (
            <div
              key={q.id}
              className={`flex flex-col rounded-2xl border p-5 transition-colors ${
                approved
                  ? "border-emerald-400/40 bg-emerald-400/5"
                  : "border-zinc-700/60 bg-zinc-900/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                    Quest {i + 1}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-zinc-100">{q.title}</h3>
                </div>
                <span className="shrink-0 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                  +{q.xp} XP
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-400">{q.tagline}</p>

              <ol className="mt-3 space-y-1.5">
                {q.steps.map((s, j) => (
                  <li key={j} className="flex gap-2 text-xs leading-5 text-zinc-400">
                    <span className="mt-0.5 font-mono text-[10px] text-emerald-400">
                      {String(j + 1).padStart(2, "0")}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>

              <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                  Proof needed
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">{q.proof}</p>
                <p className="mt-1 text-[10px] italic text-zinc-600">{q.benefit}</p>
              </div>

              {sub && (
                <p
                  className={`mt-3 inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLE[sub.status]}`}
                >
                  {statusLabel(sub)}
                  {approved && ` · +${q.xp} XP earned`}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {q.href.startsWith("http") ? (
                  <a
                    href={q.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-zinc-800"
                  >
                    {q.cta} ↗
                  </a>
                ) : (
                  <Link
                    href={q.href}
                    className="rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-zinc-800"
                  >
                    {q.cta} →
                  </Link>
                )}
                {user && !approved && !pending && (
                  <button
                    onClick={() => (isOpen ? setOpen(null) : openForm(q.id))}
                    className="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
                  >
                    {rejected ? "Resubmit proof" : "Submit proof"}
                  </button>
                )}
              </div>

              {isOpen && user && (
                <div className="mt-3 space-y-2 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-3">
                  {q.proofKind !== "text" && (
                    <input
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https:// link to the post / review / article"
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-400/50 focus:outline-none"
                    />
                  )}
                  <textarea
                    value={proof}
                    onChange={(e) => setProof(e.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder={
                      q.proofKind === "url"
                        ? "Anything the reviewer should know (optional)"
                        : "Describe the proof — e.g. PH username, group name, referred emails"
                    }
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-400/50 focus:outline-none"
                  />
                  {msg && (
                    <p className={`text-[11px] ${msg.ok ? "text-emerald-300" : "text-red-300"}`}>
                      {msg.text}
                    </p>
                  )}
                  <button
                    onClick={() => submit(q)}
                    disabled={busy || proof.trim().length < 3}
                    className="rounded-lg bg-emerald-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
                  >
                    {busy ? "Submitting…" : `Submit for +${q.xp} XP`}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-center text-[11px] leading-5 text-zinc-600">
        XP is credited after review — we verify the link actually points at a
        genuine post. Fake or unrelated submissions are rejected. Quest XP is
        separate from course XP and is shown on this page only.
      </p>
    </div>
  );
}
