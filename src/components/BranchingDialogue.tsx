"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Confetti from "@/components/Confetti";

/* Ink-style branching dialogue — passages + choices route to different
 * nodes; a trust score tracks how well the analyst probes. */

type Choice = { label: string; next: string; score: number; feedback?: string };
type Node = {
  id: string;
  speaker: "analyst" | "customer" | "system";
  text: string;
  choices?: Choice[];
  next?: string;
  end?: { title: string; body: string; href: string; cta: string };
};

const NODES: Record<string, Node> = {
  start: {
    id: "start",
    speaker: "system",
    text: "EDD Case EDD-2214 — 'Meridian Trading FZE'. Customer requests $2.4M transfer to a newly formed Cyprus entity. CDD is complete; PEP screen clean; adverse media none. The file flags: UBO changed 3 weeks ago, declared revenue inconsistent with transaction velocity. Time to interview the customer.",
    next: "q1",
  },
  q1: {
    id: "q1",
    speaker: "analyst",
    text: "\"Can you walk me through the source of the $2.4M — where did these funds originate?\"",
    choices: [
      {
        label: "Ask for bank statements + sale agreements for the underlying assets",
        next: "a1_good",
        score: 2,
        feedback: "Document-first. Verifiable SoF beats verbal explanations every time.",
      },
      {
        label: "Accept 'business profits' and move on",
        next: "a1_bad",
        score: -1,
        feedback: "Undocumented assertion — the most common EDD failure.",
      },
      {
        label: "Ask if they use crypto at all",
        next: "a1_neutral",
        score: 0,
        feedback: "Premature — no crypto indicators in the file yet.",
      },
    ],
  },
  a1_good: {
    id: "a1_good",
    speaker: "customer",
    text: "\"Of course — I'll send the property sale agreement and six months of statements tomorrow.\"",
    next: "q2",
  },
  a1_bad: {
    id: "a1_bad",
    speaker: "customer",
    text: "\"It's just accumulated business profits over the years, nothing special to show.\"",
    next: "q2",
  },
  a1_neutral: {
    id: "a1_neutral",
    speaker: "customer",
    text: "\"We don't deal in crypto — all our business is conventional trade.\"",
    next: "q2",
  },
  q2: {
    id: "q2",
    speaker: "analyst",
    text: "\"The UBO on file changed three weeks ago — from Mr. Rahman to a holding company in Seychelles. Can you explain the restructure?\"",
    choices: [
      {
        label: "Probe: who controls the Seychelles entity? Request its registry filing",
        next: "a2_good",
        score: 2,
        feedback: "Follow the ownership chain — the entity is just a wrapper until you see through it.",
      },
      {
        label: "Accept the explanation — restructures are normal",
        next: "a2_bad",
        score: -1,
        feedback: "Timing is the tell: ownership changed weeks before a $2.4M outbound transfer.",
      },
      {
        label: "Note it for the file and continue",
        next: "a2_neutral",
        score: 0,
        feedback: "Documented but unexplored — weak EDD.",
      },
    ],
  },
  a2_good: {
    id: "a2_good",
    speaker: "customer",
    text: "\"Hmm — the new holding company... I'll need to check who the directors are. It's a bit complicated.\"",
    next: "q3",
  },
  a2_bad: {
    id: "a2_bad",
    speaker: "customer",
    text: "\"Just tax planning — we moved the structure for efficiency. Nothing to worry about.\"",
    next: "q3",
  },
  a2_neutral: {
    id: "a2_neutral",
    speaker: "customer",
    text: "\"The details are with our lawyer — I can send whatever you need.\"",
    next: "q3",
  },
  q3: {
    id: "q3",
    speaker: "analyst",
    text: "\"Your declared annual revenue is $800k, but transaction velocity suggests $4M+. Which is accurate?\"",
    choices: [
      {
        label: "Treat the discrepancy as presumed misrepresentation — restrict pending verification",
        next: "a3_good",
        score: 2,
        feedback: "Revenue inconsistency + ownership change + large outbound = act, don't just note.",
      },
      {
        label: "Give the benefit of the doubt — maybe revenue grew",
        next: "a3_bad",
        score: -1,
        feedback: "Growth doesn't explain a 5x gap with a shell recipient.",
      },
      {
        label: "Ask for audited financials before deciding",
        next: "a3_neutral",
        score: 1,
        feedback: "Reasonable — but pair it with interim restrictions, not just a request.",
      },
    ],
  },
  a3_good: {
    id: "a3_good",
    speaker: "customer",
    text: "\"Look, the business is complicated — can we just process this transfer?\"",
    next: "end",
  },
  a3_bad: {
    id: "a3_bad",
    speaker: "customer",
    text: "\"The $4M figure must be a mistake — our real revenue is around $800k.\"",
    next: "end",
  },
  a3_neutral: {
    id: "a3_neutral",
    speaker: "customer",
    text: "\"I'll have our accountant prepare the financials — should be ready next week.\"",
    next: "end",
  },
  end: {
    id: "end",
    speaker: "system",
    text: "Interview complete. The file now contains: unexplained SoF, a shell-company UBO change timed before a large transfer, and a 5x revenue discrepancy. The Cyprus entity's registry shows the Seychelles holdco was incorporated 11 days ago.",
    end: {
      title: "Case disposition",
      body: "",
      href: "",
      cta: "",
    },
  },
};

