/** Screening Lab — the four-part analyst workflow: sanctions list hits,
 *  adverse media triage, PEP classification, and hidden TM patterns in a
 *  dummy transaction dataset. One exercise per discipline, instant
 *  feedback, readiness score at the end. */

export interface ScreenMatch {
  customer: string;
  candidate: string;
  score: number;
  detail: string;
  verdict: "true" | "namesake" | "verify";
  why: string;
}

export const SCREEN_MATCHES: ScreenMatch[] = [
  {
    customer: "Mohammed Al-Rashid",
    candidate: "MOHAMMED AL RASHID",
    score: 96,
    detail: "DOB 14-Mar-1972 · Syria · listed on UN sanctions",
    verdict: "true",
    why: "Near-identical name + matching DOB + high-risk jurisdiction = treat as true match until disproven.",
  },
  {
    customer: "Anna Maria Kowalski",
    candidate: "ANNA MARIA KOWALSKA",
    score: 88,
    detail: "DOB differs by 2 years · Poland · EU consolidated list",
    verdict: "verify",
    why: "Close name but DOB mismatch — needs documentary verification, not auto-reject or auto-freeze.",
  },
  {
    customer: "John Smith",
    candidate: "JOHN SMITH",
    score: 71,
    detail: "Common name · UK · OFAC SDN list",
    verdict: "namesake",
    why: "71% on the most common English name with no corroborating data — almost certainly a namesake; document and clear.",
  },
  {
    customer: "Viktor Petrov",
    candidate: "VIKTOR PETROV",
    score: 94,
    detail: "DOB matches · Russia · EU asset-freeze list",
    verdict: "true",
    why: "Name + DOB both match a designated person — freeze and file; namesakes don't share DOBs.",
  },
  {
    customer: "Fatima Al-Sayed",
    candidate: "FATIMA AL-SAYED",
    score: 79,
    detail: "DOB unavailable · UAE · local terrorism list",
    verdict: "verify",
    why: "Spelling variant + missing DOB — request identity documents before deciding; insufficient data either way.",
  },
  {
    customer: "Carlos Mendoza",
    candidate: "CARLOS MENDOZA",
    score: 52,
    detail: "Different DOB · Mexico · no list match on nationality",
    verdict: "namesake",
    why: "Below threshold with conflicting DOB — weak candidate, clear with note.",
  },
];

export interface MediaItem {
  headline: string;
  source: string;
  relevance: "high" | "medium" | "noise";
  why: string;
}

export const MEDIA_ITEMS: MediaItem[] = [
  {
    headline: "Local bakery wins 'Best Samosa 2025' award",
    source: "Community newsletter",
    relevance: "noise",
    why: "Positive local news — no financial-crime signal. Noise, not risk.",
  },
  {
    headline: "Company director arrested in €40m VAT fraud probe",
    source: "National business daily",
    relevance: "high",
    why: "Financial crime conviction/investigation of a principal = high-risk adverse media; triggers EDD and possible exit.",
  },
  {
    headline: "Firm faces fine for late regulatory filings",
    source: "Trade press",
    relevance: "medium",
    why: "Regulatory compliance lapse — relevant to institutional risk but not direct financial-crime involvement.",
  },
  {
    headline: "CEO's brother convicted of bribery in unrelated sector",
    source: "Court report",
    relevance: "medium",
    why: "Associate risk — family members' financial crime raises PEP-adjacent and reputational questions, but not direct involvement.",
  },
  {
    headline: "Company under investigation for sanctions evasion via shell network",
    source: "International wire service",
    relevance: "high",
    why: "Direct sanctions-evasion investigation = critical adverse media; suspend relationship pending review.",
  },
  {
    headline: "Charity gala raises funds for disaster relief",
    source: "Press release",
    relevance: "noise",
    why: "Philanthropic activity — no AML relevance.",
  },
];

export interface PepProfile {
  name: string;
  role: string;
  country: string;
  detail: string;
  kind: "domestic" | "foreign" | "rca" | "none";
  action: string;
}

