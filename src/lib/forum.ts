// AML/KYC Compliance Club — forum board types.
// The feed is composed entirely from live site data: real job postings
// (JOB_FEED), live debrief-room chat messages, and real member signups.
// No seeded/mock posts — an empty room renders an honest empty state.

import type { JobPost } from "@/lib/job-feed";
import type { ChatMessage } from "@/lib/db";

export interface ForumRoom {
  id: string;
  name: string;
  blurb: string;
}

/** Live chat rooms — must match CHAT_ROOMS in src/lib/db.ts */
export const FORUM_ROOMS: ForumRoom[] = [
  { id: "general", name: "general", blurb: "Open floor — typologies, career questions, anything AML." },
  { id: "daily-challenge", name: "daily-challenge", blurb: "Debrief today's challenge — compare answers and reasoning." },
  { id: "rail-lab", name: "rail-lab", blurb: "US payment rails — ACH/RTP/FedNow dispositions and edge cases." },
  { id: "cams-prep", name: "cams-prep", blurb: "Study group for the ACAMS CAMS exam — share notes and mocks." },
];

export type ForumFeedItem =
  | { kind: "job"; id: string; at: string; job: JobPost }
  | {
      kind: "chat";
      id: string;
      at: string;
      room: string;
      roomName: string;
      msg: ChatMessage;
    }
  | {
      kind: "post";
      id: string;
      at: string;
      room: string;
      roomName: string;
      post: {
        id: string;
        author: string;
        title: string;
        body: string;
      };
    };

export interface ForumMemberLite {
  name: string;
  joined: string; // ISO — formatted client-side
}

export function forumRoomName(id: string): string {
  return FORUM_ROOMS.find((r) => r.id === id)?.name ?? id;
}
