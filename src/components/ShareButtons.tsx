"use client";

import { useState } from "react";

/* Social share row — Web Share API where available, intent links
   (X / LinkedIn / WhatsApp) plus copy-link everywhere else. */

export default function ShareButtons({
  title,
  text,
  path,
}: {
  title: string;
  text?: string;
  /** site-relative path, e.g. "/sprint" — resolved against origin */
  path?: string;
}) {
  const [copied, setCopied] = useState(false);

  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}${path ?? window.location.pathname}`
      : "https://amlkyc.wiki";
  const shareText = text ? `${title} — ${text}` : title;
  const canNative =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const nativeShare = async () => {
    try {
      await navigator.share({ title, text: shareText, url });
    } catch {
      /* user cancelled */
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const btn =
    "flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-emerald-400/50 hover:text-ink";

  if (canNative) {
    return (
      <button onClick={nativeShare} className={btn}>
        <ShareIcon /> Share result
      </button>
    );
  }

  const enc = encodeURIComponent;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={`https://twitter.com/intent/tweet?text=${enc(shareText)}&url=${enc(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
      >
        Post on X
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
      >
        LinkedIn
      </a>
      <a
        href={`https://wa.me/?text=${enc(`${shareText} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
      >
        WhatsApp
      </a>
      <button onClick={copy} className={btn}>
        {copied ? "Copied ✓" : "Copy link"}
      </button>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}
