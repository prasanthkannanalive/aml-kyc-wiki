// Customer Risk Rating Lab — the risk-based-approach drill: given a
// customer profile (geography, segment, product, PEP status, activity,
// adverse media), assign the correct inherent-risk band and the control
// response. Mirrors real CDD/EDD calibration — the skill examiners test
// when they review your risk-rating methodology.

export type RiskBand = "low" | "medium" | "high";
export type ControlTier = "sdd" | "cdd" | "edd";

export interface RiskProfile {
  id: string;
  name: string;
  segment: string;
  facts: string[];
  answer: RiskBand;
  control: ControlTier;
  driver: string;
  explanation: string;
}

export const RISK_PROFILES: RiskProfile[] = [
  {
    id: "rk-01",
    name: "Amara Diallo",
    segment: "Individual — salaried professional",
    facts: [
      "35, employed as a nurse in Lyon, France",
      "Salary deposits ~$3,200/month, rent + utilities out",
      "No PEP status, no adverse media, domestic ID verified",
      "Products: current account + debit card",
    ],
    answer: "low",
    control: "sdd",
    driver: "Clean domestic profile, transparent salary income",
    explanation:
      "Textbook low risk: verifiable income, domestic residence, standard products. Simplified due diligence is proportionate — the RBA exists so you spend EDD effort where risk actually sits.",
  },
  {
    id: "rk-02",
    name: "Councillor James Whitfield",
    segment: "Individual — domestic PEP",
    facts: [
      "Elected city councillor, term ends next year",
      "Salary + modest consulting income",
      "Domestic PEP — not foreign, not an RCA",
      "Requests a mortgage + business account for a side consultancy",
    ],
    answer: "medium",
    control: "edd",
    driver: "Domestic PEP status elevates above standard CDD",
    explanation:
      "Domestic PEPs are lower risk than foreign PEPs but still require EDD under FATF R.12 — domestic PEP status alone justifies enhanced measures, typically source-of-wealth documentation. 'Only foreign PEPs need EDD' is a common exam trap.",
  },
  {
    id: "rk-03",
    name: "HRH Princess-circle advisor (RCA)",
    segment: "Individual — foreign PEP relative",
    facts: [
      "Close associate of a sanctioned-adjacent royal family office",
      "Requests a discretionary investment account, $2M minimum",
      "Source of wealth: 'family investments' — undocumented",
      "Frequent requests to transact in third-party names",
    ],
    answer: "high",
    control: "edd",
    driver: "Foreign PEP RCA + opaque SOW + third-party transacting",
    explanation:
      "RCAs of foreign PEPs inherit high risk — FATF R.12 covers relatives and close associates. Undocumented source of wealth plus a pattern of third-party transacting stacks multiple aggravating factors. This profile should also carry ongoing-monitoring triggers.",
  },
  {
    id: "rk-04",
    name: "Golden Wok Restaurant LLC",
    segment: "Corporate — cash-intensive business",
    facts: [
      "Single-location restaurant, 12 staff",
      "~$60k/month cash deposits, consistent with stated covers",
      "Two principals, both verified locally",
      "No adverse media; trades only with local suppliers",
    ],
    answer: "medium",
    control: "cdd",
    driver: "Cash intensity elevates, but profile is otherwise transparent",
    explanation:
      "Cash-intensive businesses sit at medium by default — the channel risk is inherent even when the operator is clean. Standard CDD plus transaction monitoring calibrated to the stated revenue is proportionate; EDD isn't required absent aggravators.",
  },
  {
    id: "rk-05",
    name: "Sahara Star Trading FZE",
    segment: "Corporate — high-risk jurisdiction importer",
    facts: [
      "Free-zone entity in a FATF grey-list jurisdiction",
      "Imports 'general merchandise' invoiced 40% above market benchmarks",
      "Ultimate ownership claimed via three offshore layers",
      "Requested: LC issuance + USD correspondent access",
    ],
    answer: "high",
    control: "edd",
    driver: "Grey-list jurisdiction + TBML pricing red flags + opaque ownership",
    explanation:
      "Jurisdiction risk + over-invoicing pattern + unresolved UBO chain = three independent high-risk drivers. The over-market invoicing is a classic TBML red flag (mis-invoicing typology). Correspondent access makes the exposure worse — this needs EDD and probably SAR consideration on the pricing data.",
  },
  {
    id: "rk-06",
    name: "NordVault Digital Assets OÜ",
    segment: "Corporate — unlicensed VASP",
    facts: [
      "Estonian entity offering crypto exchange services",
      "No MiCA/VASP license located in public registers",
      "Requests fiat settlement account for customer deposits",
      "Counterparties include mixers and unhosted wallets",
    ],
    answer: "high",
    control: "edd",
    driver: "Unregistered VASP + obfuscation-technology exposure",
    explanation:
      "An unlicensed virtual-asset service provider is inherently high risk — you cannot verify its controls, and mixer/unhosted-wallet exposure compounds it. FATF R.15 requires treating VASPs as high-risk; most institutions decline unlicensed ones outright rather than bank them with EDD.",
  },
  {
    id: "rk-07",
    name: "Helping Hands Relief Foundation",
    segment: "Non-profit — NPO in conflict zone",
    facts: [
      "Registered charity claiming humanitarian operations",
      "Field offices in an FATF black-list jurisdiction",
      "Cash-heavy operations; donors include corporate entities",
      "Board includes a politically exposed individual (domestic)",
    ],
    answer: "high",
    control: "edd",
    driver: "NPO + high-risk jurisdiction + PEP governance + cash intensity",
    explanation:
      "NPOs in high-risk jurisdictions get FATF R.8 scrutiny — terrorism-financing abuse is the core concern. Layer on a PEP board member and cash-heavy field ops and this is firmly high risk. EDD must include purpose-of-account verification and beneficiary screening, not just entity documents.",
  },
  {
    id: "rk-08",
    name: "Harold Pemberton (age 84)",
    segment: "Individual — vulnerable customer",
    facts: [
      "Pensioner, account opened 20 years ago",
      "New 'caregiver' assists with banking; recently added as third-party payer",
      "Large cash withdrawals followed by wire transfers abroad",
      "Customer appeared confused about recent transactions at branch",
    ],
    answer: "high",
    control: "edd",
    driver: "Vulnerable customer + third-party control + exploitation indicators",
    explanation:
      "Elder financial exploitation is its own typology — the risk isn't the customer's profile, it's the changed control environment. New third-party payment authority + outbound wires + confusion at the branch = exploitation pattern. Restrict the authority, file SAR, and treat as high risk regardless of the clean 20-year history.",
  },
  {
    id: "rk-09",
    name: "Baltic Correspondent Bank OÜ",
    segment: "Institution — correspondent banking",
    facts: [
      "Estonian bank requesting USD correspondent relationship",
      "Its customer base includes ~30 unlicensed money transmitters",
      "No public beneficial-ownership filings available",
      "Refused to provide sub-customer transaction data",
    ],
    answer: "high",
    control: "edd",
    driver: "Nested correspondent + opaque ownership + refusal of data",
    explanation:
      "Correspondent banking concentrates risk — you're exposed to their entire customer base. Nesting through unlicensed transmitters is the classic sanctions-evasion pattern (see TM-8002 in the console). Refusal to provide sub-customer data is a decline-or-EDD trigger; most banks would exit rather than onboard.",
  },
  {
    id: "rk-10",
    name: "Lena Fischer",
    segment: "Individual — freelancer",
    facts: [
      "29, freelance graphic designer, Berlin",
      "Income variable — some months low, some high",
      "Receives payments from 4-6 foreign clients monthly",
      "Consistent profile since onboarding 2 years ago",
    ],
    answer: "medium",
    control: "cdd",
    driver: "Variable cross-border income — channel risk without aggravators",
    explanation:
      "Cross-border receipt from multiple clients is inherent to the freelance model — medium risk reflects the channel, not suspicion. No PEP, no adverse media, stable profile: standard CDD with monitoring suffices. Don't over-rate routine cross-border — false-positive risk ratings burn EDD capacity.",
  },
  {
    id: "rk-11",
    name: "Dr. Yusuf Adeyemi",
    segment: "Individual — foreign PEP (former official)",
    facts: [
      "Former deputy minister, left office 18 months ago",
      "Still listed as 'close associate' of current minister",
      "Source of wealth: pre-office business interests — partially documented",
      "Requests private banking + investment advisory",
    ],
    answer: "high",
    control: "edd",
    driver: "Former foreign PEP + RCA status + partial SOW documentation",
    explanation:
      "FATF risk-based approach: former PEPs carry elevated risk for a period (typically 12-24 months post-office, longer for RCAs) precisely because of ongoing influence. 'Left office' doesn't reset the rating — the RCA status and partial SOW keep this at high risk with full EDD.",
  },
  {
    id: "rk-12",
    name: "Tomas Reyes",
    segment: "Individual — adverse media hit",
    facts: [
      "Local business owner, 15-year customer",
      "Adverse media: named in 2023 fraud investigation (charges dropped)",
      "Business shows unexplained cash deposits above stated revenue",
      "Recently added two corporate signatories to his account",
    ],
    answer: "high",
    control: "edd",
    driver: "Adverse media + unexplained cash + control changes",
    explanation:
      "Dropped charges don't erase the signal — adverse media stays on the risk file. Stacked with unexplained cash deposits and new signatories, this needs EDD and transaction review. 'Clean record after acquittal' is a disposition, not a risk rating.",
  },
];

export const RISK_BANDS: { id: RiskBand; label: string; desc: string }[] = [
  { id: "low", label: "Low", desc: "SDD — simplified due diligence proportionate" },
  { id: "medium", label: "Medium", desc: "CDD — standard verification + monitoring" },
  { id: "high", label: "High", desc: "EDD — enhanced measures + senior sign-off" },
];

export const CONTROL_LABELS: Record<ControlTier, string> = {
  sdd: "SDD — simplified",
  cdd: "CDD — standard",
  edd: "EDD — enhanced",
};