export default function BranchingDialogue() {
  const [nodeId, setNodeId] = useState("start");
  const [history, setHistory] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fire, setFire] = useState(0);

  const node = NODES[nodeId];

  const choose = (c: Choice) => {
    setScore((s) => s + c.score);
    setFeedback(c.feedback ?? null);
    setHistory((h) => [...h, c.label]);
    if (NODES[c.next].end) setDone(true);
    setNodeId(c.next);
  };

  const advance = () => {
    if (!node.next) return;
    setFeedback(null);
    if (NODES[node.next].end) setDone(true);
    setNodeId(node.next);
  };

  const restart = () => {
    setNodeId("start");
    setHistory([]);
    setScore(0);
    setFeedback(null);
    setDone(false);
  };

  // verdict derived from score
  const goodRun = score >= 5;
  useEffect(() => {
    if (done && goodRun) setFire((f) => f + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  const verdict =
    goodRun
      ? { title: "SAR territory", body: "You documented SoF gaps, unwrapped the shell UBO and treated the revenue gap as misrepresentation. That's a defensible SAR narrative.", href: "/sar-writer", cta: "Draft the SAR narrative →", good: true }
      : score >= 2
        ? { title: "EDD incomplete", body: "You probed but didn't act on what you found. The file needs interim restrictions and registry verification before this transfer clears.", href: "/edd-guide", cta: "Review EDD triggers →", good: false }
        : { title: "High-risk miss", body: "Verbal assurances and 'normal restructures' don't survive an MLRO review. Re-run the interview — start with document requests.", href: "/kyc-training", cta: "KYC/EDD training →", good: false };

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      {/* header */}
      <div className="flex items-center justify-between border-b border-line/60 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-faint">
            EDD Interview Simulator
          </span>
        </div>
        <span className="font-mono text-[10px] text-faint">
          trust {Math.max(0, score)}/6 · {history.length} probes
        </span>
      </div>

      {/* transcript */}
      <div className="max-h-72 space-y-3 overflow-y-auto px-5 py-4">
        {history.slice(-2).map((h, i) => (
          <p key={i} className="text-xs italic text-faint">→ {h}</p>
        ))}
        <div
          className={`rounded-xl border p-4 text-sm leading-6 ${
            node.speaker === "system"
              ? "border-line/60 bg-background/60 text-muted"
              : node.speaker === "customer"
                ? "border-sky-400/30 bg-sky-400/5 text-body"
                : "border-emerald-400/30 bg-emerald-400/5 text-body"
          }`}
        >
          <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            {node.speaker === "system" ? "Case file" : node.speaker === "customer" ? "Customer" : "You (analyst)"}
          </p>
          {node.text}
        </div>
        {feedback && (
          <p className="rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-xs leading-5 text-amber-200/90">
            {feedback}
          </p>
        )}
      </div>

      {/* choices / advance / verdict */}
      <div className="border-t border-line/60 px-5 py-4">
        {done ? (
          <div className="space-y-3">
            <p className="text-sm font-bold text-ink">{verdict.title}</p>
            <p className="text-xs leading-5 text-muted">{verdict.body}</p>
            {goodRun && <Confetti fire={fire} />}
            <div className="flex gap-2 pt-1">
              <Link
                href={verdict.href}
                className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
              >
                {verdict.cta}
              </Link>
              <button
                onClick={restart}
                className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-body hover:border-emerald-400/40"
              >
                Re-run interview
              </button>
            </div>
          </div>
        ) : node.choices ? (
          <div className="space-y-2">
            {node.choices.map((c) => (
              <button
                key={c.label}
                onClick={() => choose(c)}
                className="block w-full rounded-lg border border-line/70 bg-background/50 px-4 py-2.5 text-left text-xs font-medium text-body transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/5"
              >
                {c.label}
              </button>
            ))}
          </div>
        ) : (
          <button
            onClick={advance}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
          >
            Continue →
          </button>
        )}
      </div>
    </div>
  );
}
