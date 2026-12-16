"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FORUM_ROOMS,
  forumRoomName,
  type ForumFeedItem,
  type ForumMemberLite,
} from "@/lib/forum";
import type { ForumReply } from "@/lib/db";
import type { JobPost } from "@/lib/job-feed";

const TABS = [
  { id: "all", label: "All activity" },
  { id: "posts", label: "Threads" },
  { id: "jobs", label: "Open roles" },
  { id: "chat", label: "Live chat" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function timeAgo(iso: string): string {
  const s = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-400/15 text-xs font-bold text-sky-300 ring-1 ring-sky-400/25">
      {initials(name)}
    </span>
  );
}

function JobCard({ job }: { job: JobPost }) {
  return (
    <article className="rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-400/5 to-transparent p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 font-mono text-sm font-bold text-emerald-300">
          {job.company.slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide text-emerald-300">
              Open role
            </span>
            <span className="font-mono text-[10px] text-faint">
              #job-board · {job.location}
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-bold text-ink">{job.title}</h3>
          <p className="mt-0.5 text-xs text-muted">
            {job.company} · {job.workMode} · {job.expMin}–{job.expMax} yrs
          </p>
        </div>
      </div>
      <ul className="mt-3 space-y-1">
        {job.responsibilities.slice(0, 2).map((r, i) => (
          <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400/70" />
            {r}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a
          href={job.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
        >
          Apply on {job.source.label} →
        </a>
        <Link
          href={job.prep.href}
          className="text-xs font-medium text-emerald-400 hover:underline"
        >
          Prep for this role: {job.prep.label} →
        </Link>
        <span className="ml-auto font-mono text-[10px] text-faint">
          posted {timeAgo(job.postedAt)}
        </span>
      </div>
    </article>
  );
}

function ChatCard({ item }: { item: Extract<ForumFeedItem, { kind: "chat" }> }) {
  const m = item.msg;
  return (
    <article className="rounded-2xl border border-line bg-surface/50 p-5 transition-colors hover:border-emerald-400/25">
      <div className="flex items-start gap-3">
        <Avatar name={m.name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-semibold text-ink">{m.name}</span>
            <span className="font-mono text-[10px] text-faint">
              in #{item.roomName} · {timeAgo(m.at)}
            </span>
          </div>
          <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-muted">
            {m.text}
          </p>
          <div className="mt-3 flex items-center gap-4 border-t border-line/60 pt-3 text-xs text-faint">
            <Link
              href="/community"
              className="ml-auto font-medium text-emerald-400 hover:underline"
            >
              Reply in live room →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

type PostItem = Extract<ForumFeedItem, { kind: "post" }>;

function PostCard({
  item,
  replies,
  onOpen,
}: {
  item: PostItem;
  replies: number;
  onOpen: (item: PostItem) => void;
}) {
  const p = item.post;
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(item);
        }
      }}
      className="cursor-pointer rounded-2xl border border-violet-400/25 bg-gradient-to-br from-violet-400/5 to-transparent p-5 transition-colors hover:border-violet-400/40"
    >
      <div className="flex items-start gap-3">
        <Avatar name={p.author} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-violet-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide text-violet-300">
              Thread
            </span>
            <span className="font-mono text-[10px] text-faint">
              #{item.roomName} · {timeAgo(item.at)}
            </span>
            <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 font-mono text-[10px] text-faint">
              {replies} {replies === 1 ? "reply" : "replies"}
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-bold text-ink">{p.title}</h3>
          <p className="mt-1 text-[11px] font-semibold text-muted">{p.author}</p>
          <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-muted">
            {p.body}
          </p>
          <p className="mt-3 border-t border-line/60 pt-3 text-[11px] text-faint">
            Open thread — replies stay in-thread, or continue in the{" "}
            <Link
              href={`/community?room=${item.room}`}
              onClick={(e) => e.stopPropagation()}
              className="font-medium text-violet-300 hover:underline"
            >
              #{item.roomName} live room
            </Link>
          </p>
        </div>
      </div>
    </article>
  );
}

const REPLY_POLL_MS = 4000;

function ThreadView({
  item,
  onClose,
  onCount,
}: {
  item: PostItem;
  onClose: () => void;
  onCount: (postId: string, delta: number) => void;
}) {
  const p = item.post;
  const [replies, setReplies] = useState<ForumReply[] | null>(null);
  const [user, setUser] = useState<{ name: string } | null | undefined>(undefined);
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/forum/reply?post=${encodeURIComponent(p.id)}`, {
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (alive && res.ok) setReplies(data.replies ?? []);
      } catch {
        /* keep last good list */
      }
    };
    load();
    const t = setInterval(load, REPLY_POLL_MS);
    if (user === undefined) {
      fetch("/api/auth/me")
        .then((r) => r.json())
        .then((d) => alive && setUser(d.user ? { name: d.user.name } : null))
        .catch(() => alive && setUser(null));
    }
    return () => {
      alive = false;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);

  const submit = async () => {
    if (state === "sending") return;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/forum/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: p.id, body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Reply failed — try again.");
        setState("error");
        return;
      }
      setReplies((prev) => [...(prev ?? []), data.reply]);
      onCount(p.id, 1);
      setBody("");
      setState("idle");
    } catch {
      setError("Reply failed — try again.");
      setState("error");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={p.title}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-line bg-[#0b101c] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 border-b border-line p-5">
          <Avatar name={p.author} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-violet-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide text-violet-300">
                Thread
              </span>
              <span className="font-mono text-[10px] text-faint">
                #{item.roomName} · {timeAgo(item.at)}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-ink">{p.title}</h2>
            <p className="mt-0.5 text-[11px] font-semibold text-muted">
              {p.author}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-lg text-faint transition-colors hover:text-ink"
            aria-label="Close thread"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="rounded-xl border border-violet-400/20 bg-violet-400/5 p-4">
            <p className="whitespace-pre-wrap text-sm leading-6 text-body">
              {p.body}
            </p>
          </div>
          {replies === null ? (
            <p className="py-6 text-center text-xs text-faint">
              Loading replies…
            </p>
          ) : replies.length === 0 ? (
            <p className="py-6 text-center text-xs text-faint">
              No replies yet — start the discussion.
            </p>
          ) : (
            replies.map((r) => (
              <div key={r.id} className="flex items-start gap-3">
                <Avatar name={r.author} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px]">
                    <span className="font-semibold text-ink">{r.author}</span>{" "}
                    <span className="font-mono text-[10px] text-faint">
                      {timeAgo(r.at)}
                    </span>
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted">
                    {r.body}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-line p-4">
          {user === null ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted">
                Sign in to reply to this thread.
              </p>
              <Link
                href="/login"
                className="rounded-lg border border-line px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-emerald-400/40"
              >
                Sign in
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value.slice(0, 2000))}
                placeholder="Write a reply…"
                rows={3}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-body outline-none focus:border-emerald-400/50"
              />
              {error && <p className="text-xs text-rose-300">{error}</p>}
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] text-faint">
                  Replies refresh every few seconds.
                </p>
                <button
                  onClick={submit}
                  disabled={state === "sending" || !body.trim()}
                  className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-emerald-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
                >
                  {state === "sending" ? "Posting…" : "Reply"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Composer({ onPosted }: { onPosted: (item: ForumFeedItem) => void }) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ name: string } | null | undefined>(undefined);
  const [room, setRoom] = useState(FORUM_ROOMS[0].id);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  const openForm = async () => {
    setOpen(true);
    if (user === undefined) {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        setUser(data.user ? { name: data.user.name } : null);
      } catch {
        setUser(null);
      }
    }
  };

  const submit = async () => {
    if (state === "sending") return;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/forum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room, title, body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Post failed — try again.");
        setState("error");
        return;
      }
      const post = data.post;
      onPosted({
        kind: "post",
        id: `post-${post.id}`,
        at: post.at,
        room: post.room,
        roomName: forumRoomName(post.room),
        post: { id: post.id, author: post.author, title: post.title, body: post.body },
      });
      setTitle("");
      setBody("");
      setOpen(false);
      setState("idle");
    } catch {
      setError("Post failed — try again.");
      setState("error");
    }
  };

  if (!open) {
    return (
      <button
        onClick={openForm}
        className="rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
      >
        + New thread
      </button>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-4">
      {user === null ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Sign in to start a thread — it posts under your member name.
          </p>
          <div className="flex gap-2">
            <Link
              href="/login"
              className="rounded-lg border border-line px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-emerald-400/40"
            >
              Sign in
            </Link>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-1.5 text-xs text-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-2">
            <select
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-body outline-none focus:border-emerald-400/50"
            >
              {FORUM_ROOMS.map((r) => (
                <option key={r.id} value={r.id}>
                  #{r.name}
                </option>
              ))}
            </select>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, 140))}
              placeholder="Thread title"
              className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-body outline-none focus:border-emerald-400/50"
            />
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value.slice(0, 4000))}
            placeholder="Share the typology, the case details, the question — keep it professional."
            rows={4}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-body outline-none focus:border-emerald-400/50"
          />
          {error && <p className="text-xs text-rose-300">{error}</p>}
          <div className="flex items-center gap-2">
            <button
              onClick={submit}
              disabled={state === "sending" || !title.trim() || !body.trim()}
              className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-emerald-950 transition-colors hover:bg-emerald-300 disabled:opacity-40"
            >
              {state === "sending" ? "Posting…" : "Post thread"}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-xs text-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ForumBoard({
  items,
  members,
  stats,
}: {
  items: ForumFeedItem[];
  members: ForumMemberLite[];
  stats: { members: number; roles: number; rooms: number; messages: number };
}) {
  const [tab, setTab] = useState<TabId>("all");
  const [room, setRoom] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [extra, setExtra] = useState<ForumFeedItem[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [openPost, setOpenPost] = useState<PostItem | null>(null);
  const allItems = useMemo(() => [...items, ...extra], [items, extra]);

  useEffect(() => {
    let alive = true;
    const loadCounts = async () => {
      try {
        const res = await fetch("/api/forum/reply", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (alive && res.ok) setCounts(data.counts ?? {});
      } catch {
        /* badges stay at 0 */
      }
    };
    loadCounts();
    const t = setInterval(loadCounts, 15000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const visible = useMemo(() => {
    let list = allItems;
    if (tab === "posts") list = list.filter((i) => i.kind === "post");
    else if (tab === "jobs") list = list.filter((i) => i.kind === "job");
    else if (tab === "chat") list = list.filter((i) => i.kind === "chat");
    if (room)
      list = list.filter(
        (i) => (i.kind === "chat" || i.kind === "post") && i.room === room
      );
    const q = query.trim().toLowerCase();
    if (q)
      list = list.filter((i) =>
        i.kind === "job"
          ? [i.job.title, i.job.company, ...i.job.responsibilities]
              .join(" ")
              .toLowerCase()
              .includes(q)
          : i.kind === "post"
            ? [i.post.title, i.post.body, i.post.author]
                .join(" ")
                .toLowerCase()
                .includes(q)
            : i.msg.text.toLowerCase().includes(q) ||
              i.msg.name.toLowerCase().includes(q)
      );
    return [...list].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  }, [allItems, tab, room, query]);

  return (
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)_270px]">
      {/* ── rooms sidebar ────────────────────────────── */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Live rooms
          </p>
          <ul className="mt-3 space-y-0.5">
            <li>
              <button
                onClick={() => setRoom(null)}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                  !room
                    ? "bg-emerald-400/10 font-semibold text-emerald-300"
                    : "text-muted hover:bg-white/5 hover:text-ink"
                }`}
              >
                <span># all rooms</span>
                <span className="font-mono text-[10px] text-faint">
                  {allItems.filter((i) => i.kind === "chat" || i.kind === "post").length}
                </span>
              </button>
            </li>
            {FORUM_ROOMS.map((r) => {
              const count = allItems.filter(
                (i) => (i.kind === "chat" || i.kind === "post") && i.room === r.id
              ).length;
              return (
                <li key={r.id}>
                  <button
                    onClick={() => setRoom(r.id)}
                    title={r.blurb}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                      room === r.id
                        ? "bg-emerald-400/10 font-semibold text-emerald-300"
                        : "text-muted hover:bg-white/5 hover:text-ink"
                    }`}
                  >
                    <span className="truncate"># {r.name}</span>
                    <span className="shrink-0 font-mono text-[10px] text-faint">
                      {count}
                    </span>
                  </button>
                </li>
              );
            })}
            <li>
              <button
                onClick={() => {
                  setRoom(null);
                  setTab("jobs");
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                  tab === "jobs"
                    ? "bg-emerald-400/10 font-semibold text-emerald-300"
                    : "text-muted hover:bg-white/5 hover:text-ink"
                }`}
              >
                <span># job-board</span>
                <span className="shrink-0 font-mono text-[10px] text-faint">
                  {stats.roles}
                </span>
              </button>
            </li>
          </ul>
        </div>

        <div className="mt-4 rounded-2xl border border-emerald-400/25 bg-emerald-400/5 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
            Live data only
          </p>
          <p className="mt-2 text-xs leading-5 text-muted">
            This feed shows real community chat, member-started threads, real
            job postings and real member signups — nothing pre-written.{" "}
            <Link href="/community" className="text-emerald-400 hover:underline">
              Live debrief rooms
            </Link>{" "}
            run the real-time discussion.
          </p>
        </div>
      </aside>

      {/* ── feed ─────────────────────────────────────── */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl border border-line bg-surface/60 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "text-muted hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <Composer onPosted={(item) => setExtra((p) => [item, ...p])} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search activity…"
            className="min-w-0 flex-1 rounded-xl border border-line bg-surface/60 px-3.5 py-2 text-sm text-ink placeholder:text-faint focus:border-emerald-400/40 focus:outline-none"
          />
        </div>

        <div className="mt-4 space-y-4">
          {visible.length === 0 && (
            <div className="rounded-2xl border border-line bg-surface/50 p-8 text-center">
              <p className="text-sm font-semibold text-ink">
                {query || room || tab !== "all"
                  ? "Nothing matches — try clearing the filters."
                  : "The floor is quiet — be the first to post."}
              </p>
              <p className="mt-1 text-xs text-muted">
                Live chat runs in the debrief rooms and refreshes every few
                seconds.
              </p>
              <Link
                href="/community"
                className="mt-4 inline-block rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-emerald-950 transition-colors hover:bg-emerald-300"
              >
                Open live rooms →
              </Link>
            </div>
          )}
          {visible.map((i) =>
            i.kind === "job" ? (
              <JobCard key={i.id} job={i.job} />
            ) : i.kind === "post" ? (
              <PostCard
                key={i.id}
                item={i}
                replies={counts[i.post.id] ?? 0}
                onOpen={setOpenPost}
              />
            ) : (
              <ChatCard key={i.id} item={i} />
            )
          )}
        </div>
      </div>

      {/* ── right rail ───────────────────────────────── */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            New members
          </p>
          {members.length === 0 ? (
            <p className="mt-3 text-xs text-faint">
              No members yet —{" "}
              <Link href="/signup" className="text-emerald-400 hover:underline">
                create the first account
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {members.map((m, i) => (
                <li key={`${m.name}-${i}`} className="flex items-center gap-2.5">
                  <Avatar name={m.name} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-ink">
                      {m.name}
                    </p>
                    <p className="font-mono text-[10px] text-faint">
                      joined {timeAgo(m.joined)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Hiring?
          </p>
          <p className="mt-2 text-xs leading-5 text-muted">
            Browse live AML/KYC openings matched to disciplines, or post a role
            in the community.
          </p>
          <Link
            href="/careers"
            className="mt-3 inline-block rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
          >
            Browse openings →
          </Link>
        </div>

        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Live stats
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            {[
              { n: String(stats.members), l: "members" },
              { n: String(stats.roles), l: "open roles" },
              { n: String(stats.messages), l: "room messages" },
              { n: String(stats.rooms), l: "live rooms" },
            ].map((s) => (
              <div key={s.l} className="rounded-lg border border-line/60 bg-black/20 py-2">
                <p className="text-sm font-bold text-emerald-400">{s.n}</p>
                <p className="font-mono text-[9px] uppercase tracking-wide text-faint">
                  {s.l}
                </p>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {openPost && (
        <ThreadView
          item={openPost}
          onClose={() => setOpenPost(null)}
          onCount={(postId, delta) =>
            setCounts((c) => ({ ...c, [postId]: (c[postId] ?? 0) + delta }))
          }
        />
      )}
    </div>
  );
}
