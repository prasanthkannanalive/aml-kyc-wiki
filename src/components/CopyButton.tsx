"use client";

import { useState } from "react";

export default function CopyButton({ text, label, className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className={className}
      title="Click to copy"
    >
      {copied ? "Copied!" : (label ?? text)}
    </button>
  );
}
