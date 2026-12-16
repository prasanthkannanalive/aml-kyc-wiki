// AML/KYC Compliance Club — forum board data.
// Channels mirror a practitioner community: typology talk, alert triage,
// filing craft, cert prep, hiring signals and introductions. Posts are
// seeded content; swap for DB-backed threads when the forum goes live.

export interface ForumChannel {
  id: string;
  name: string;
  desc: string;
  posts: number;
}

export const FORUM_CHANNELS: ForumChannel[] = [
  { id: "aml-discussions", name: "aml-discussions", desc: "General AML/KYC talk — typologies, regulations, enforcement", posts: 1284 },
  { id: "tm-alert-triage", name: "tm-alert-triage", desc: "Alert disposition war stories — what fired, what you did, what the QA said", posts: 862 },
  { id: "sanctions-screening", name: "sanctions-screening", desc: "List matching, fuzzy hits, PEP calls, regime updates", posts: 391 },
  { id: "sar-writing", name: "sar-writing", desc: "Narrative craft, the five Ws, filing standards per jurisdiction", posts: 447 },
  { id: "kyc-onboarding", name: "kyc-onboarding", desc: "CDD/EDD edge cases, UBO unwrapping, onboarding judgement", posts: 356 },
  { id: "crypto-compliance", name: "crypto-compliance", desc: "VASPs, Travel Rule, chain analytics, mixers and forfeiture", posts: 518 },
  { id: "cert-prep", name: "cert-prep", desc: "IIBF, NISM XXIV, CAMS, ICA — study groups and exam debriefs", posts: 733 },
  { id: "interview-prep", name: "interview-prep", desc: "Interview questions, case walkthroughs, offer negotiations", posts: 294 },
  { id: "job-board", name: "job-board", desc: "Open AML/KYC roles — posted by hiring teams and members", posts: 96 },
  { id: "hiring-signals", name: "hiring-signals", desc: "Regime changes, team build-outs, what JDs are really asking", posts: 174 },
  { id: "introductions", name: "introductions", desc: "New members — role, jurisdiction, what you're working on", posts: 208 },
  { id: "events-announcements", name: "events-announcements", desc: "AMLC, ACAMS, webinars and community events", posts: 61 },
  { id: "weekly-challenge", name: "weekly-challenge", desc: "One alert case a week — post your disposition, defend it", posts: 45 },
];

export interface ForumAuthor {
  name: string;
  handle: string;
  /** short role line shown under the name */
  role?: string;
  /** "Top Contributor" style badge */
  top?: boolean;
}

export interface ForumPost {
  id: string;
  kind: "post" | "job";
  pinned?: boolean;
  author: ForumAuthor;
  /** display string — "2h", "Dec 15", "Dec 12" */
  time: string;
  /** sort key for trending (views + replies weighted) */
  hot: number;
  channel: string;
  title: string;
  /** one-or-two sentence excerpt shown in the feed */
  excerpt: string;
  replies: number;
  views: number;
  /** job card — id into JOB_FEED */
  jobId?: string;
  /** small label chips, e.g. ["TBML", "Dubai corridor"] */
  tags?: string[];
}

