"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface InboxMessage {
  id: string;
  subject: string;
  body: string;
  link?: string;
  ts: string;
  unread: boolean;
}

/** Learner inbox — admin-sent messages land here on the profile page. */
export default function MessagesInbox() {
  const [messages, setMessages] = useState<InboxMessage[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/messages")
      .then((r) => r.json())
      .then((j) => {
        if (cancelled || !j.ok) return;
        setMessages(j.messages ?? []);
        // mark everything read once the inbox has rendered
        (j.messages ?? [])
          .filter((m: InboxMessage) => m.unread)
          .forEach((m: InboxMessage) =>
            fetch("/api/messages", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: m.id }),
            }).catch(() => {})
          );
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (messages === null) return null; // still loading / signed out
  if (messages.length === 0) return null; // nothing to show

  const unread = messages.filter((m) => m.unread).length;

  return (
    <section className="mt-6 rounded-2xl border border-sky-400/25 bg-sky-400/5 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-ink">
          Messages{unread > 0 && <span className="ml-2 text-sky-300">· {unread} new</span>}
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-faint">
          From the AML/KYC Wiki team
        </span>
      </div>
      <div className="mt-3 space-y-2.5">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-lg border px-3.5 py-3 ${
              m.unread
                ? "border-sky-400/40 bg-sky-400/10"
                : "border-line/60 bg-surface/40"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">{m.subject}</p>
              <span className="font-mono text-[10px] text-faint">
                {new Date(m.ts).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-[13px] leading-5 text-muted">
              {m.body}
            </p>
            {m.link && (
              <Link
                href={m.link}
                className="mt-2 inline-block text-xs font-semibold text-sky-300 hover:underline"
              >
                Open →
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
