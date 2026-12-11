import type { Metadata } from "next";
import CommunityRooms from "@/components/CommunityRooms";

export const metadata: Metadata = {
  title: "Live Debrief Rooms — AML/KYC Wiki Community",
  description:
    "Real-time discussion rooms for AML/KYC practitioners — daily challenge debriefs, payment-rail lab talk, CAMS prep and the general desk. Sign in to join the conversation.",
};

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
        Community
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Live debrief rooms
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Where the work gets discussed — challenge debriefs, rail-lab edge
        cases, cert-prep study groups and the general desk. Messages refresh
        live; sign in to post.
      </p>

      <div className="mt-8">
        <CommunityRooms />
      </div>
    </div>
  );
}
