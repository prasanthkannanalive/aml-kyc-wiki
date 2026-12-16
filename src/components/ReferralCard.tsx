"use client";

import { useEffect, useState } from "react";
import { daysUntil } from "@/lib/time";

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
  const [platform, setPlatform] = useState("instagram");
  const [postUrl, setPostUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subMsg, setSubMsg] = useState("");

  useEffect(() => {
    const o = window.location.origin;
    queueMicrotask(() => setOrigin(o));
  }, []);

  const submitPost = async () => {
    setSubmitting(true);
    setSubMsg("");
    try {
      const r = await fetch("/api/rewards/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, url: postUrl }),
      });
      const d = await r.json();
      if (r.ok && d?.ok) {
        setSubMsg("Submitted — we'll review it and send your reward.");
        setPostUrl("");
      } else {
        setSubMsg(d?.error ?? "Submission failed.");
      }
    } catch {
      setSubMsg("Network error — try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const link = origin ? `${origin}/?ref=${code}` : "";
  const daysLeft = daysUntil(endsAt);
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

      {/* share-for-reward — post about us, submit the link, get a code */}
      <div className="mt-4 rounded-xl border border-line bg-surface/60 p-3">
        <p className="text-[11px] font-semibold text-ink">
          Posted about AML/KYC Wiki? Submit your link for a reward.
        </p>
        <p className="mt-0.5 text-[10px] text-faint">
          Share the site on {platform === "instagram" ? "Instagram" : "social"} with your
          referral link, then paste the post URL here — verified posts unlock
          <strong className="text-emerald-300"> 1 day of free Pro</strong> instantly,
          plus a one-time discount code by email + push.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="rounded-lg border border-line bg-surface px-2 py-1.5 text-[11px] text-ink"
          >
            <option value="instagram">Instagram</option>
            <option value="telegram">Telegram</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="x">X / Twitter</option>
            <option value="linkedin">LinkedIn</option>
            <option value="youtube">YouTube</option>
            <option value="other">Other</option>
          </select>
          <input
            value={postUrl}
            onChange={(e) => setPostUrl(e.target.value)}
            placeholder="https://instagram.com/p/…"
            className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-[11px] text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
          />
          <button
            onClick={submitPost}
            disabled={submitting || !postUrl.trim()}
            className="rounded-lg border border-emerald-400/40 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/10 disabled:opacity-40"
          >
            {submitting ? "Submitting…" : "Submit for review"}
          </button>
        </div>
        {subMsg && <p className="mt-1.5 text-[10px] text-muted">{subMsg}</p>}
      </div>
    </div>
  );
}
