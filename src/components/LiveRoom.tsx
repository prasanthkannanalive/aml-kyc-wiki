"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface ChatMsg {
  id: string;
  name: string;
  text: string;
  at: string;
}

const POLL_MS = 4000;

function timeAgo(iso: string): string {
  const s = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

export default function LiveRoom({ room }: { room: string }) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [online, setOnline] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat?room=${room}`, { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setMessages(d.messages ?? []);
        setOnline(true);
      }
    } catch {
      setOnline(false);
    }
  }, [room]);

  useEffect(() => {
    queueMicrotask(() => setMessages([]));
    queueMicrotask(() => void load());
    const t = setInterval(load, POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setSignedIn(!!d.user))
      .catch(() => setSignedIn(false));
  }, []);

  useEffect(() => {
    if (stickRef.current) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room, text: body }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setSignedIn(false);
        setError("Sign in to join the room.");
        return;
      }
      if (!res.ok) {
        setError(d.error ?? "Message failed.");
        return;
      }
      setText("");
      stickRef.current = true;
      load();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[480px] flex-col rounded-2xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Live debrief
        </p>
        <span className="flex items-center gap-1.5 text-[10px] text-faint">
          <span
            className={`h-1.5 w-1.5 rounded-full ${online ? "bg-emerald-400" : "bg-zinc-600"}`}
          />
          {online ? "live" : "reconnecting…"}
        </span>
      </div>

      <div
        className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
        onScroll={(e) => {
          const el = e.currentTarget;
          stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
      >
        {messages.length === 0 && (
          <p className="py-8 text-center text-xs text-faint">
            No messages yet — start the debrief.
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className="text-sm">
            <span className="font-semibold text-emerald-300">{m.name}</span>
            <span className="ml-2 text-[10px] text-faint">{timeAgo(m.at)}</span>
            <p className="mt-0.5 leading-5 text-body">{m.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="border-t border-line p-3">
        {signedIn === false && (
          <p className="mb-2 text-xs text-faint">
            <a href="/login" className="text-emerald-400 hover:underline">
              Sign in
            </a>{" "}
            to join the discussion.
          </p>
        )}
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            placeholder={signedIn ? "Share a typology, question or debrief…" : "Sign in to post"}
            disabled={signedIn === false}
            className="flex-1 rounded-lg border border-line bg-background/60 px-3 py-2 text-sm text-ink placeholder-faint outline-none transition-colors focus:border-emerald-400/60 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={sending || !text.trim() || signedIn === false}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
          >
            {sending ? "…" : "Post"}
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      </form>
    </div>
  );
}
