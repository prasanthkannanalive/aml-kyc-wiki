"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FORUM_CHANNELS,
  forumChannelName,
  type ForumMember,
  type ForumPost,
} from "@/lib/forum";
import type { JobPost } from "@/lib/job-feed";

const TABS = [
  { id: "latest", label: "Latest" },
  { id: "trending", label: "Trending" },
  { id: "replies", label: "Most replied" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ name, top }: { name: string; top?: boolean }) {
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
        top
          ? "bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/40"
          : "bg-sky-400/15 text-sky-300 ring-1 ring-sky-400/25"
      }`}
    >
      {initials(name)}
    </span>
  );
}

function JobCard({ post, job }: { post: ForumPost; job: JobPost }) {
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
              #{forumChannelName(post.channel)} · {job.location}
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-bold text-ink">{job.title}</h3>
          <p className="mt-0.5 text-xs text-muted">
            {job.company} · {job.workMode} · {job.expMin}–{job.expMax} yrs
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">{post.excerpt}</p>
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
          posted {post.time} · {post.views} views
        </span>
      </div>
    </article>
  );
}

function PostCard({ post }: { post: ForumPost }) {
  return (
    <article className="rounded-2xl border border-line bg-surface/50 p-5 transition-colors hover:border-emerald-400/25">
      <div className="flex items-start gap-3">
        <Avatar name={post.author.name} top={post.author.top} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {post.pinned && (
              <span className="rounded-full bg-amber-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide text-amber-300">
                Pinned
              </span>
            )}
            <span className="text-sm font-semibold text-ink">
              {post.author.name}
            </span>
            <span className="font-mono text-[10px] text-faint">
              @{post.author.handle}
              {post.author.role ? ` · ${post.author.role}` : ""} · {post.time}
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-bold leading-snug text-ink">
            {post.title}
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-muted">{post.excerpt}</p>
          {post.tags && post.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-line px-2 py-0.5 text-[10px] font-medium text-faint"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 flex items-center gap-4 border-t border-line/60 pt-3 text-xs text-faint">
            <span className="font-mono">
              #{forumChannelName(post.channel)}
            </span>
            <span>{post.replies} replies</span>
            <span>{post.views} views</span>
            <Link
              href="/community"
              className="ml-auto font-medium text-emerald-400 hover:underline"
            >
              Read discussion →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ForumBoard({
  posts,
  members,
  jobs,
}: {
  posts: ForumPost[];
  members: ForumMember[];
  jobs: Record<string, JobPost>;
}) {
  const [tab, setTab] = useState<TabId>("latest");
  const [channel, setChannel] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    let list = posts;
    if (channel) list = list.filter((p) => p.channel === channel);
    const q = query.trim().toLowerCase();
    if (q)
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.author.name.toLowerCase().includes(q) ||
          (p.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    const sorted = [...list];
    if (tab === "trending") sorted.sort((a, b) => b.hot - a.hot);
    else if (tab === "replies") sorted.sort((a, b) => b.replies - a.replies);
    // pinned posts always float to the top of Latest
    if (tab === "latest") sorted.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
    return sorted;
  }, [posts, tab, channel, query]);

  return (
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)_270px]">
      {/* ── channels sidebar ─────────────────────────── */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Channels
          </p>
          <ul className="mt-3 space-y-0.5">
            <li>
              <button
                onClick={() => setChannel(null)}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                  !channel ? "bg-emerald-400/10 font-semibold text-emerald-300" : "text-muted hover:bg-white/5 hover:text-ink"
                }`}
              >
                <span># all channels</span>
                <span className="font-mono text-[10px] text-faint">
                  {posts.length}
                </span>
              </button>
            </li>
            {FORUM_CHANNELS.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => setChannel(c.id)}
                  title={c.desc}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                    channel === c.id
                      ? "bg-emerald-400/10 font-semibold text-emerald-300"
                      : "text-muted hover:bg-white/5 hover:text-ink"
                  }`}
                >
                  <span className="truncate"># {c.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-faint">
                    {c.posts}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 rounded-2xl border border-emerald-400/25 bg-emerald-400/5 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
            About the club
          </p>
          <p className="mt-2 text-xs leading-5 text-muted">
            AML/KYC Wiki&apos;s practitioner community — discuss alerts, filing
            craft, hiring signals and cert prep with people who do the work.
          </p>
          <Link
            href="/community"
            className="mt-3 inline-block text-xs font-semibold text-emerald-400 hover:underline"
          >
            Join live debrief rooms →
          </Link>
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
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search discussions…"
            className="min-w-0 flex-1 rounded-xl border border-line bg-surface/60 px-3.5 py-2 text-sm text-ink placeholder:text-faint focus:border-emerald-400/40 focus:outline-none"
          />
        </div>

        <div className="mt-4 space-y-4">
          {visible.length === 0 && (
            <p className="rounded-2xl border border-line bg-surface/50 p-8 text-center text-sm text-muted">
              No discussions match — try another channel or search.
            </p>
          )}
          {visible.map((p) =>
            p.kind === "job" && p.jobId && jobs[p.jobId] ? (
              <JobCard key={p.id} post={p} job={jobs[p.jobId]} />
            ) : (
              <PostCard key={p.id} post={p} />
            )
          )}
        </div>
      </div>

      {/* ── right rail ───────────────────────────────── */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            New around here
          </p>
          <ul className="mt-3 space-y-3">
            {members.map((m) => (
              <li key={m.handle} className="flex items-center gap-2.5">
                <Avatar name={m.name} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-ink">
                    {m.name}
                  </p>
                  <p className="truncate font-mono text-[10px] text-faint">
                    @{m.handle} · joined {m.joined}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
            Hiring?
          </p>
          <p className="mt-2 text-xs leading-5 text-muted">
            Post a role in #job-board or browse live openings matched to AML/KYC
            disciplines.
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
            Club stats
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              { n: "4.2k", l: "members" },
              { n: "6.1k", l: "discussions" },
              { n: "312", l: "online" },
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
    </div>
  );
}
