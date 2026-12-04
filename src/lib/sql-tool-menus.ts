import type { ToolMenuConfig } from "@/components/ProToolMenu";

/** Preview-menu configs for the three Pro tools on /sql — shown to free
 *  users instead of a dead-end paywall: what's inside, what to learn
 *  first, and the free way to start today. */

export const SQL_IDE_MENU: Omit<ToolMenuConfig, "stage"> = {
  icon: "⌨️",
  title: "AML/KYC SQL IDE",
  blurb:
    "Guided lessons, investigation scenarios and a free scratchpad — runs entirely in your browser.",
  items: [
    {
      label: "8 guided lessons",
      desc: "SELECT → filters → aggregates → JOINs → window functions → CTEs, each checkpoint checked live against your query",
      free: false,
    },
    {
      label: "14 investigation scenarios",
      desc: "Structuring bands, peel chains, mixer exposure, fan-in hubs — graded against reference queries on bank and on-chain data",
      free: false,
    },
    {
      label: "Scratchpad",
      desc: "Free query on all four tables — transactions, chain_transactions, contacts, customers",
      free: true,
      href: "/sql/ide",
    },
    {
      label: "Real-data import",
      desc: "Drop a Dune or Cryo CSV export in and query it like a production table",
      free: false,
    },
  ],
  prereqs: [
    {
      note: "Comfort reading a table of rows and columns — you don't need to be a programmer",
      practice: "Lesson 1 is free — open the IDE",
      href: "/sql/ide",
    },
    {
      note: "Basic SQL: SELECT, WHERE, ORDER BY",
      practice: "Free interactive lessons on SQLBolt",
      href: "https://sqlbolt.com",
    },
    {
      note: "KYC vocabulary: CDD, EDD, risk tier, TM alert",
      practice: "Browse the glossary",
      href: "/glossary",
    },
  ],
  freeHref: "/sql/ide",
  freeLabel: "Try lesson 1 + scratchpad free",
};

export const TM_LAB_MENU: Omit<ToolMenuConfig, "stage"> = {
  icon: "📡",
  title: "On-chain TM lab",
  blurb:
    "Watch a live blockchain feed and flag suspicious transactions like a monitoring analyst.",
  items: [
    {
      label: "Live alert feed",
      desc: "A stream of on-chain transfers scored like a real monitoring queue — disposition each one",
      free: false,
    },
    {
      label: "Typology tagging",
      desc: "Map every alert to the pattern it matches — structuring, layering, mixer exposure",
      free: false,
    },
    {
      label: "Case notes",
      desc: "Write the analyst note a SAR narrative would cite",
      free: false,
    },
  ],
  prereqs: [
    {
      note: "What a transaction-monitoring alert is and why false-positive rates matter",
      practice: "The free alert sandbox runs the same drill",
      href: "/sandbox",
    },
    {
      note: "Typology basics — structuring, layering, mixing",
      practice: "Typology library",
      href: "/typologies",
    },
  ],
  freeHref: "/sandbox",
  freeLabel: "Practice on the free alert sandbox",
};

export const CHAINALYSIS_MENU: Omit<ToolMenuConfig, "stage"> = {
  icon: "🕸️",
  title: "Chainalysis-style investigation bench",
  blurb:
    "Trace wallet exposure graphs hop-by-hop and file risk verdicts like a Reactor analyst.",
  items: [
    {
      label: "3 investigation cases",
      desc: "AL-2201 structuring band, AL-2202 mixer exposure, AL-2203 exchange cash-out — each with a hidden truth to uncover",
      free: false,
    },
    {
      label: "Trace-point economy",
      desc: "Spend investigation budget to unmask counterparties hop by hop — like Reactor credits",
      free: false,
    },
    {
      label: "Realtime typology signals",
      desc: "Mixer, sanctions, fan-in, peel-chain and round-amount detection fires as you trace",
      free: false,
    },
    {
      label: "Risk verdicts",
      desc: "File typologies and severity per case — scored against the ground truth",
      free: false,
    },
  ],
  prereqs: [
    {
      note: "Blockchain basics — a wallet is an address, a transaction is a transfer of value",
      practice: "Tech-skills role breakdown",
      href: "/tech",
    },
    {
      note: "Follow-the-money thinking — funds hop through intermediaries to break the trail",
      practice: "Query chain_transactions in the free IDE scratchpad",
      href: "/sql/ide",
    },
  ],
  freeHref: "/sql/ide",
  freeLabel: "Query chain_transactions free",
};