export const FORUM_POSTS: ForumPost[] = [
  {
    id: "p-01",
    kind: "post",
    pinned: true,
    author: { name: "Priya Nair", handle: "priya-aml", role: "MLRO · Bengaluru", top: true },
    time: "Dec 14",
    hot: 982,
    channel: "job-board",
    title: "Join the AML/KYC Compliance Talent Bench",
    excerpt:
      "We're building a bench of practitioners for hiring teams — TM analysts, KYC reviewers, sanctions dispositioners and investigators across banking, fintech and crypto. Drop your CV and the roles you're open to.",
    replies: 23,
    views: 1840,
    tags: ["hiring", "talent bench"],
  },
  {
    id: "p-02",
    kind: "post",
    author: { name: "Aditi Rao", handle: "aditi-rao", role: "KYC Analyst · Mumbai" },
    time: "2h",
    hot: 2310,
    channel: "crypto-compliance",
    title: "Moving from banking ops: which AML cert actually matters for crypto compliance jobs?",
    excerpt:
      "I'm moving from banking ops into a junior crypto compliance analyst role and can study about an hour a day for the next 60 days. Is one certification worth it, or do hiring managers care more about demonstrated alert-disposition skill?",
    replies: 14,
    views: 2300,
    tags: ["career", "certification"],
  },
  {
    id: "p-03",
    kind: "post",
    author: { name: "Daniel Mensah", handle: "dmensah-tm", role: "Senior TM Analyst · London" },
    time: "5h",
    hot: 1876,
    channel: "tm-alert-triage",
    title: "Cleared my first 200-alert backlog in a week — the disposition framework that worked",
    excerpt:
      "Our queue hit 1,900 alerts after a rule tuning change. I stopped dispositioning one-by-one and batch-triaged by typology first. Here's the exact order I used and where QA pushed back.",
    replies: 31,
    views: 3120,
    tags: ["alert triage", "backlog"],
  },
  {
    id: "p-04",
    kind: "post",
    author: { name: "Sara Kim", handle: "sara-sar", role: "BSA Officer · New York" },
    time: "8h",
    hot: 1644,
    channel: "sar-writing",
    title: "Narrative feedback: 'who/what/when/where/why' isn't enough — examiners want the *how*",
    excerpt:
      "Our last exam finding dinged us for narratives that listed facts without the investigative path. The fix that worked: write the trail like a story — what you checked, what ruled things out, why suspicion remained.",
    replies: 19,
    views: 1980,
    tags: ["SAR", "examiner feedback"],
  },
  {
    id: "p-05",
    kind: "post",
    author: { name: "Rohan Iyer", handle: "rohan-kyc", role: "EDD Analyst · Dubai" },
    time: "12h",
    hot: 1204,
    channel: "kyc-onboarding",
    title: "UBO unwrapping: the nominee-director pattern that keeps appearing in Gulf free-zone entities",
    excerpt:
      "Third case this quarter where a 'consulting FZ-LLC' has a UAE national nominee director and a BVI parent. Here's the paper trail that finally surfaced the real controller.",
    replies: 11,
    views: 1240,
    tags: ["UBO", "CDD", "Gulf corridor"],
  },
  {
    id: "p-06",
    kind: "post",
    author: { name: "Elena Petrova", handle: "elena-sanctions", role: "Sanctions Analyst · Frankfurt" },
    time: "Dec 13",
    hot: 1518,
    channel: "sanctions-screening",
    title: "Fuzzy-match triage: transliteration variants are eating our analyst hours",
    excerpt:
      "Cyrillic↔Latin name variants plus patronymics are generating 40% of our false-positive queue. Sharing the alias-table approach that cut it by half — and where it still fails.",
    replies: 17,
    views: 1670,
    tags: ["sanctions", "false positives"],
  },
  {
    id: "p-07",
    kind: "job",
    author: { name: "Priya Nair", handle: "priya-aml", role: "MLRO · Bengaluru", top: true },
    time: "Dec 12",
    hot: 1430,
    channel: "job-board",
    title: "Transaction Monitoring Analyst — Bitfinex",
    excerpt:
      "Bitfinex (crypto exchange) is hiring a remote TM analyst for APAC/LATAM timezones — on-chain and fiat alert review with blockchain-analytics tooling. Entry-level friendly.",
    replies: 4,
    views: 980,
    jobId: "bitfinex-tm-remote",
    tags: ["remote", "fintech"],
  },
  {
    id: "p-08",
    kind: "post",
    author: { name: "Kwame Asante", handle: "kwame-screen", role: "Screening Ops Lead · Accra" },
    time: "Dec 12",
    hot: 998,
    channel: "hiring-signals",
    title: "What 2027 crypto-compliance JDs are really asking for (UK, UAE, US)",
    excerpt:
      "Three markets now require locally-approved MLRO/compliance oversight before firms can operate — and every applicant is hiring for the same two roles at once. Here's what the JDs signal.",
    replies: 9,
    views: 1450,
    tags: ["hiring", "MLRO", "crypto"],
  },
  {
    id: "p-09",
    kind: "post",
    author: { name: "Mei Lin", handle: "meilin-invest", role: "Investigator · Singapore" },
    time: "Dec 11",
    hot: 876,
    channel: "aml-discussions",
    title: "TBML or just expensive freight? Reading invoices like an investigator",
    excerpt:
      "Over-invoicing vs market benchmarks, multiple invoicing across customs/bank/service docs, and the 'consulting fee' pattern. Walkthrough of a real-ish case file.",
    replies: 22,
    views: 1890,
    tags: ["TBML", "trade finance"],
  },
  {
    id: "p-10",
    kind: "post",
    author: { name: "Tomás Silva", handle: "tomas-cert", role: "CAMS candidate · Lisbon" },
    time: "Dec 10",
    hot: 742,
    channel: "cert-prep",
    title: "CAMS vs IIBF AML/KYC — which one actually moves the needle for Tier-2 bank roles?",
    excerpt:
      "Recruiters at two Indian banks told me different things. Comparing syllabus overlap, exam difficulty reports, and what hiring managers actually filter on.",
    replies: 27,
    views: 2100,
    tags: ["CAMS", "IIBF", "careers"],
  },
  {
    id: "p-11",
    kind: "post",
    author: { name: "Fatima Hassan", handle: "fatima-new", role: "New member · Karachi" },
    time: "Dec 10",
    hot: 410,
    channel: "introductions",
    title: "Hi all — banking ops to AML analyst, 3 months in",
    excerpt:
      "Moved from teller operations into a junior AML analyst seat. The alert queue was a shock — grateful for this community's disposition threads.",
    replies: 8,
    views: 320,
    tags: ["introduction"],
  },
  {
    id: "p-12",
    kind: "post",
    author: { name: "James Okafor", handle: "jokafor-fraud", role: "Fraud Ops · Lagos" },
    time: "Dec 9",
    hot: 690,
    channel: "weekly-challenge",
    title: "Weekly challenge: the authorised-push-payment that wasn't — my disposition",
    excerpt:
      "APP scam case from this week's challenge. Customer 'authorised' the transfer but the signals said victim, not fraudster. Posting my call and reasoning — roast it.",
    replies: 16,
    views: 980,
    tags: ["APP fraud", "challenge"],
  },
  {
    id: "p-13",
    kind: "post",
    author: { name: "Ingrid Larsen", handle: "ingrid-edd", role: "EDD Specialist · Oslo" },
    time: "Dec 8",
    hot: 655,
    channel: "kyc-onboarding",
    title: "Source of wealth for crypto-native founders — the documentation that actually satisfies examiners",
    excerpt:
      "Exchange trade histories, on-chain clustering exports, cap-table docs — what worked, what got bounced back, and the narrative structure that passed review.",
    replies: 13,
    views: 1120,
    tags: ["EDD", "crypto", "source of wealth"],
  },
  {
    id: "p-14",
    kind: "post",
    author: { name: "Marcus Webb", handle: "marcus-events", role: "Compliance Manager · Manchester" },
    time: "Dec 7",
    hot: 388,
    channel: "events-announcements",
    title: "ACAMS chapter meetup + free webinar: sanctions evasion typologies 2026",
    excerpt:
      "Local chapter meetup next month plus a free webinar on sanctions-evasion typologies — layered front companies, trade-based bypass, crypto off-ramps. Details inside.",
    replies: 5,
    views: 640,
    tags: ["events", "sanctions"],
  },
  {
    id: "p-15",
    kind: "post",
    author: { name: "Nadia Rahman", handle: "nadia-tm", role: "TM Analyst · Dhaka" },
    time: "Dec 6",
    hot: 521,
    channel: "interview-prep",
    title: "Interview question that got me: 'walk me through a SAR you filed' — how I answered",
    excerpt:
      "They didn't want the form fields — they wanted the investigation. Here's the structure I used (anonymised) and the follow-up questions that almost tripped me.",
    replies: 18,
    views: 1340,
    tags: ["interview", "SAR"],
  },
];

export interface ForumMember {
  name: string;
  handle: string;
  role: string;
  joined: string;
}

export const FORUM_MEMBERS: ForumMember[] = [
  { name: "Priya Nair", handle: "priya-aml", role: "MLRO · Bengaluru", joined: "Dec 14" },
  { name: "Tomás Silva", handle: "tomas-cert", role: "CAMS candidate · Lisbon", joined: "Dec 13" },
  { name: "Fatima Hassan", handle: "fatima-new", role: "AML Analyst · Karachi", joined: "Dec 12" },
  { name: "James Okafor", handle: "jokafor-fraud", role: "Fraud Ops · Lagos", joined: "Dec 11" },
  { name: "Mei Lin", handle: "meilin-invest", role: "Investigator · Singapore", joined: "Dec 10" },
  { name: "Daniel Mensah", handle: "dmensah-tm", role: "Senior TM Analyst · London", joined: "Dec 9" },
];

export function forumChannelName(id: string): string {
  return FORUM_CHANNELS.find((c) => c.id === id)?.name ?? id;
}
