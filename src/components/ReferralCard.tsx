"use client";

import { useEffect, useState } from "react";

/* Referral invite card — shows the member's share link, one-tap share
   buttons (Telegram / WhatsApp / X) and a copy-link fallback for
   Instagram & other channels. Both sides earn the promo discount when
   the referral promo is active. */

export default function ReferralCard({
  code,
  count,
  pct,
  referred,
  endsAt,
}: {
  code: string;
  count: number;
  pct: number | null;
  referred: boolean;
  endsAt?: string;
}) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const link = origin ? `${origin}/?ref=${code}` : "";
  const daysLeft = endsAt
    ? Math.max(0, Math.ceil((Date.parse(endsAt) - Date.now()) / 864e5))
    : null;
  const text = pct
    ? `I'm learning AML/KYC hands-on — interactive labs, daily alerts and certs. Join with my link and we both get ${pct}% off Pro: `
    : "I'm learning AML/KYC hands-on — interactive labs, daily alerts and certs. Join me: ";
  const shareText = encodeURIComponent(text + link);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const btn =
    "flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:border-emerald-400/50 hover:text-ink";

  return (
    <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400/10 to-transparent p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            Invite &amp; earn
          </p>
          <h2 className="mt-0.5 text-base font-bold text-ink">
            {pct ? `Give ${pct}% off, get ${pct}% off` : "Invite friends"}
          </h2>
        </div>
        <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
          {count} joined
        </span>
      </div>
      {daysLeft !== null && pct && (
        <p className="mt-2 rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-1.5 text-[11px] font-semibold text-amber-200">
          ⏳ Launch offer{daysLeft === 0 ? " ends today" : daysLeft === 1 ? " ends tomorrow" : ` ends in ${daysLeft} days`} — {pct}% off first cycle for you and every friend who joins
        </p>
      )}
      <p className="mt-1.5 text-xs leading-5 text-muted">
        {pct
          ? `Share your link — when a friend signs up and verifies, you both unlock ${pct}% off Pro at checkout. Reward applies automatically.`
          : "Share your link — when a friend signs up, it counts toward your referral total."}
        {referred && " You joined via a referral — your reward is already on your account."}
      </p>

      <div className="mt-3 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-surface px-3 py-2 font-mono text-[11px] text-emerald-200">
          {link}
        </code>
        <button
          onClick={copy}
          className="shrink-0 rounded-lg bg-emerald-400 px-3 py-2 text-[11px] font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${shareText}`}
          target="_blank"
          rel="noopener noreferrer"
          className={btn}
        >
          Telegram
        </a>
        <a
          href={`https://wa.me/?text=${shareText}`}
          target="_blank"
          rel="noopener noreferrer"
          className={btn}
        >
          WhatsApp
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${shareText}`}
          target="_blank"
          rel="noopener noreferrer"
          className={btn}
        >
          X / Twitter
        </a>
        <button onClick={copy} className={btn}>
          {copied ? "Link copied — paste anywhere" : "Copy for Instagram / other"}
        </button>
      </div>
      <p className="mt-2 text-[10px] text-faint">
        Instagram &amp; most social apps don&apos;t allow pre-filled links — copy
        the link, then paste it into your story or bio.
      </p>
    </div>
  );
}
