// Supplementary hover-tooltip terms — acronyms and tough vocabulary that
// complement the main glossary in content.ts. Rendered by ChapterContent
// with the same dotted-underline + tooltip pattern, styled by kind.

export type ExtraTerm = {
  term: string;
  def: string;
  kind: "acronym" | "term";
};

export const EXTRA_TERMS: ExtraTerm[] = [
  // ---- acronyms not already in the glossary ----
  { term: "STR", def: "Suspicious Transaction Report — the UK/FATF-style report filed with the FIU when activity suggests money laundering or terrorist financing.", kind: "acronym" },
  { term: "SAR", def: "Suspicious Activity Report — the US equivalent of an STR, filed with FinCEN.", kind: "acronym" },
  { term: "ML", def: "Money laundering — the process of disguising the illicit origin of funds so they appear legitimate.", kind: "acronym" },
  { term: "TF", def: "Terrorist financing — providing funds for terrorist acts or organisations; the source may be legitimate or illicit.", kind: "acronym" },
  { term: "CTF", def: "Counter-terrorist financing — the legal and operational framework for detecting and preventing terrorist financing.", kind: "acronym" },
  { term: "PF", def: "Proliferation financing — financing the spread of weapons of mass destruction; a FATF priority alongside ML and TF.", kind: "acronym" },
  { term: "TM", def: "Transaction monitoring — automated surveillance of account activity against rules and models to surface suspicious patterns.", kind: "acronym" },
  { term: "FI", def: "Financial institution — banks, lenders, payment firms and any entity offering financial services.", kind: "acronym" },
  { term: "LE", def: "Law enforcement — police, agencies and investigators who act on financial intelligence.", kind: "acronym" },
  { term: "MLRO", def: "Money Laundering Reporting Officer — the nominated officer responsible for SAR/STR decisions and FIU liaison.", kind: "acronym" },
  { term: "NPO", def: "Non-profit organisation — charities and NGOs; vulnerable to diversion and terrorist financing.", kind: "acronym" },
  { term: "NGO", def: "Non-governmental organisation — private organisations often active in high-risk jurisdictions.", kind: "acronym" },
  { term: "BO", def: "Beneficial owner — the natural person who ultimately owns or controls an entity.", kind: "acronym" },
  { term: "DeFi", def: "Decentralised finance — financial services run by smart contracts without a central intermediary.", kind: "acronym" },
  { term: "NFT", def: "Non-fungible token — a unique crypto asset; can be abused for laundering via wash trading and inflated prices.", kind: "acronym" },
  { term: "CBDC", def: "Central bank digital currency — a digital form of sovereign money issued by a central bank.", kind: "acronym" },
  { term: "P2P", def: "Peer-to-peer — direct transfers between individuals, often via apps or crypto wallets.", kind: "acronym" },
  { term: "OTC", def: "Over-the-counter — trades negotiated directly rather than on an exchange.", kind: "acronym" },
  { term: "KYT", def: "Know your transaction — monitoring the transactions themselves, not just the customer.", kind: "acronym" },
  { term: "MSB", def: "Money services business — firms transmitting money, exchanging currency or issuing stored value.", kind: "acronym" },
  { term: "OFSI", def: "UK Office of Financial Sanctions Implementation — the body that enforces UK sanctions.", kind: "acronym" },
  { term: "FATCA", def: "US Foreign Account Tax Compliance Act — requires reporting of US persons' foreign accounts.", kind: "acronym" },
  { term: "CRS", def: "Common Reporting Standard — the OECD automatic exchange of financial account information between tax authorities.", kind: "acronym" },
  { term: "MLA", def: "Mutual legal assistance — formal treaty channels for cross-border evidence gathering.", kind: "acronym" },
  { term: "POCA", def: "UK Proceeds of Crime Act — the legislation governing asset recovery and confiscation.", kind: "acronym" },

  // ---- tough terms / vocabulary ----
  { term: "strict liability", def: "Liability without needing to prove intent or negligence — a breach of sanctions rules is an offence even if accidental.", kind: "term" },
  { term: "correspondent bank", def: "A bank that provides services to another bank in a different jurisdiction, enabling cross-border payments.", kind: "term" },
  { term: "nested correspondent", def: "A chain where a respondent bank's customer is itself a bank — visibility into the underlying transaction is lost.", kind: "term" },
  { term: "nostro account", def: "An account a bank holds in its own name at a foreign bank, used to settle cross-border payments.", kind: "term" },
  { term: "vostro account", def: "The mirror of a nostro — a foreign bank's account held at your bank.", kind: "term" },
  { term: "shell company", def: "A company with little or no real business activity, used to obscure ownership or move funds.", kind: "term" },
  { term: "front company", def: "A seemingly legitimate business used as cover for illicit activity or commingled funds.", kind: "term" },
  { term: "smurfing", def: "Splitting large amounts into smaller transactions below reporting thresholds.", kind: "term" },
  { term: "structuring", def: "The same technique as smurfing — deliberately structuring transactions to evade thresholds.", kind: "term" },
  { term: "velocity", def: "How fast money moves through an account — rapid in-and-out movement is a layering signal.", kind: "term" },
  { term: "mule account", def: "An account used to receive and forward criminal proceeds, often controlled by a money mule.", kind: "term" },
  { term: "peel chain", def: "A crypto laundering pattern where small amounts are repeatedly peeled off a large balance through many hops.", kind: "term" },
  { term: "chain-hopping", def: "Moving crypto across different blockchains to break the transaction trail.", kind: "term" },
  { term: "cryptocurrency mixer", def: "A service that pools and redistributes coins to obscure the transaction trail.", kind: "term" },
  { term: "unhosted wallet", def: "A self-custodied crypto wallet not controlled by any VASP — it can't reciprocate Travel Rule data.", kind: "term" },
  { term: "dark fleet", def: "Vessels operating with obscured ownership and disabled tracking to move sanctioned cargo.", kind: "term" },
  { term: "MT103", def: "The SWIFT message format for single customer credit transfers — the backbone of cross-border wires.", kind: "term" },
  { term: "SWIFT", def: "The global messaging network banks use to instruct cross-border payments.", kind: "term" },
];
