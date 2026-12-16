/* Quest Matrix — growth quests that reward members with XP for actions
 * that create backlinks, social proof and launch momentum. Submissions
 * are reviewed in /admin-akw alongside share rewards; approved quests
 * count toward the member's Growth XP. */

export type QuestProofKind = "url" | "text" | "both";

export interface Quest {
  id: string;
  title: string;
  xp: number;
  tagline: string;
  steps: string[];
  /** what counts as proof */
  proof: string;
  proofKind: QuestProofKind;
  /** where the member does the action */
  href: string;
  cta: string;
  /** the growth/SEO benefit, shown to the member */
  benefit: string;
}

export const QUESTS: Quest[] = [
  {
    id: "ph-boost",
    title: "Product Hunt Boost",
    xp: 150,
    tagline: "Put AML/KYC Wiki in front of the launch audience",
    steps: [
      "Open the Product Hunt page",
      "Upvote the product",
      "Leave a genuine review — what you actually used and who it's for",
    ],
    proof: "Link to your review, or your Product Hunt username",
    proofKind: "both",
    href: "https://www.producthunt.com/products/aml-kyc-wiki",
    cta: "Open on Product Hunt",
    benefit: "Launch-day ranking and high-authority referral traffic",
  },
  {
    id: "social-amplification",
    title: "Social Amplification",
    xp: 200,
    tagline: "Put your score in front of compliance hiring managers",
    steps: [
      "Finish the Daily Challenge or work the TM Console",
      "Share your score on LinkedIn or X with a link to amlkyc.wiki",
      "Tag the typology or tool you practiced",
    ],
    proof: "Link to the public post",
    proofKind: "url",
    href: "/challenge",
    cta: "Take the Daily Challenge",
    benefit: "Brand visibility where AML/KYC hiring managers actually scroll",
  },
  {
    id: "community-seeding",
    title: "Community Seeding",
    xp: 250,
    tagline: "Reach niche users who never browse Product Hunt",
    steps: [
      "Pick the free SQL Track or the JD Gap Analyzer",
      "Share it in an AML, KYC, fintech or crypto compliance group",
      "Say what it does in one line — no fluff",
    ],
    proof: "Link to the post, or the group name + screenshot description",
    proofKind: "both",
    href: "/sql",
    cta: "Open the SQL Track",
    benefit: "Captures high-intent users already asking for exactly this",
  },
  {
    id: "backlink-builder",
    title: "Backlink Builder",
    xp: 600,
    tagline: "The highest-value quest — indexed authority compounds",
    steps: [
      "Write a short review, study notes or walkthrough of a tool you used",
      "Publish on Medium, Substack, Dev.to or LinkedIn Articles",
      "Link to amlkyc.wiki naturally inside the piece",
    ],
    proof: "Link to the published article",
    proofKind: "url",
    href: "/tools",
    cta: "Pick a tool to write about",
    benefit: "Builds indexed backlinks and keyword authority fast — worth 3× a share",
  },
  {
    id: "referral-multiplier",
    title: "Referral Multiplier",
    xp: 500,
    tagline: "A viral loop inside bank and fintech compliance teams",
    steps: [
      "Invite 3 fellow analysts via your referral link on your profile",
      "They sign up and complete at least 1 free lab",
      "Submit their emails or names as proof",
    ],
    proof: "The referred members' emails or names",
    proofKind: "text",
    href: "/profile",
    cta: "Get your referral link",
    benefit: "Compliance teams hire in clusters — one converted team beats ten cold clicks",
  },
];

export const QUEST_BY_ID: Record<string, Quest> = Object.fromEntries(
  QUESTS.map((q) => [q.id, q])
);

export function questXp(questId: string): number {
  return QUEST_BY_ID[questId]?.xp ?? 0;
}