export const PEP_PROFILES: PepProfile[] = [
  {
    name: "Deputy Minister of Finance",
    role: "Government — own jurisdiction",
    country: "Domestic",
    detail: "Senior government official in the bank's home country",
    kind: "domestic",
    action: "Domestic PEP — apply domestic PEP policy; many regimes apply lighter touch than foreign PEPs but still require senior approval and monitoring.",
  },
  {
    name: "Former Ambassador, now CEO of trading firm",
    role: "Prominent public figure — foreign state",
    country: "Foreign",
    detail: "Held senior foreign government post within last 18 months",
    kind: "foreign",
    action: "Foreign PEP — full EDD: source of wealth, senior management approval, enhanced ongoing monitoring.",
  },
  {
    name: "Spouse of a sanctioned oligarch",
    role: "Family member of designated person",
    country: "Foreign",
    detail: "Married to an individual on the sanctions list",
    kind: "rca",
    action: "Relative/Close Associate — treat as PEP-equivalent; same EDD and approval requirements.",
  },
  {
    name: "Regional sales manager, mid-sized exporter",
    role: "Private sector employee",
    country: "—",
    detail: "No government role, no public prominence, no sanctioned associates",
    kind: "none",
    action: "Not a PEP — standard CDD applies. PEP status requires public function, not just wealth or title.",
  },
];

export interface TmRow {
  id: string;
  date: string;
  desc: string;
  amount: number;
  direction: "in" | "out";
  suspicious: boolean;
  why: string;
}

export const TM_ROWS: TmRow[] = [
  { id: "d1", date: "Mar 01", desc: "Salary credit — employer", amount: 4200, direction: "in", suspicious: false, why: "Regular payroll — explainable income." },
  { id: "d2", date: "Mar 02", desc: "Cash deposit — branch", amount: 9500, direction: "in", suspicious: true, why: "Just under the $10k CTR line." },
  { id: "d3", date: "Mar 02", desc: "Utility bill payment", amount: 180, direction: "out", suspicious: false, why: "Ordinary living expense." },
  { id: "d4", date: "Mar 03", desc: "Cash deposit — different branch", amount: 9800, direction: "in", suspicious: true, why: "Second near-limit deposit next day — structuring pattern forming." },
  { id: "d5", date: "Mar 03", desc: "Grocery purchase", amount: 64, direction: "out", suspicious: false, why: "Normal spending." },
  { id: "d6", date: "Mar 04", desc: "Outbound wire — overseas", amount: 28700, direction: "out", suspicious: true, why: "Round-amount wire to high-risk jurisdiction same day as deposits." },
  { id: "d7", date: "Mar 04", desc: "Coffee shop", amount: 12, direction: "out", suspicious: false, why: "Trivial spend." },
  { id: "d8", date: "Mar 05", desc: "Cash deposit — third branch", amount: 9250, direction: "in", suspicious: true, why: "Third sub-threshold deposit — classic smurfing across branches." },
  { id: "d9", date: "Mar 05", desc: "Outbound wire — same beneficiary", amount: 27400, direction: "out", suspicious: true, why: "Aggregated deposits leave within 24h — funnel account behaviour." },
  { id: "d10", date: "Mar 06", desc: "Cash deposit — mobile app", amount: 9950, direction: "in", suspicious: true, why: "Fourth sub-threshold deposit, now via app — channel-hopping to evade branch monitoring." },
  { id: "d11", date: "Mar 06", desc: "Rent payment", amount: 1450, direction: "out", suspicious: false, why: "Fixed obligation — explainable." },
  { id: "d12", date: "Mar 07", desc: "Outbound wire — crypto exchange", amount: 19800, direction: "out", suspicious: true, why: "Cash-out to crypto — layering endpoint." },
  { id: "d13", date: "Mar 07", desc: "Pharmacy", amount: 34, direction: "out", suspicious: false, why: "Normal spend." },
  { id: "d14", date: "Mar 08", desc: "Interest credit", amount: 6, direction: "in", suspicious: false, why: "Bank interest — routine." },
];
