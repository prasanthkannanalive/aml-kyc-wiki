// OSINT & Adverse Media Lab — the investigation skill: given a media hit
// or open-source finding against a customer, decide whether it's material
// risk, irrelevant noise, or needs verification. Mirrors real adverse-
// media screening triage — the hardest part is namesakes and old news.

export type OsintVerdict = "material" | "noise" | "verify";

export interface OsintCase {
  id: string;
  ref: string;
  customer: string;
  segment: string;
  /** the screening hit — headline + excerpt as it appears */
  hit: { source: string; date: string; headline: string; excerpt: string };
  context: string[];
  answer: OsintVerdict;
  explanation: string;
}

export const OSINT_OPTIONS: { id: OsintVerdict; label: string; desc: string }[] = [
  { id: "material", label: "Material risk", desc: "Relevant to this customer — escalate to EDD/SAR review" },
  { id: "noise", label: "Not relevant", desc: "Namesake / stale / unrelated — document and close" },
  { id: "verify", label: "Needs verification", desc: "Plausibly relevant but unconfirmed — pull primary sources first" },
];

export const OSINT_CASES: OsintCase[] = [
  {
    id: "os-01",
    ref: "AM-2025-014",
    customer: "Khalid Al-Rashid",
    segment: "Corporate — import/export",
    hit: {
      source: "Regional business journal",
      date: "2024-11-02",
      headline: "Al-Rashid Trading sanctioned over customs fraud",
      excerpt:
        "Authorities froze assets of Al-Rashid Trading LLC after a year-long probe into systematic under-invoicing of imports. Directors named include Khalid Al-Rashid, managing partner.",
    },
    context: [
      "Customer onboarded 8 months ago as 'Al-Rashid General Trading LLC'",
      "Same managing partner name; registered address matches the article",
      "Customer's declared activity: 'general merchandise import'",
    ],
    answer: "material",
    explanation:
      "Same entity, same director, same activity — this isn't a namesake. A customs-fraud probe + asset freeze is directly relevant financial-crime history. Escalate to EDD, consider SAR on the historical pattern, and check whether the customer restructured to evade the freeze.",
  },
  {
    id: "os-02",
    ref: "AM-2025-021",
    customer: "Mohamed Hassan",
    segment: "Individual — account holder",
    hit: {
      source: "Local news archive",
      date: "2019-03-14",
      headline: "Mohamed Hassan arrested in marketplace assault",
      excerpt:
        "A Mohamed Hassan, 34, was arrested outside the central market in connection with a fight. No injuries reported. Case adjourned.",
    },
    context: [
      "Customer is 41, born in a different city than the article subject",
      "Customer's occupation: accountant; no marketplace connection",
      "Article is 6 years old, minor charge, case adjourned",
    ],
    answer: "noise",
    explanation:
      "Namesake: wrong age, wrong city, unrelated occupation, minor stale charge. This is exactly the noise adverse-media screening produces — document the non-match rationale and close. Over-flagging namesakes is how screening programs drown in false positives.",
  },
  {
    id: "os-03",
    ref: "AM-2025-033",
    customer: "Vera Kowalski",
    segment: "Individual — private banking",
    hit: {
      source: "Investigative podcast transcript",
      date: "2025-01-19",
      headline: "Episode 44: Inside the Warsaw money-laundering network",
      excerpt:
        "Sources describe a network of Warsaw-based intermediaries moving funds for sanctioned individuals. One name mentioned in court filings appears as 'V. Kowalski' — first name not confirmed in available documents.",
    },
    context: [
      "Customer is a Polish national, Warsaw resident — geography matches",
      "Customer's profile: art dealer, known in local auction circles",
      "Podcast name is incomplete — 'V. Kowalski' could be anyone",
    ],
    answer: "verify",
    explanation:
      "Plausibly relevant — right city, right surname, financial-crime context — but the identifier is incomplete. The correct move is verification: pull the court filing, confirm the first name and role before deciding materiality. Don't dismiss on thin data, don't escalate on a maybe.",
  },
  {
    id: "os-04",
    ref: "AM-2025-040",
    customer: "BlueRiver Logistics Inc",
    segment: "Corporate — freight forwarder",
    hit: {
      source: "Enforcement press release",
      date: "2024-08-21",
      headline: "OFAC designates network laundering proceeds via Gulf shipping",
      excerpt:
        "The network used freight forwarders in Turkey and UAE to move sanctioned oil proceeds. BlueRiver Logistics was not named but 'entities affiliated with its Dubai office' were referenced in the advisory.",
    },
    context: [
      "Customer's Dubai office is a joint venture with a local partner",
      "Customer handles 'general cargo' — oil products not in declared scope",
      "Advisory is 4 months old; no direct naming of the entity",
    ],
    answer: "verify",
    explanation:
      "Affiliation-by-office is ambiguous — the JV partner could be the exposed party, or the whole office could be compromised. Verify which entity was referenced and whether the JV is the nexus. If the Dubai office is implicated, this becomes material for the customer's risk rating.",
  },
  {
    id: "os-05",
    ref: "AM-2025-052",
    customer: "Dr. Priya Raman",
    segment: "Individual — med-spa owner",
    hit: {
      source: "State licensing board",
      date: "2025-02-03",
      headline: "License suspended — unlicensed practice allegations",
      excerpt:
        "Dr. Priya Raman's medical license was suspended pending investigation into performing procedures without proper credentials. Patient complaints cited.",
    },
    context: [
      "Customer owns a med-spa; declared activity is 'wellness services'",
      "License suspension is current — not stale",
      "Practicing without credentials + patient complaints = fraud-adjacent conduct",
    ],
    answer: "material",
    explanation:
      "Current, named, and directly about the customer's licensed activity — practicing without credentials is fraud and potentially endangers patients who are also your customers. Material for the risk file; also relevant if the med-spa processes card payments (consumer-harm exposure).",
  },
  {
    id: "os-06",
    ref: "AM-2025-067",
    customer: "GreenField Organics Co-op",
    segment: "Corporate — organic food distributor",
    hit: {
      source: "Trade newsletter",
      date: "2024-12-11",
      headline: "Organic sector faces pesticide-residue enforcement wave",
      excerpt:
        "Regulators announced increased inspections across organic importers. No specific companies named. GreenField was mentioned in a list of 'companies adopting voluntary residue testing' — a positive note.",
    },
    context: [
      "Customer is an organic food importer — sector-relevant article",
      "The mention is favorable — voluntary testing adoption",
      "No adverse allegation against the entity",
    ],
    answer: "noise",
    explanation:
      "Sector news with a positive mention — no allegation, no enforcement action against this entity. Industry-wide regulatory trends belong in the sector-risk file, not the customer adverse-media file. Document as reviewed-not-material.",
  },
  {
    id: "os-07",
    ref: "AM-2025-074",
    customer: "Ahmed Al-Mansoori",
    segment: "Individual — real estate investor",
    hit: {
      source: "Leaked document cache (OSINT)",
      date: "2025-03-05",
      headline: "Property records show shell-company network in customer's name",
      excerpt:
        "Property filings link 'Ahmed Al-Mansoori' to four offshore companies registered within 6 months. Registry agents used are associated with sanctioned-entity formations. Ownership percentages not disclosed in public filings.",
    },
    context: [
      "Customer declared 'real estate investment' — consistent on surface",
      "Four offshore formations in 6 months is anomalous for a retail investor",
      "Agents named in the leak are documented sanctions-formation facilitators",
    ],
    answer: "material",
    explanation:
      "OSINT leakage is still evidence — four rapid offshore formations through known sanctions-formation agents is a structuring pattern, not investment behavior. Material: EDD on the entities, beneficial-ownership tracing, and consider whether the real-estate activity is itself a laundering channel.",
  },
  {
    id: "os-08",
    ref: "AM-2025-088",
    customer: "Sofia Marchetti",
    segment: "Individual — art dealer",
    hit: {
      source: "Court records (public)",
      date: "2024-10-30",
      headline: "Buyer fraud lawsuit filed against Marchetti Gallery",
      excerpt:
        "A collector sued Marchetti Gallery alleging a $40k painting was not as described. Civil dispute; gallery denies wrongdoing. No criminal charges.",
    },
    context: [
      "Customer is the gallery's owner — named defendant connection",
      "Allegation is civil fraud (misrepresentation), not financial crime",
      "Amount is small relative to the customer's profile",
    ],
    answer: "verify",
    explanation:
      "Named connection + fraud allegation keeps this out of 'noise' territory — but it's a civil dispute over a painting, not money laundering or sanctions evasion. Verify the outcome and whether it reflects on business integrity before deciding if it affects the risk rating.",
  },
  {
    id: "os-09",
    ref: "AM-2025-095",
    customer: "Delta Freight Systems",
    segment: "Corporate — logistics",
    hit: {
      source: "Local business directory",
      date: "2025-01-08",
      headline: "Delta Freight expands to third warehouse",
      excerpt:
        "Positive business news: Delta Freight Systems opened a new distribution center, creating 40 jobs. Mayor attended ribbon-cutting.",
    },
    context: ["Customer is a logistics company", "Article is routine business expansion news"],
    answer: "noise",
    explanation:
      "Positive business news is not adverse media — screening systems sometimes catch any name mention. Document as reviewed-not-adverse and move on.",
  },
  {
    id: "os-10",
    ref: "AM-2025-103",
    customer: "Ren Liu",
    segment: "Individual — tech founder",
    hit: {
      source: "Sanctions-advisory aggregator",
      date: "2025-02-17",
      headline: "Entity 'Liu Technologies Pte Ltd' appears on trade-control watchlist",
      excerpt:
        "An entity named 'Liu Technologies Pte Ltd' was added to a trade-control end-user watchlist for alleged dual-use exports. The individual's name does not appear in the listing — only the company.",
    },
    context: [
      "Customer is founder/CEO of 'Liu Technologies Pte Ltd' — same entity",
      "Customer is an individual; the listing names only the company",
      "Watchlist (not SDN) — export-control exposure, not asset freeze",
    ],
    answer: "material",
    explanation:
      "The customer IS the entity — as principal he's exposed to the watchlisting even though his name isn't listed. Trade-control exposure is a different regime than OFAC but still material: EDD on the export controls, check whether the company's products are controlled items.",
  },
  {
    id: "os-11",
    ref: "AM-2025-117",
    customer: "Fatima Al-Sayed",
    segment: "Individual — charity worker",
    hit: {
      source: "Charity regulator filing",
      date: "2024-07-22",
      headline: "NGO under investigation for fund mismanagement",
      excerpt:
        "Al-Noor Relief Foundation is under investigation for alleged misuse of donations. No individuals named in the public filing.",
    },
    context: [
      "Customer works for the foundation as a program officer — not an officer/director",
      "No individual named in the investigation",
      "Customer's personal account activity is unrelated to the NGO's finances",
    ],
    answer: "verify",
    explanation:
      "Employed by an entity under investigation isn't the same as being implicated — but 'works there' plus proximity to mismanaged funds warrants verification: is she an officer, a beneficiary, or just staff? If she's just staff with no control, this trends toward noise; if she signs financials, material.",
  },
  {
    id: "os-12",
    ref: "AM-2025-124",
    customer: "Tom Becker",
    segment: "Individual — construction contractor",
    hit: {
      source: "Court records (criminal)",
      date: "2023-05-19",
      headline: "Contractor convicted of tax evasion — $2.1M",
      excerpt:
        "Tom Becker, owner of Becker Construction, was convicted of filing false returns over 6 years. Sentenced to 18 months. Restitution ordered.",
    },
    context: [
      "Same name, same profession, same city — confirmed same person",
      "Conviction is 2 years old; sentence completed",
      "Financial crime conviction directly relevant to banking risk",
    ],
    answer: "material",
    explanation:
      "Confirmed same person + financial-crime conviction = material regardless of age. Tax evasion conviction demonstrates willingness to deceive authorities — relevant to ongoing CDD. Keep on the risk file permanently; sentence completion doesn't erase the finding.",
  },
];
