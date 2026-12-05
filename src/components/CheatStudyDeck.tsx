"use client";

import { useMemo, useState } from "react";
import type { CheatSection } from "@/lib/cheatsheets";

interface Card {
  k: string;
  v: string;
  section: string;
}

/** Recall drill for a cheat sheet — flip cards, mark know/review, track misses. */
export default function CheatStudyDeck({ sections }: { sections: CheatSection[] }) {
  const cards = useMemo<Card[]>(
    () =>
      sections.flatMap((s) =>
        s.rows.map((r) => ({ k: r.k, v: r.v, section: s.title }))
      ),
    [sections]
  );
  const [active, setActive] = useState(false);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());
  const [review, setReview] = useState<Set<number>>(new Set());

  const card = cards[idx];
  const remaining = cards.filter((_, i) => !known.has(i)).length;

  const start = () => {
    setActive(true);
    setIdx(0);
    setFlipped(false);
    setKnown(new Set());
    setReview(new Set());
  };

  const mark = (ok: boolean) => {
    if (ok) {
      setKnown((s) => new Set(s).add(idx));
    } else {
      setReview((s) => new Set(s).add(idx));
    }
    setFlipped(false);
    const nextUnknown = cards.findIndex((_, i) => i > idx && !known.has(i) && i !== idx);
    const wrapUnknown = cards.findIndex((_, i) => !known.has(i) && i !== idx);
    const target = nextUnknown !== -1 ? nextUnknown : wrapUnknown;
    setIdx(target === -1 ? idx : target);
  };

  const restartReview = () => {
    // re-drill only the missed cards: mark everything else as known
    const missed = [...review];
    if (!missed.length) return start();
    setKnown(new Set(cards.map((_, i) => i).filter((i) => !review.has(i))));
    setReview(new Set());
    setIdx(missed[0]);
    setFlipped(false);
  };

  if (!active) {
    return (
      <button
        onClick={start}
        className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
      >
        Study mode — {cards.length} flashcards
      </button>
    );
  }

  if (remaining === 0) {
    return (
      <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/5 px-5 py-4">
        <p className="text-sm font-bold text-emerald-300">
          Sheet mastered — {cards.length}/{cards.length} recalled.
        </p>
        <p className="mt-1 text-xs text-muted">
          {review.size === 0
            ? "Clean sweep. Re-run it tomorrow to lock it in."
            : `${review.size} card${review.size === 1 ? "" : "s"} needed a second pass.`}
        </p>
        <div className="mt-3 flex gap-2">
          {review.size > 0 && (
            <button
              onClick={restartReview}
              className="rounded-lg bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/40 hover:bg-emerald-500/25"
            >
              Re-drill {review.size} missed →
            </button>
          )}
          <button
            onClick={() => setActive(false)}
            className="rounded-lg border border-line px-3.5 py-1.5 text-xs font-medium text-muted hover:text-ink"
          >
            Back to sheet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-surface/70 p-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-faint">
          Recall drill · card {cards.filter((_, i) => known.has(i)).length + 1}/
          {cards.length} · {remaining} left
        </p>
        <button
          onClick={() => setActive(false)}
          className="text-[11px] font-medium text-muted hover:text-ink"
        >
          Exit
        </button>
      </div>

      <button
        onClick={() => setFlipped((f) => !f)}
        className="mt-3 block w-full rounded-xl border border-line bg-surface/50 px-5 py-8 text-left transition-colors hover:border-emerald-400/30"
      >
        <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-400">
          {card.section}
        </p>
        <p className="mt-2 text-sm font-bold text-ink">{card.k}</p>
        {flipped ? (
          <p className="mt-3 border-t border-line/50 pt-3 text-[13px] leading-5 text-body">
            {card.v}
          </p>
        ) : (
          <p className="mt-3 text-[11px] text-faint">Click card to reveal →</p>
        )}
      </button>

      <div className="mt-3 flex gap-2">
        <button
          onClick={() => mark(false)}
          className="flex-1 rounded-lg border border-red-400/30 bg-red-400/5 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-400/10"
        >
          Still learning
        </button>
        <button
          onClick={() => mark(true)}
          disabled={!flipped}
          className="flex-1 rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/40 hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          I know this →
        </button>
      </div>
      {!flipped && (
        <p className="mt-2 text-center text-[10px] text-faint">
          Reveal the answer before marking — honest recall sticks.
        </p>
      )}
    </div>
  );
}
