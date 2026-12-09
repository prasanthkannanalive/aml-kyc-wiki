// Virtual-asset risk categories — reference data distilled from
// FATF (2020) "Virtual Assets Red Flag Indicators of Money Laundering
// and Terrorist Financing" and FATF (2021) VASP risk-based guidance.
// Used by /crypto-risk and cross-linked from typologies + virtual-asset course.

export interface RiskCategory {
  slug: string;
  name: string;
  severity: "Critical" | "High" | "Elevated" | "Informational";
  blurb: string;
  howItWorks: string;
  redFlags: string[];
  analystNote: string;
}

export const CRYPTO_RISK_CATEGORIES: RiskCategory[] = [
  {
    slug: "sanctions-exposure",
    name: "Sanctions exposure",
    severity: "Critical",
    blurb:
      "Direct or indirect exposure to OFAC SDN-listed addresses, sanctioned exchanges, or jurisdictions under comprehensive sanctions programmes.",
    howItWorks:
      "Sanctioned actors route funds through chain hops, nested services, or front companies to reach the open blockchain. Screening must catch not just the listed address but funds that have transited sanctioned infrastructure — Garantex, Tornado Cash, and Lazarus-attributed wallets are the canonical examples.",
    redFlags: [
      "Counterparty address on OFAC SDN or UK OFSI consolidated list",
      "Exposure within N hops of a sanctioned service (mixer, exchange, darknet market)",
      "Fiat on-ramp from a sanctioned-jurisdiction exchange",
      "Rapid movement after a deposit from a listed address — 'hot wallet evacuation' pattern",
    ],
    analystNote:
      "OFAC strict liability applies to US persons — a single hop through a sanctioned mixer can taint downstream funds. Exposure scoring beats binary list-matching: a wallet two hops from Garantex is different from one fifty hops away.",
  },
  {
    slug: "mixers-tumblers",
    name: "Mixers & tumblers",
    severity: "Critical",
    blurb:
      "Services that pool and redistribute funds to break the on-chain audit trail — coinjoin, chainalysis-flagged tumblers, and sanctioned mixers like Tornado Cash.",
    howItWorks:
      "Users deposit funds into a shared pool; the service pays out to a different address, severing the visible link between sender and recipient. Legitimate privacy use exists, but FATF treats mixer use as a strong ML indicator when combined with other red flags — and several major mixers are now sanctioned outright.",
    redFlags: [
      "Inbound or outbound transfers to known mixer contracts/services",
      "Equal-value in-and-out pattern (deposit X, withdraw X minus fee, different address)",
      "Timing correlation: deposit followed by withdrawal within minutes/hours",
      "Withdrawal to a fresh address with no prior history — classic peel through mixing",
    ],
    analystNote:
      "Mixers are the single highest-signal category in chain analytics — vendors weight them heavily because the service's entire purpose is audit-trail destruction. But context matters: a regulated exchange hot wallet touching a mixer contract is different from a retail user's peel chain.",
  },
  {
    slug: "darknet-markets",
    name: "Darknet markets",
    severity: "High",
    blurb:
      "Onion-routed marketplaces for drugs, stolen data, weapons and fraud services — funds route through tumblers before reaching clear-net wallets.",
    howItWorks:
      "Buyers pay in crypto to market escrow wallets; vendors withdraw through mixers and nested exchanges. Chain-analysis firms maintain labelled datasets of market wallets (Silk Road successors, Hydra, etc.) — exposure typically appears 2–5 hops upstream after the market cashes out.",
    redFlags: [
      "Exposure to known darknet-market wallet clusters",
      "Pattern: many small inbound payments → mixer → consolidated withdrawal (vendor cash-out)",
      "Round-amount payments matching product price lists",
      "Co-spend patterns linking buyer and vendor wallets",
    ],
    analystNote:
      "Darknet exposure usually surfaces indirectly — the market wallet itself is long tainted, so look for the *withdrawal hop* into a clean-looking wallet, not the market address itself.",
  },
  {
    slug: "ransomware",
    name: "Ransomware & extortion",
    severity: "Critical",
    blurb:
      "Payments to ransomware crews — increasingly demanded in crypto, with several crews (LockBit, ALPHV/BlackCat, Lazarus-attributed Conti successors) under OFAC sanctions.",
    howItWorks:
      "Victims receive a demand for crypto payment within 24–72 hours, often with a 'staggered and regular' transaction pattern (FATF's exact words). Payment typically routes through a mixer or nested exchange to a crew-controlled wallet. OFAC has sanctioned multiple ransomware actors and their wallets — paying them is a strict-liability violation for US persons.",
    redFlags: [
      "Outbound payment matching a ransomware demand amount and deadline pattern",
      "Payment to a wallet with ransomware-group attribution or sanctions listing",
      "Staggered equal-value transfers timed to an extortion deadline",
      "Insurance-reimbursement crypto purchases preceding the payment",
    ],
    analystNote:
      "The bank's role is unusual: the customer is the *victim*, but the payment may still be prohibited. OFAC advisories direct victims to report (FBI/CISA) and seek licensing rather than pay — your SAR documents the attempt even if the wire never leaves.",
  },
  {
    slug: "scam-fraud",
    name: "Scams, fraud & Ponzi schemes",
    severity: "High",
    blurb:
      "Pig-butchering, fake exchanges, romance-investment scams and Ponzi schemes — victims send crypto to scam-controlled wallets, often laundered through mule networks.",
    howItWorks:
      "Scam operators collect victim funds into aggregator wallets, then layer through high-velocity churn: multiple exchanges, OTC desks, and mule accounts. FATF case studies show victims often can't explain the technology — they were coached through remote-desktop sessions or 'investment platforms' showing fake gains.",
    redFlags: [
      "Customer cannot explain wallet technology, transaction purpose, or counterparty",
      "Rapid in-and-out churn with no holding period — money moved, not invested",
      "Deposits from many unrelated individuals aggregated then forwarded (mule input)",
      "New accounts for older customers with sudden large VA purchases inconsistent with profile",
      "Crypto-to-fiat 'profit' withdrawals timed to manufactured platform milestones",
    ],
    analystNote:
      "Victim AND unwitting mule both appear in these flows. The SAR should name the *scheme* (scam/fraud) as the predicate offence and document whether the customer is victim, perpetrator, or both — the disposition differs.",
  },
  {
    slug: "theft-hacks",
    name: "Theft, hacks & stolen funds",
    severity: "High",
    blurb:
      "Proceeds from exchange hacks, DeFi exploits, wallet drainers and phishing — moved quickly through mixers and nested services before cashing out.",
    howItWorks:
      "Stolen funds typically show a distinct pattern: exploit transaction → immediate splitting into fresh wallets → rapid exchange deposits across multiple venues → conversion to privacy coins or stablecoins → cash-out. FATF notes stolen-fund deposits are a direct red flag — accepting them can itself create liability.",
    redFlags: [
      "Address appears on exchange 'stolen funds' freeze lists or hack-attribution datasets",
      "Exploit-transaction timestamp followed by immediate fan-out to fresh wallets",
      "Same-day deposits to 3+ exchanges in different jurisdictions",
      "Conversion BTC/ETH → privacy coin (XMR/ZEC) within hours of receipt",
    ],
    analystNote:
      "Speed is the signature — stolen funds move within hours because every hour of delay risks freezing. If your monitoring is batch-based (daily), you'll always see this pattern post-mortem; real-time scoring is the actual defence.",
  },
  {
    slug: "privacy-coins",
    name: "Privacy coins & AECs",
    severity: "Elevated",
    blurb:
      "Anonymity-enhanced cryptocurrencies — Monero, Zcash (shielded pool), and purpose-built privacy tokens — that break chain-analytics visibility by design.",
    howItWorks:
      "Unlike mixers (which obscure a public trail), privacy coins remove the trail itself via ring signatures, zero-knowledge proofs, or stealth addresses. FATF flags the *swap pattern*: public-chain coin → exchange → immediate conversion to privacy coin with no business explanation. Not prohibited, but a documented risk amplifier.",
    redFlags: [
      "BTC/ETH deposited then immediately swapped to XMR/ZEC/privacy token",
      "Round-trips: fiat → public coin → privacy coin → back to fiat with no holding",
      "Privacy-coin withdrawals timed to coincide with large fiat cash-outs",
      "Customer profile inconsistent with privacy-coin usage (retail user, no technical background)",
    ],
    analystNote:
      "Privacy coins aren't illegal — they're a *visibility* problem. The red flag isn't ownership, it's the *direction*: public→private swaps are the laundering leg; private→public exits are the integration leg.",
  },
  {
    slug: "unhosted-wallets",
    name: "Unhosted & self-custody wallets",
    severity: "Elevated",
    blurb:
      "Wallets outside any VASP's control — private keys held by the user. Travel Rule obligations end at the VASP boundary; beyond it, visibility depends entirely on chain analytics.",
    howItWorks:
      "Self-custody is legitimate — it's also where illicit funds go to sleep. FATF's risk-based approach treats unhosted-wallet transactions as higher-risk but not prohibited; VASPs must apply enhanced due diligence, not refusal. The gap: once funds enter a private wallet, no VASP sees the next hop.",
    redFlags: [
      "Withdrawal from VASP to a fresh unhosted address, then silence (dormant storage)",
      "Unhosted wallet transacting with multiple VASPs in different jurisdictions",
      "Large unhosted-wallet balances inconsistent with declared wealth",
      "Address reused across unrelated counterparties — aggregation point",
    ],
    analystNote:
      "Unhosted wallets are where investigations go to die — the trail doesn't end, it just leaves the regulated perimeter. Your SAR should document the *last visible hop* and the wallet's exposure history; LEAs have the tools to follow what you can't.",
  },
  {
    slug: "mule-networks",
    name: "Money mule networks",
    severity: "High",
    blurb:
      "Recruited individuals whose accounts/wallets receive and forward illicit funds — the human layer that converts crypto flows into spendable fiat or clean crypto.",
    howItWorks:
      "Mules are recruited via social media, fake job offers, or 'romance' — they receive funds (often unknowingly) and forward them for a fee or under deception. FATF case studies document networks of 150+ mules moving $108M in one operation. In crypto, mules run P2P desks, OTC trades, or simply lend their exchange accounts.",
    redFlags: [
      "Account receives transfers from many unrelated individuals then forwards aggregated sums",
      "Customer can't explain counterparty relationships or transaction purpose",
      "New account + immediate high-volume crypto activity inconsistent with profile",
      "Shared IP/device across multiple 'unrelated' accounts",
      "Older customer with sudden VA activity — potential recruited mule or scam victim",
    ],
    analystNote:
      "The mule is often a victim too — recruitment scripts exploit financial desperation. Your disposition should distinguish 'knowing participant' from 'deceived mule' — it changes whether this is a SAR on the customer or a victim-protection referral.",
  },
  {
    slug: "nested-services",
    name: "Nested services & unlicensed VASPs",
    severity: "Elevated",
    blurb:
      "Unlicensed or nested exchange services operating inside licensed platforms — users trade through a front-end that routes orders through the host exchange's liquidity.",
    howItWorks:
      "Nested services let unlicensed operators offer crypto services without their own VASP licence — they pool user funds into a master account at a licensed exchange. FATF flags this as a regulatory arbitrage: the host exchange's controls apply to the master account, but the nested service's users are invisible to CDD.",
    redFlags: [
      "Master account at licensed VASP showing aggregated activity inconsistent with declared business",
      "User-facing front-end brand different from the underlying exchange",
      "High-volume trading through a single master account with no individual CDD",
      "Nested service users transacting with mixers, darknet markets, or sanctioned addresses",
    ],
    analystNote:
      "Nested services are a supervision gap — the licensed exchange sees one customer (the nested operator), not hundreds of end users. Regulators are closing this; your alert should flag the *structure*, not just the transactions.",
  },
  {
    slug: "geographic-risk",
    name: "High-risk jurisdictions",
    severity: "Elevated",
    blurb:
      "Flows to/from FATF grey/black-list jurisdictions, sanctioned states, or weak-CFT-regime countries — regardless of the asset type.",
    howItWorks:
      "Geographic risk compounds every other category — a mixer hop is worse if the exit is in a sanctioned jurisdiction. FATF's mutual evaluations grade jurisdictions; grey-list countries get enhanced monitoring, black-list get countermeasures. For crypto, the on-chain equivalent is exchange selection: which fiat on-ramp processed the deposit.",
    redFlags: [
      "Fiat on-ramp or off-ramp through an exchange licensed in a grey/black-list jurisdiction",
      "Counterparty wallet cluster associated with a sanctioned state's financial institutions",
      "Travel Rule data showing originator/beneficiary in a high-risk jurisdiction",
      "Rapid corridor: deposit from low-risk exchange → immediate withdrawal to high-risk-jurisdiction exchange",
    ],
    analystNote:
      "Geography is a multiplier, not a standalone red flag — a $50 transfer from a grey-list jurisdiction is noise; a $500k sweep through a sanctioned-state exchange is signal. Weight it accordingly.",
  },
];

export const SEVERITY_ORDER = ["Critical", "High", "Elevated", "Informational"] as const;
