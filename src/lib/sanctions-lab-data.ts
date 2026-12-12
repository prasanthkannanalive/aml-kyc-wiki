// Sanctions Screening Lab — the ComplyAdvantage/Oracle FCCM workflow:
// a screening system returns fuzzy hits against sanctions lists; the
// analyst must decide true match (freeze/escalate), false positive
// (document and clear), or needs-verification (insufficient identifiers).
// Teaches the 80%-match rule, transliteration traps, alias hits and the
// strict-liability cost of missing a real designation.

export type ScreenVerdict = "match" | "clear" | "verify";

export interface SanctionHit {
  list: string;
  entry: string;
  program: string;
  /** identifiers as they appear on the list entry */
  identifiers: { label: string; value: string }[];
  aliases?: string[];
}

export interface SanctionCase {
  id: string;
  ref: string;
  customer: string;
  segment: string;
  /** what the screening engine returned — the fuzzy hit */
  hit: SanctionHit;
  /** identifiers the customer actually provided at onboarding */
  customerIds: { label: string; value: string }[];
  context: string[];
  answer: ScreenVerdict;
  explanation: string;
}

export const SCREEN_OPTIONS: { id: ScreenVerdict; label: string; desc: string }[] = [
  {
    id: "match",
    label: "True match — freeze & escalate",
    desc: "Identifiers confirm the designation — block the account, freeze assets, file as required",
  },
  {
    id: "clear",
    label: "False positive — clear & document",
    desc: "Identifiers rule the designation out — record the non-match rationale and close",
  },
  {
    id: "verify",
    label: "Needs verification",
    desc: "Plausibly the same person/entity but identifiers are insufficient — gather more before deciding",
  },
];

