import type { Metadata } from "next";
import Link from "next/link";
import { FORUM_POSTS, FORUM_MEMBERS } from "@/lib/forum";
import { JOB_FEED } from "@/lib/job-feed";
import ForumBoard from "@/components/ForumBoard";

export const metadata: Metadata = {
  title: "AML/KYC Compliance Club — Community Forum",
  description:
    "A practitioner forum for AML/KYC professionals — discuss alert triage, SAR writing, sanctions screening, KYC edge cases, certification prep and compliance hiring signals.",
};

export default function ForumPage() {
  const jobs = Object.fromEntries(JOB_FEED.map((j) => [j.id, j]));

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
            Financial-crime work, discussed by people who do it — alert
            triage war stories, SAR narrative craft, sanctions false-positive
            triage, cert prep and hiring signals. Ask real questions, share
            your disposition, get roasted by practitioners.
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
        <ForumBoard posts={FORUM_POSTS} members={FORUM_MEMBERS} jobs={jobs} />
      </div>

      <p className="mt-8 text-xs leading-5 text-faint">
        Discussions are community content — verify regulatory guidance against
        your firm&apos;s compliance policy and local FIU rules. Posting
        requires an account; the{" "}
        <Link href="/community" className="text-emerald-400 hover:underline">
          live debrief rooms
        </Link>{" "}
        run real-time alongside the forum.
      </p>
    </div>
  );
}
