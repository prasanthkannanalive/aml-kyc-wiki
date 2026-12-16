import type { Metadata } from "next";
import Link from "next/link";
import { getChatMessages, getForumPosts, getUsers } from "@/lib/db";
import { JOB_FEED } from "@/lib/job-feed";
import {
  FORUM_ROOMS,
  forumRoomName,
  type ForumFeedItem,
} from "@/lib/forum";
import ForumBoard from "@/components/ForumBoard";

export const metadata: Metadata = {
  title: "AML/KYC Compliance Club — Community Forum",
  description:
    "A live community feed for AML/KYC professionals — real debrief-room chat, open compliance roles and new member signups. No canned content.",
};

export const dynamic = "force-dynamic";

const MAX_JOBS = 8;
const MAX_CHAT_PER_ROOM = 10;
const MAX_MEMBERS = 6;

export default async function ForumPage() {
  const [roomMsgs, users, posts] = await Promise.all([
    Promise.all(FORUM_ROOMS.map((r) => getChatMessages(r.id))),
    getUsers(),
    getForumPosts(),
  ]);

  const items: ForumFeedItem[] = [];

  // Live job postings — most recently posted first
  const jobs = [...JOB_FEED]
    .sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt))
    .slice(0, MAX_JOBS);
  for (const job of jobs) {
    items.push({
      kind: "job",
      id: `job-${job.id}`,
      at: job.postedAt,
      job,
    });
  }

  // Live room chat — latest messages across all rooms
  let messageCount = 0;
  roomMsgs.forEach((msgs, i) => {
    messageCount += msgs.length;
    const room = FORUM_ROOMS[i];
    for (const msg of msgs.slice(-MAX_CHAT_PER_ROOM)) {
      items.push({
        kind: "chat",
        id: msg.id,
        at: msg.at,
        room: room.id,
        roomName: forumRoomName(room.id),
        msg,
      });
    }
  });

  // Persistent forum threads
  for (const post of posts) {
    items.push({
      kind: "post",
      id: `post-${post.id}`,
      at: post.at,
      room: post.room,
      roomName: forumRoomName(post.room),
      post: { id: post.id, author: post.author, title: post.title, body: post.body },
    });
  }

  const members = [...users]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, MAX_MEMBERS)
    .map((u) => ({ name: u.name || u.email.split("@")[0], joined: u.createdAt }));

  const stats = {
    members: users.length,
    roles: JOB_FEED.length,
    rooms: FORUM_ROOMS.length,
    messages: messageCount,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Community forum
      </p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            AML/KYC Compliance Club
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            The live feed — real debrief-room chat, open compliance roles and
            new member signups. No canned threads: post in the{" "}
            <Link href="/community" className="text-emerald-400 hover:underline">
              live rooms
            </Link>{" "}
            and it shows up here.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/community"
            className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald-400/40"
          >
            Live debrief rooms
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            Join the community →
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <ForumBoard items={items} members={members} stats={stats} />
      </div>

      <p className="mt-8 text-xs leading-5 text-faint">
        Chat messages are public to signed-in members — keep it professional:
        no solicitation, no off-topic spam. Job cards link to the original
        postings; verify roles on the source before applying.
      </p>
    </div>
  );
}