export const SANCTION_CASES: SanctionCase[] = [
  {
    id: "sc-01",
    ref: "SCR-8841",
    customer: "Dmitri Volkov",
    segment: "Individual — business account",
    hit: {
      list: "OFAC SDN",
      entry: "VOLKOV, Dmitri",
      program: "Russia-Related Sanctions",
      identifiers: [
        { label: "DOB", value: "11 Apr 1972" },
        { label: "Nationality", value: "Russia" },
        { label: "Also known as", value: "Dmitry Volkov" },
      ],
      aliases: ["Dmitry Volkov"],
    },
    customerIds: [
      { label: "Full name", value: "Dmitri Volkov" },
      { label: "DOB", value: "11 Apr 1972" },
      { label: "Nationality", value: "Russia" },
      { label: "Passport", value: "RU-55219084" },
    ],
    context: [
      "Customer opened account 3 weeks ago for 'import-export consulting'",
      "Passport scan matches name and DOB on the SDN entry",
      "No adverse media found — designation is recent",
    ],
    answer: "match",
    explanation:
      "Exact name, exact DOB, same nationality, and the passport confirms identity. A true SDN match is strict liability — freeze the account immediately, block transactions, reject within 10 business days under OFAC rules, and escalate to the MLRO. Do not tip the customer off.",
  },
  {
    id: "sc-02",
    ref: "SCR-8907",
    customer: "Mohammed Ali",
    segment: "Individual — salary account",
    hit: {
      list: "OFAC SDN",
      entry: "ALI, Mohammed",
      program: "Narcotics Trafficking",
      identifiers: [
        { label: "DOB", value: "14 Mar 1961" },
        { label: "Nationality", value: "Pakistan" },
        { label: "Location", value: "Quetta, Pakistan" },
      ],
    },
    customerIds: [
      { label: "Full name", value: "Mohammed Ali" },
      { label: "DOB", value: "02 Aug 1985" },
      { label: "Nationality", value: "Egypt" },
      { label: "Employed at", value: "Cairo teaching hospital" },
    ],
    context: [
      "'Mohammed Ali' is one of the most common names on earth — the engine scored 72% on name alone",
      "Every disqualifying identifier differs: DOB 24 years apart, different nationality, different continent",
      "Customer has 4 years of clean transaction history",
    ],
    answer: "clear",
    explanation:
      "Classic namesake false positive. The screening engine matched on name only; DOB, nationality and life circumstances all rule out the designation. Document the specific non-matching identifiers (that's what auditors check) and clear — but keep the record; a weak-match rationale file is your defense if the decision is ever reviewed.",
  },
  {
    id: "sc-03",
    ref: "SCR-8934",
    customer: "Volkov Trading LLC",
    segment: "Corporate — trade finance",
    hit: {
      list: "OFAC SDN",
      entry: "VOLKOV, Dmitri",
      program: "Russia-Related Sanctions",
      identifiers: [
        { label: "DOB", value: "11 Apr 1972" },
        { label: "Nationality", value: "Russia" },
      ],
    },
    customerIds: [
      { label: "Entity name", value: "Volkov Trading LLC" },
      { label: "Registered", value: "Tbilisi, Georgia" },
      { label: "UBO declared", value: "Tamar Volkov (sister of Dmitri)" },
      { label: "Entity DOB", value: "n/a" },
    ],
    context: [
      "Entity name contains the sanctioned individual's surname — engine flagged at 64%",
      "UBO declaration says ownership sits with 'Tamar Volkov', described as the sanctioned man's sister",
      "No Dmitri Volkov listed as officer, director or shareholder in onboarding docs",
    ],
    answer: "verify",
    explanation:
      "The entity itself is not designated, but the beneficial-ownership picture is unresolved. If Dmitri Volkov — directly or through intermediaries — owns or controls this LLC, transacting with it can violate sanctions just as dealing with him directly would. Pull the full UBO chain and registry docs before clearing or escalating; this is exactly the case EDD exists for.",
  },
  {
    id: "sc-04",
    ref: "SCR-9012",
    customer: "Khalid Nusairat",
    segment: "Individual — remittance account",
    hit: {
      list: "UN Consolidated / OFAC SDN",
      entry: "NUSAIRAT, Khalid (aka Abu Saja)",
      program: "Terrorism — ISIS facilitation",
      identifiers: [
        { label: "Nationality", value: "Palestinian" },
        { label: "Aliases", value: "Abu Saja; Abu Khalid al-Nusairat" },
        { label: "Notes", value: "Facilitator of foreign-fighter travel, 2015–2017" },
      ],
      aliases: ["Abu Saja", "Abu Khalid al-Nusairat"],
    },
    customerIds: [
      { label: "Full name", value: "Khalid Nusairat" },
      { label: "Also known as", value: "Abu Saja" },
      { label: "Nationality", value: "Palestinian" },
      { label: "DOB", value: "Not provided — customer declined" },
    ],
    context: [
      "The customer's self-declared alias matches a listed alias verbatim",
      "Name + nationality also match the SDN entry",
      "Customer declined to provide DOB during onboarding — flagged as incomplete CDD",
    ],
    answer: "match",
    explanation:
      "Name, nationality and a verbatim alias hit — the combination is conclusive even without DOB. Alias matches are how sanctioned actors actually get caught; 'Abu Saja' is not a random kunya coincidence in this context. Freeze, escalate, and treat the refused DOB as an aggravating factor, not a mitigating one.",
  },
  {
    id: "sc-05",
    ref: "SCR-9077",
    customer: "Sergei Petrov",
    segment: "Individual — correspondent banking",
    hit: {
      list: "EU Consolidated / OFAC SDN",
      entry: "PETROV, Sergey",
      program: "Cybercrime — ransomware ecosystem",
      identifiers: [
        { label: "DOB", value: "03 Sep 1979" },
        { label: "Nationality", value: "Russia" },
        { label: "Also known as", value: "Sergei Petrov; Serge Petrov" },
      ],
      aliases: ["Sergei Petrov", "Serge Petrov"],
    },
    customerIds: [
      { label: "Full name", value: "Sergei Petrov" },
      { label: "DOB", value: "03 Sep 1978" },
      { label: "Nationality", value: "Russia" },
      { label: "Occupation", value: "Software engineer" },
    ],
    context: [
      "Name transliteration matches (Sergei vs Sergey — same person, different spelling convention)",
      "DOB differs by exactly one year: customer says 1978, list says 1979",
      "Passport number on file does not appear in the SDN record",
    ],
    answer: "verify",
    explanation:
      "Everything is close but nothing is exact: transliteration variant, one-year DOB discrepancy, no corroborating identifier on the list entry. A one-year DOB difference can be a typo — or a different person. Request a certified passport copy and compare the document photo/number against any available list data before deciding. Never clear on 'probably different' when the downside is strict liability.",
  },
  {
    id: "sc-06",
    ref: "SCR-9130",
    customer: "Nordwind Shipping GmbH",
    segment: "Corporate — trade settlement",
    hit: {
      list: "OFAC SDN",
      entry: "NORDWIND SHIPPING GMBH",
      program: "Russia-Related Sanctions — shadow fleet",
      identifiers: [
        { label: "Entity type", value: "Company" },
        { label: "Jurisdiction", value: "Germany (claimed); vessels flagged Panama" },
        { label: "Notes", value: "Suspected sanctions-evasion vessel operator" },
      ],
    },
    customerIds: [
      { label: "Entity name", value: "Nordwind Shipping GmbH" },
      { label: "Registered", value: "Hamburg, Germany" },
      { label: "LEI", value: "529900KQ8W3J8H2N1P4R" },
      { label: "Fleet", value: "3 general-cargo vessels" },
    ],
    context: [
      "Entity name matches the SDN entry exactly — 100% name score",
      "German commercial register extract confirms the GmbH exists and is active",
      "LEI lookup shows no sanctions flag, but LEIs are self-declared data — not authoritative",
    ],
    answer: "match",
    explanation:
      "An exact entity-name match on the SDN list is a designation hit — the entity exists (registry confirms) and the name is identical. LEI data is self-reported and cannot clear a sanctions designation. Freeze, escalate, and check whether any vessels in the customer's fleet appear on the OFAC vessel list before the compliance deadline.",
  },
  {
    id: "sc-07",
    ref: "SCR-9201",
    customer: "Ivan Petrenko",
    segment: "Individual — digital payments",
    hit: {
      list: "OFAC SDN",
      entry: "PETRENKO, Ivan",
      program: "Cybercrime — carding infrastructure",
      identifiers: [
        { label: "DOB", value: "22 Nov 1978" },
        { label: "Nationality", value: "Ukraine" },
        { label: "Notes", value: "Operated carding forums 2014–2019" },
      ],
    },
    customerIds: [
      { label: "Full name", value: "Ivan Petrenko" },
      { label: "DOB", value: "14 Jun 2001" },
      { label: "Nationality", value: "Ukraine" },
      { label: "Occupation", value: "University student, born 2001" },
    ],
    context: [
      "Name and nationality match; DOB is 23 years apart",
      "The SDN subject operated carding forums in 2014–2019 — the customer was a child then",
      "Customer onboarded last month for a student account",
    ],
    answer: "clear",
    explanation:
      "Impossible match: the designated person was an adult running carding forums while this customer was a minor. DOB is the disqualifying identifier — document it precisely ('customer DOB 2001 vs list DOB 1978; age gap makes identity impossible') and clear. Age arithmetic is the cleanest false-positive kill in screening.",
  },
  {
    id: "sc-08",
    ref: "SCR-9276",
    customer: "Ahmed Hassan",
    segment: "Individual — money services",
    hit: {
      list: "UN Consolidated / OFAC SDN",
      entry: "HASSAN, Ahmed",
      program: "Terrorism — Houthi facilitation network",
      identifiers: [
        { label: "Nationality", value: "Yemen" },
        { label: "Aliases", value: "Ahmed Hassan al-Houthi" },
        { label: "Notes", value: "Financial facilitator; DOB not listed" },
      ],
    },
    customerIds: [
      { label: "Full name", value: "Ahmed Hassan" },
      { label: "Nationality", value: "Yemen" },
      { label: "DOB", value: "Not collected — non-resident customer" },
      { label: "Occupation", value: "Unknown" },
    ],
    context: [
      "The SDN entry itself carries no DOB — the strongest disqualifier you usually rely on is absent",
      "Customer is a non-resident using the account for family remittances",
      "Transaction pattern so far is consistent with stated purpose — but only 6 weeks of history",
    ],
    answer: "verify",
    explanation:
      "Name + nationality match a terrorism designation, and the list gives you no DOB to exclude on. With non-resident status and no occupation, you cannot clear this — and you cannot confirm it either. Request certified ID + proof of address (triggers enhanced CDD for non-residents anyway), check the customer's transaction corridor against known facilitation routes, and escalate to the MLRO for a senior decision.",
  },
  {
    id: "sc-09",
    ref: "SCR-9344",
    customer: "Elena Vasquez",
    segment: "Individual — private banking",
    hit: {
      list: "OFAC SDN",
      entry: "VASQUEZ, Elena",
      program: "Venezuela-related Sanctions",
      identifiers: [
        { label: "DOB", value: "19 Jan 1970" },
        { label: "Nationality", value: "Venezuela" },
        { label: "Notes", value: "Former state oil company official" },
      ],
    },
    customerIds: [
      { label: "Full name", value: "Elena Vasquez" },
      { label: "DOB", value: "19 Jan 1970" },
      { label: "Nationality", value: "Spain (naturalized 2015)" },
      { label: "Occupation", value: "Architect, Madrid" },
    ],
    context: [
      "Name and DOB match exactly — but nationality on file is Spain, not Venezuela",
      "Customer immigrated 20 years ago; Spanish passport on file",
      "Occupation and residence have zero connection to Venezuelan state structures",
    ],
    answer: "verify",
    explanation:
      "Exact name + DOB match with a nationality difference — this is the dangerous middle case. Designated persons sometimes naturalize or the list nationality can be stale. Before clearing: pull the SDN entry's full record for additional identifiers (passport numbers are sometimes embedded in remarks), check whether 'former state oil official' fits the customer's history (it doesn't), and get senior sign-off. Exact name+DOB matches deserve verification, not assumptions.",
  },
  {
    id: "sc-10",
    ref: "SCR-9402",
    customer: "Greenfield Trading FZE",
    segment: "Corporate — e-commerce settlements",
    hit: {
      list: "EU Consolidated (removed entry)",
      entry: "GREENFIELD TRADING FZE",
      program: "Belarus-related Sanctions — removed 2023",
      identifiers: [
        { label: "Entity type", value: "Free zone company" },
        { label: "Jurisdiction", value: "UAE (Dubai)" },
        { label: "Removed", value: "Delisted 14 Mar 2023 following court review" },
      ],
    },
    customerIds: [
      { label: "Entity name", value: "Greenfield Trading FZE" },
      { label: "Registered", value: "Dubai Multi Commodities Centre" },
      { label: "UBO", value: "Two EU-resident individuals" },
      { label: "Incorporated", value: "2019" },
    ],
    context: [
      "The screening engine matched a REMOVED list entry — the designation no longer exists",
      "But the entity was incorporated in 2019, four years before the delisting",
      "Delisting followed a court review — check the removal reason, not just the removal",
    ],
    answer: "verify",
    explanation:
      "Removed entries are a trap: the name still scores on fuzzy matching, but the legal designation is gone. However — the entity existed before delisting, and 'court review' removals sometimes mean insufficient evidence rather than innocence. Check the removal notice: if delisted for evidentiary failure vs. successful appeal, the risk picture differs. Document which list version you screened against and the removal date — that's the audit trail.",
  },
];
