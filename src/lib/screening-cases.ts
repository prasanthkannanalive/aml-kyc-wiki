// Screening workspace cases — each simulates one analyst-desk disposition:
// a customer/payment hits the screening stack and the analyst must decide.

export type Verdict = "true-match" | "false-positive" | "needs-verification";

export interface CompareField {
  label: string;
  customer: string;
  listed: string;
  match: boolean; // true = fields align (suspicious), false = mismatch
}

export interface MediaNote {
  headline: string;
  source: string;
  year: string;
  relevant: boolean;
}

export interface ScreeningCase {
  id: string;
  entity: string;
  type: "customer" | "payment" | "ubo";
  jurisdiction: string;
  channel: string;
  amount?: string;
  customer: CompareField[];
  listed: { name: string; program: string; list: string };
  fields: CompareField[];
  media: MediaNote[];
  pep: { isPep: boolean; note: string };
  activity: string;
  verdict: Verdict;
  rationale: string;
}

export const SCREENING_CASES: ScreeningCase[] = [
  {
    id: "sc-01",
    entity: "Nordwind Trading GmbH",
    type: "customer",
    jurisdiction: "DE",
    channel: "KYB onboarding",
    customer: [
      { label: "Legal name", customer: "Nordwind Trading GmbH", listed: "Nordwind Trading GmbH", match: true },
      { label: "Reg. no.", customer: "HRB 123456", listed: "HRB 123456", match: true },
      { label: "Address", customer: "Hamburg, DE", listed: "Hamburg, DE", match: true },
      { label: "Director", customer: "K. Janssen", listed: "K. Janssen", match: true },
      { label: "Incorporated", customer: "2019", listed: "2019", match: true },
    ],
    listed: { name: "NORDWIND TRADING GMBH", program: "EU consolidated sanctions", list: "EU" },
    fields: [
      { label: "Name", customer: "Nordwind Trading GmbH", listed: "NORDWIND TRADING GMBH", match: true },
      { label: "Reg. number", customer: "HRB 123456", listed: "HRB 123456", match: true },
      { label: "Country", customer: "Germany", listed: "Germany", match: true },
      { label: "Director", customer: "K. Janssen", listed: "K. Janssen", match: true },
      { label: "DOB (director)", customer: "1974-03-11", listed: "1974-03-11", match: true },
    ],
    media: [
      { headline: "Bundesanzeiger: Nordwind Trading registers new import licence", source: "Handelsblatt", year: "2024", relevant: false },
      { headline: "Local trade journal: Nordwind expands Hamburg logistics hub", source: "Mopo", year: "2023", relevant: false },
    ],
    pep: { isPep: false, note: "No PEP exposure found on directors or UBOs." },
    activity: "Import/export of industrial machinery parts. Expected turnover ~€4m/yr.",
    verdict: "true-match",
    rationale:
      "Every identifier matches the listed entity exactly — name, registration number, address, director and DOB. This is a designated company, not a namesake. Block onboarding, reject the relationship, and file the required sanctions report within the regulatory deadline. Do not tip off the applicant.",
  },
  {
    id: "sc-02",
    entity: "Mohammed Al-Rashid",
    type: "customer",
    jurisdiction: "AE",
    channel: "Retail onboarding",
    customer: [
      { label: "Full name", customer: "Mohammed Al-Rashid", listed: "Mohammed Al-Rashid", match: true },
      { label: "DOB", customer: "1988-07-02", listed: "1979-11-20", match: false },
      { label: "Nationality", customer: "UAE", listed: "Syria", match: false },
      { label: "Passport", customer: "UAE-5521…", listed: "n/a", match: false },
    ],
    listed: { name: "MOHAMMED AL-RASHID", program: "OFAC SDN", list: "US" },
    fields: [
      { label: "Name", customer: "Mohammed Al-Rashid", listed: "MOHAMMED AL-RASHID", match: true },
      { label: "DOB", customer: "1988-07-02", listed: "1979-11-20", match: false },
      { label: "Nationality", customer: "UAE", listed: "Syria", match: false },
      { label: "Aliases", customer: "None declared", listed: "Abu Omar", match: false },
    ],
    media: [
      { headline: "Local news: Mohammed Al-Rashid opens Dubai bakery chain", source: "Gulf News", year: "2024", relevant: false },
      { headline: "Profile: Al-Rashid family invests in UAE real estate", source: "The National", year: "2023", relevant: false },
    ],
    pep: { isPep: false, note: "No PEP match." },
    activity: "Expected: salary credits + modest remittances to Jordan. No adverse indicators.",
    verdict: "false-positive",
    rationale:
      "Name-only hit. DOB differs by 9 years, nationality differs (UAE vs Syria), customer holds a UAE passport and has no listed aliases. Adverse media shows a legitimate local businessperson. Document the mismatch analysis and release — but keep the record, because a name-only hit on an SDN entry still warrants a periodic rescreen note.",
  },
  {
    id: "sc-03",
    entity: "Payment to V. Petrov",
    type: "payment",
    jurisdiction: "CY",
    channel: "Wire screening",
    amount: "€182,000",
    customer: [
      { label: "Beneficiary", customer: "V. Petrov", listed: "Viktor Petrov", match: true },
      { label: "Bank", customer: "Bank of Cyprus", listed: "n/a", match: false },
      { label: "Purpose", customer: "Consulting", listed: "n/a", match: false },
    ],
    listed: { name: "VIKTOR PETROV", program: "EU sanctions — Russia-related", list: "EU" },
    fields: [
      { label: "Name", customer: "V. Petrov", listed: "Viktor Petrov", match: true },
      { label: "Initial", customer: "V.", listed: "Viktor", match: true },
      { label: "Country", customer: "Cyprus", listed: "Russia", match: false },
      { label: "DOB", customer: "Unknown", listed: "1971-04-30", match: false },
      { label: "Passport", customer: "CY-7712", listed: "RU-3390", match: false },
    ],
    media: [
      { headline: "Investigative report: Viktor Petrov linked to sanctioned logistics firm", source: "OCCRP", year: "2024", relevant: true },
      { headline: "Company registry: CY entity 'V. Petrov Consulting' registered 2023", source: "Cyprus DRCOR", year: "2024", relevant: true },
    ],
    pep: { isPep: false, note: "Not PEP — but entity is opaque." },
    activity: "First outbound payment from a 3-month-old corporate account; customer is a Cyprus shell with no trading history.",
    verdict: "needs-verification",
    rationale:
      "Partial match — name and initial align but DOB and passport differ and country differs. However, adverse media ties a Viktor Petrov to sanctioned logistics, the beneficiary entity is newly formed, and the payment is the account's first large outbound. Don't release on partial data alone: request certified ID + source-of-funds documentation, escalate to MLRO, and prepare to reject if verification fails.",
  },
  {
    id: "sc-04",
    entity: "Amara Okafor",
    type: "ubo",
    jurisdiction: "NG",
    channel: "KYB — UBO screening",
    customer: [
      { label: "UBO name", customer: "Amara Okafor", listed: "Amara Okafor", match: true },
      { label: "Ownership", customer: "34% via HoldCo", listed: "n/a", match: false },
      { label: "Role", customer: "Beneficial owner", listed: "n/a", match: false },
    ],
    listed: { name: "AMARA OKAFOR", program: "PEP list — State governor (former)", list: "Domestic PEP" },
    fields: [
      { label: "Name", customer: "Amara Okafor", listed: "Amara Okafor", match: true },
      { label: "DOB", customer: "1975-09-14", listed: "1975-09-14", match: true },
      { label: "Position", customer: "Private investor", listed: "Former State Governor", match: false },
      { label: "Jurisdiction", customer: "Nigeria", listed: "Nigeria", match: true },
    ],
    media: [
      { headline: "News: Former governor Okafor launches investment holding company", source: "Punch", year: "2024", relevant: true },
      { headline: "Profile: Okafor family foundation donates to Lagos schools", source: "Vanguard", year: "2023", relevant: false },
    ],
    pep: { isPep: true, note: "Domestic PEP — former senior political office. Requires EDD." },
    activity: "Holding company owns logistics + hospitality assets. Expected: mixed commercial + investment flows.",
    verdict: "needs-verification",
    rationale:
      "Not a sanctions hit — this is a PEP classification. Name, DOB and jurisdiction match a former governor. PEP status isn't prohibition; it triggers EDD: source of wealth (political career → private investment), senior approval, and enhanced ongoing monitoring. Onboard only if SoW is documented and the relationship is approved at the right level.",
  },
  {
    id: "sc-05",
    entity: "Wire to S. Kim",
    type: "payment",
    jurisdiction: "KR",
    channel: "Wire screening",
    amount: "$9,400",
    customer: [
      { label: "Beneficiary", customer: "S. Kim", listed: "Kim Song-il", match: true },
      { label: "Bank", customer: "Kookmin Bank", listed: "n/a", match: false },
      { label: "Purpose", customer: "Freelance design", listed: "n/a", match: false },
    ],
    listed: { name: "KIM SONG-IL", program: "UN sanctions — DPRK", list: "UN" },
    fields: [
      { label: "Name", customer: "S. Kim", listed: "Kim Song-il", match: true },
      { label: "Initial", customer: "S.", listed: "Song-il", match: true },
      { label: "Country", customer: "South Korea", listed: "North Korea", match: false },
      { label: "DOB", customer: "1990-01-01 (placeholder)", listed: "1952-02-07", match: false },
      { label: "Passport", customer: "ROK-8842", listed: "n/a", match: false },
    ],
    media: [
      { headline: "Design freelancer directory lists S. Kim, Seoul", source: "Behance", year: "2024", relevant: false },
      { headline: "UN Panel report mentions 'Kim S.' trading-front network", source: "UN Panel of Experts", year: "2023", relevant: true },
    ],
    pep: { isPep: false, note: "No PEP match." },
    activity: "US customer sending small recurring 'design' payments to a Korean beneficiary — amount just under review thresholds.",
    verdict: "needs-verification",
    rationale:
      "Weak name match on a UN DPRK listing — but South Korean passport, Seoul freelancer profile and a placeholder DOB argue against identity. Yet the UN report mentioning 'Kim S.' trading fronts and the sub-threshold recurring pattern mean you can't just release. Request beneficiary ID + invoice evidence; if unverifiable, reject and escalate to MLRO for sanctions evaluation.",
  },
];

export const VERDICT_LABELS: Record<Verdict, string> = {
  "true-match": "True match — block & report",
  "false-positive": "False positive — release",
  "needs-verification": "Needs verification — EDD",
};
