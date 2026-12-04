// Curated openings feed for AML/KYC ops roles — every entry links to the
// real posting so candidates verify on the source. Dates are the posting
// or verification date; lastDate is the application window where known.

export interface JobPost {
  id: string;
  title: string;
  company: string;
  location: string;
  region:
    | "Chennai"
    | "Hyderabad"
    | "Bengaluru"
    | "Mumbai"
    | "Delhi NCR"
    | "Pune"
    | "Remote";
  workMode: "Onsite" | "Hybrid" | "Remote";
  kind: "portal" | "walkin" | "drive" | "direct" | "referral";
  expMin: number;
  expMax: number;
  postedAt: string; // ISO date the req went live / was verified
  lastDate?: string; // application deadline ISO — omit if rolling
  salary?: string;
  responsibilities: string[];
  /** skills the JD screens for — maps to site tools */
  watchFor: string[];
  source: { label: string; url: string };
  /** site path that preps for this specific req */
  prep: { label: string; href: string };
}

export const JOB_FEED: JobPost[] = [
  {
    id: "barclays-fcs-chennai",
    title: "FCS Senior Analyst — Financial Crime Screening",
    company: "Barclays",
    location: "Chennai",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 2,
    expMax: 5,
    postedAt: "2026-12-04",
    responsibilities: [
      "Investigate and resolve alerts from sanctions, payment and customer screening; escalate genuine concerns",
      "Analyse customer information and supporting documents for discrepancies and risk indicators",
      "Manage end-to-end KYC reviews — CDD, risk assessment, profile validation, periodic reviews",
      "Maintain accurate case records to AML/KYC policies and quality standards",
    ],
    watchFor: ["sanctions screening", "adverse media", "KYC review", "alert investigation"],
    source: {
      label: "Barclays careers — req 104166493952",
      url: "https://search.jobs.barclays/job/chennai/fcs-senior-analyst/13015/104166493952",
    },
    prep: { label: "Screening queries in the SQL IDE", href: "/sql/ide" },
  },
  {
    id: "corpay-tm-chennai",
    title: "Compliance Analyst — TM (FIU Intake)",
    company: "Corpay",
    location: "Chennai — Cross Border",
    region: "Chennai",
    workMode: "Hybrid",
    kind: "portal",
    expMin: 3,
    expMax: 6,
    postedAt: "2026-09-16",
    responsibilities: [
      "Manage the FIU's centralised intake — shared mailboxes and referral queues for fraud and financial-crime escalations",
      "Review, categorise, prioritise and assign incoming matters by risk, urgency and jurisdiction",
      "Monitor case aging and SLAs; escalate overdue or high-risk matters",
      "Coordinate between FIU, Fraud, Legal, Compliance and Operations; maintain audit-ready intake records",
    ],
    watchFor: ["case management", "SLA queues", "FIU intake", "financial crime investigations"],
    source: {
      label: "Corpay Workday — R09293",
      url: "https://corpay.wd103.myworkdayjobs.com/en-US/Ext_001/job/Compliance-Analyst-TM_R09293",
    },
    prep: { label: "Case-queue drill — job simulation", href: "/job-simulation" },
  },
  {
    id: "corpay-jr-reg-chennai",
    title: "Jr Regulatory Compliance Analyst — LEI",
    company: "Corpay",
    location: "Chennai — Cross Border",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 0,
    expMax: 2,
    postedAt: "2026-10-13",
    salary: "Entry-level · NA shift 5:30pm–2:30am IST",
    responsibilities: [
      "Monitor the LEI case queue and action registration, renewal, transfer and update cases",
      "Verify customer records and supporting documents for legal name, address and entity status",
      "Escalate unclear or deficient cases to the Compliance Director / NA team",
    ],
    watchFor: ["case queue discipline", "documentation review", "regulatory filings"],
    source: {
      label: "Corpay Workday — R09900",
      url: "https://corpay.wd103.myworkdayjobs.com/en-US/Ext_001/job/Jr-Regulatory-Compliance-Analyst_R09900",
    },
    prep: { label: "Entry-level role map", href: "/careers" },
  },
  {
    id: "sc-fcc-chennai",
    title: "Financial Crime Compliance Specialist",
    company: "Standard Chartered",
    location: "Chennai",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 0,
    expMax: 2,
    postedAt: "2026-12-01",
    responsibilities: [
      "Support FCC operations — KYC refresh, screening reviews and case documentation",
      "Assist investigations across sanctions, PEP and adverse-media alerts",
      "Maintain audit-ready case files under SLA pressure",
    ],
    watchFor: ["KYC refresh", "screening alerts", "case documentation"],
    source: {
      label: "Standard Chartered careers",
      url: "https://www.sc.com/en/careers/",
    },
    prep: { label: "KYC course path", href: "/courses/kyc-cdd-tm-analyst" },
  },
  {
    id: "guidehouse-tm-chennai",
    title: "AML Transaction Monitoring Analyst (L2)",
    company: "Guidehouse",
    location: "Chennai",
    region: "Chennai",
    workMode: "Onsite",
    kind: "referral",
    expMin: 2,
    expMax: 6,
    postedAt: "2026-11-28",
    responsibilities: [
      "Level-2 investigations on global financial-crime cases — complex typologies across crypto and fiat clients",
      "Prepare, review and support SAR narratives",
      "Apply global AML regulations, sanctions frameworks and typology knowledge",
    ],
    watchFor: ["L2 investigation", "SAR drafting", "typologies", "crypto clients"],
    source: {
      label: "Guidehouse careers / hiring-manager posts",
      url: "https://guidehouse.wd1.myworkdayjobs.com/External",
    },
    prep: { label: "SAR writer + Reactor bench", href: "/sar-writer" },
  },
  {
    id: "accenture-kcc-chennai",
    title: "Int Controls & Compliance Associate — KYC/AML",
    company: "Accenture",
    location: "Chennai",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 1,
    expMax: 3,
    postedAt: "2026-12-02",
    responsibilities: [
      "End-to-end KYC reviews for Commercial Banking — onboarding, remediation, periodic refresh",
      "CIP/CDD/EDD reviews; validate legal-entity documents, tax IDs, incorporation records",
      "Analyse ownership structures, beneficial owners and customer risk profiles",
    ],
    watchFor: ["commercial KYC", "CDD/EDD", "beneficial ownership", "UBO"],
    source: {
      label: "Accenture careers — AIOC-S01668496",
      url: "https://www.accenture.com/in-en/careers/jobdetails?id=AIOC-S01668496_en",
    },
    prep: { label: "KYC/AML certification course", href: "/courses/kyc-cdd-tm-analyst" },
  },
  {
    id: "ntt-data-banking-chennai",
    title: "Banking Operations Senior Associate — TM",
    company: "NTT DATA",
    location: "Chennai",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 3,
    expMax: 5,
    postedAt: "2026-11-20",
    responsibilities: [
      "Investigate escalated TM alerts; draft STR/SAR narratives",
      "Work Actimize / NICE / SAS / Oracle FCCM queues",
      "Apply typology frameworks to alert disposition decisions",
    ],
    watchFor: ["Actimize", "alert escalation", "STR/SAR drafting"],
    source: {
      label: "NTT DATA careers India",
      url: "https://www.nttdata.com/global/en/careers",
    },
    prep: { label: "TM feed drill — ChainTmLab", href: "/sql" },
  },
  {
    id: "capgemini-tm-chennai",
    title: "Senior Associate — Transaction Monitoring",
    company: "Capgemini",
    location: "Chennai",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 2,
    expMax: 4,
    postedAt: "2026-11-15",
    responsibilities: [
      "L1 alert disposition through L2 escalation",
      "SAR/STR decisioning and narrative support",
      "CAMS certification a plus",
    ],
    watchFor: ["alert disposition", "SAR/STR", "CAMS"],
    source: {
      label: "Capgemini careers India",
      url: "https://www.capgemini.com/in-en/careers/",
    },
    prep: { label: "Certification mocks — CAMS format", href: "/cert-mocks" },
  },
  {
    id: "tcs-aml-chennai",
    title: "AML Analyst / Financial Crime Compliance",
    company: "TCS",
    location: "Chennai — DLF",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 1,
    expMax: 4,
    postedAt: "2026-11-10",
    responsibilities: [
      "CDD/EDD execution, sanctions screening and TM alert support",
      "Case documentation and regulatory-reporting inputs",
      "ACAMS preferred on senior reqs",
    ],
    watchFor: ["CDD/EDD", "sanctions screening", "ACAMS"],
    source: {
      label: "TCS careers",
      url: "https://www.tcs.com/careers",
    },
    prep: { label: "Tech-skills track for TCS reqs", href: "/tech" },
  },
  {
    id: "wipro-aml-trainer",
    title: "Deputy Manager — AML/TM/SAR Trainer",
    company: "Wipro",
    location: "Chennai + Hyderabad",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 6,
    expMax: 10,
    postedAt: "2026-10-28",
    responsibilities: [
      "Train analysts on TM workflows, SAR quality and KYC standards",
      "QA alert dispositions and investigation quality",
      "Mentor L1/L2 staff across banking and fintech clients",
    ],
    watchFor: ["training delivery", "QA", "SAR quality", "6+ yrs"],
    source: {
      label: "Wipro careers",
      url: "https://www.wipro.com/careers/",
    },
    prep: { label: "Interview prep for leadership roles", href: "/interview-prep" },
  },
  {
    id: "sundaram-aml-chennai",
    title: "Assistant/Associate Manager — AML",
    company: "Sundaram Finance",
    location: "Chennai (HQ)",
    region: "Chennai",
    workMode: "Onsite",
    kind: "direct",
    expMin: 2,
    expMax: 5,
    postedAt: "2026-11-05",
    responsibilities: [
      "L2 alert oversight and STR reviews",
      "RBI/FIU-IND reporting workflows",
      "Fintech-scale compliance at a Chennai-HQ NBFC",
    ],
    watchFor: ["L2 oversight", "STR review", "RBI/FIU-IND"],
    source: {
      label: "Sundaram Finance careers",
      url: "https://www.sundaramfinance.com/careers",
    },
    prep: { label: "Filing guides — RBI/FIU", href: "/filing" },
  },
  {
    id: "db-tm-bengaluru",
    title: "TM Data Analyst (AVP) / ICM AAR CoE Analyst",
    company: "Deutsche Bank",
    location: "Bengaluru",
    region: "Bengaluru",
    workMode: "Hybrid",
    kind: "portal",
    expMin: 2,
    expMax: 5,
    postedAt: "2026-10-30",
    responsibilities: [
      "Escalated-case analysis and adverse-media research",
      "Account-activity reviews across ICM/TM data",
      "CoE-grade reporting for financial-crime analytics",
    ],
    watchFor: ["escalated cases", "adverse media", "account activity review"],
    source: {
      label: "Deutsche Bank careers",
      url: "https://careers.db.com/",
    },
    prep: { label: "SQL for escalated-case analysis", href: "/sql" },
  },
  {
    id: "jpm-gfcc-hyd",
    title: "GFCC Alert Triage Specialist IV — AML-TM",
    company: "JPMorgan Chase",
    location: "Hyderabad",
    region: "Hyderabad",
    workMode: "Onsite",
    kind: "portal",
    expMin: 2,
    expMax: 6,
    postedAt: "2026-10-22",
    responsibilities: [
      "Alert triage at scale across global FCC queues",
      "Investigation support and SAR inputs",
      "Controls and quality adherence under strict SLAs",
    ],
    watchFor: ["alert triage", "SLA discipline", "global FCC"],
    source: {
      label: "JPMorgan careers",
      url: "https://www.jpmorganchase.com/careers",
    },
    prep: { label: "Alert-triage sandbox", href: "/sandbox" },
  },
  {
    id: "gs-fcc-hyd",
    title: "FCC Analyst — Transaction Monitoring (SAMR)",
    company: "Goldman Sachs",
    location: "Hyderabad",
    region: "Hyderabad",
    workMode: "Onsite",
    kind: "portal",
    expMin: 2,
    expMax: 3,
    postedAt: "2026-10-18",
    responsibilities: [
      "TM alert analysis and investigation within SAMR group",
      "Regulatory reporting support",
      "Analytics-driven alert quality feedback",
    ],
    watchFor: ["TM analysis", "SAMR", "analytics"],
    source: {
      label: "Goldman Sachs careers",
      url: "https://www.goldmansachs.com/careers/",
    },
    prep: { label: "SQL IDE — analytics angle", href: "/sql/ide" },
  },
  {
    id: "cba-fcc-bengaluru",
    title: "Financial Crime Ops Senior Associate — RACO",
    company: "Commonwealth Bank",
    location: "Bengaluru",
    region: "Bengaluru",
    workMode: "Hybrid",
    kind: "portal",
    expMin: 2,
    expMax: 5,
    postedAt: "2026-10-12",
    responsibilities: [
      "FCC operations on the RACO team",
      "Alert and case processing with audit-grade documentation",
      "Regulatory change implementation support",
    ],
    watchFor: ["FCC ops", "case processing", "audit documentation"],
    source: {
      label: "CBA careers",
      url: "https://www.commbank.com.au/about-us/careers.html",
    },
    prep: { label: "Interview prep", href: "/interview-prep" },
  },
  {
    id: "barclays-alert-gurgaon",
    title: "Financial Crime — Alert Management Analyst",
    company: "Barclays",
    location: "Gurugram (Delhi NCR)",
    region: "Delhi NCR",
    workMode: "Onsite",
    kind: "portal",
    expMin: 1,
    expMax: 3,
    postedAt: "2026-10-08",
    responsibilities: [
      "TM alert management and disposition",
      "Sanctions and watchlist review support",
      "Case-file quality under audit",
    ],
    watchFor: ["alert management", "watchlist review"],
    source: {
      label: "Barclays careers",
      url: "https://search.jobs.barclays/",
    },
    prep: { label: "SQL IDE — alert queries", href: "/sql/ide" },
  },
  {
    id: "modulr-fc-mumbai",
    title: "Financial Crime Analyst — Transaction Monitoring",
    company: "Modulr",
    location: "Mumbai",
    region: "Mumbai",
    workMode: "Hybrid",
    kind: "portal",
    expMin: 1,
    expMax: 3,
    postedAt: "2026-09-30",
    responsibilities: [
      "TM alert investigation at a UK fintech payments platform",
      "Fintech transaction patterns — faster, more digital than bank queues",
      "SAR/narrative support and regulator-facing documentation",
    ],
    watchFor: ["fintech TM", "digital payments", "SAR narratives"],
    source: {
      label: "Modulr careers",
      url: "https://www.modulrfinance.com/careers",
    },
    prep: { label: "Reactor bench — fintech-style cases", href: "/sql" },
  },
  {
    id: "bitfinex-tm-remote",
    title: "Transaction Monitoring Analyst",
    company: "Bitfinex",
    location: "Remote — APAC/LATAM timezone",
    region: "Remote",
    workMode: "Remote",
    kind: "portal",
    expMin: 1,
    expMax: 4,
    postedAt: "2026-09-25",
    responsibilities: [
      "On-chain and fiat TM alert review for a crypto exchange",
      "Blockchain-analytics tooling — where chain skills are the edge",
      "Case documentation and escalation to compliance leadership",
    ],
    watchFor: ["on-chain TM", "blockchain analytics", "crypto exchange"],
    source: {
      label: "Bitfinex careers",
      url: "https://www.bitfinex.com/category/73",
    },
    prep: { label: "On-chain SQL + Reactor bench", href: "/sql" },
  },
  {
    id: "bitpay-fc-remote",
    title: "Financial Crime Compliance Analyst",
    company: "BitPay",
    location: "Remote — US",
    region: "Remote",
    workMode: "Remote",
    kind: "portal",
    expMin: 1,
    expMax: 4,
    postedAt: "2026-09-20",
    responsibilities: [
      "Compliance operations for a crypto payments platform",
      "KYC/AML reviews, TM support and SAR workflows",
      "Vendor and partner due-diligence support",
    ],
    watchFor: ["crypto compliance", "KYC reviews", "SAR workflows"],
    source: {
      label: "BitPay careers",
      url: "https://bitpay.com/careers",
    },
    prep: { label: "SQL IDE — crypto tables", href: "/sql/ide" },
  },
  {
    id: "aml-rightsource-remote",
    title: "Financial Crimes Investigator — entry level",
    company: "AML RightSource",
    location: "Remote — US",
    region: "Remote",
    workMode: "Remote",
    kind: "portal",
    expMin: 0,
    expMax: 1,
    postedAt: "2026-09-15",
    responsibilities: [
      "Entry-level investigation training — bank TM queues managed for US clients",
      "Alert review, case notes and escalation workflows",
      "Paid training path into the investigator ladder",
    ],
    watchFor: ["entry-level", "paid training", "bank TM queues"],
    source: {
      label: "AML RightSource careers",
      url: "https://amlrightsource.com/careers/",
    },
    prep: { label: "Free course first", href: "/courses/kyc-cdd-tm-analyst" },
  },
  {
    id: "aml-incubator-remote",
    title: "AML Analyst — Level I / Junior",
    company: "AML Incubator",
    location: "Remote",
    region: "Remote",
    workMode: "Remote",
    kind: "portal",
    expMin: 0,
    expMax: 2,
    postedAt: "2026-09-10",
    responsibilities: [
      "Junior AML analysis — SAR support, alert review, case documentation",
      "Exposure to multiple client programs across sectors",
      "Mentored path into senior investigator roles",
    ],
    watchFor: ["junior analyst", "SAR support", "multi-client"],
    source: {
      label: "AML Incubator careers",
      url: "https://amlnow.com/",
    },
    prep: { label: "Certification course", href: "/courses/kyc-cdd-tm-analyst" },
  },
  {
    id: "zepz-fc-remote",
    title: "LOD1 Financial Crime Escalations Analyst",
    company: "Zepz",
    location: "Remote",
    region: "Remote",
    workMode: "Remote",
    kind: "portal",
    expMin: 1,
    expMax: 3,
    postedAt: "2026-09-05",
    responsibilities: [
      "First-line financial-crime escalations at a fintech (WorldRemit/Sendwave)",
      "Alert review and case escalation workflows",
      "Regulatory documentation across corridors",
    ],
    watchFor: ["LOD1 escalations", "fintech", "corridor compliance"],
    source: {
      label: "Zepz careers",
      url: "https://www.zepz.io/careers/",
    },
    prep: { label: "Job simulation — escalation queue", href: "/job-simulation" },
  },
  {
    id: "tazapay-onboarding-chennai",
    title: "Onboarding Analyst — KYC/KYB",
    company: "Tazapay",
    location: "Chennai — Tondiarpet",
    region: "Chennai",
    workMode: "Onsite",
    kind: "portal",
    expMin: 0,
    expMax: 2,
    postedAt: "2026-11-25",
    responsibilities: [
      "Review KYC/KYB documents; verify ownership, UBOs, directors, signatories",
      "Sanctions, PEP and adverse-media screening; preliminary risk ratings",
      "Escalate high-risk cases; coordinate with Sales and Compliance under SLA",
    ],
    watchFor: ["KYC/KYB", "UBO verification", "sanctions/PEP screening"],
    source: {
      label: "Tazapay careers (via Built In)",
      url: "https://builtin.com/job/onboarding-analyst/12242039",
    },
    prep: { label: "KYC course + sandbox", href: "/courses/kyc-cdd-tm-analyst" },
  },
  {
    id: "infosys-kyc-walkin-chennai",
    title: "Process Executive — KYC Analyst (walk-in)",
    company: "Infosys",
    location: "Chennai",
    region: "Chennai",
    workMode: "Onsite",
    kind: "walkin",
    expMin: 1,
    expMax: 2,
    postedAt: "2026-08-18",
    responsibilities: [
      "KYC checks for individuals and corporate entities; CDD/EDD support",
      "Risk categorisation and red-flag escalation",
      "SAR preparation support and regulatory-compliance upkeep",
    ],
    watchFor: ["walk-in drive", "freshers/1-2 yrs", "CDD/EDD"],
    source: {
      label: "Infosys walk-in listing",
      url: "https://freshersindia.in/infosys-walk-in-drive-for-freshers-exp-as-process-executive-infosys-recruitment/",
    },
    prep: { label: "Free course + cert mocks", href: "/cert-mocks" },
  },
  {
    id: "hcl-aml-walkin-chennai",
    title: "Analyst — AML/KYC (walk-in drive)",
    company: "HCLTech",
    location: "Chennai",
    region: "Chennai",
    workMode: "Onsite",
    kind: "walkin",
    expMin: 3,
    expMax: 8,
    postedAt: "2026-08-04",
    responsibilities: [
      "CDD, EDD, KYC remediation and periodic reviews",
      "Sanctions and adverse-media screening under client SLAs",
      "Case narratives with 100% SOP/QC adherence",
    ],
    watchFor: ["walk-in drive", "CDD/EDD remediation", "SoF/SoW checks"],
    source: {
      label: "HCLTech walk-in listing",
      url: "https://freshersindia.in/hcltech-walk-in-drive-for-graduates-as-analyst-positions-hcltech-recruitment/",
    },
    prep: { label: "Interview prep", href: "/interview-prep" },
  },
];

export const JOB_REGIONS = [
  "Chennai",
  "Hyderabad",
  "Bengaluru",
  "Mumbai",
  "Delhi NCR",
  "Remote",
] as const;

/* ---------------- compliance disciplines ---------------- */

export type Discipline =
  | "transaction-monitoring"
  | "kyc-onboarding"
  | "sanctions-screening"
  | "financial-crime-ops"
  | "fraud-operations"
  | "regulatory-compliance"
  | "crypto-compliance";

export const DISCIPLINES: Record<
  Discipline,
  { label: string; blurb: string; tool: { label: string; href: string } }
> = {
  "transaction-monitoring": {
    label: "Transaction Monitoring",
    blurb:
      "Alert queues, typology investigation, SAR/STR decisions — the core AML ops role.",
    tool: { label: "SQL IDE + TM labs", href: "/sql" },
  },
  "kyc-onboarding": {
    label: "KYC / Onboarding",
    blurb:
      "CDD/EDD execution, onboarding and remediation, UBO verification, periodic reviews.",
    tool: { label: "KYC certification course", href: "/courses/kyc-cdd-tm-analyst" },
  },
  "sanctions-screening": {
    label: "Sanctions & Screening",
    blurb:
      "Watchlist, PEP and adverse-media alert resolution; customer and payment screening.",
    tool: { label: "Screening queries — SQL IDE", href: "/sql/ide" },
  },
  "financial-crime-ops": {
    label: "Financial Crime Operations",
    blurb:
      "FIU intake, case management, SLA queues, investigations coordination — the ops layer above the alert queue.",
    tool: { label: "Job simulation — case queues", href: "/job-simulation" },
  },
  "fraud-operations": {
    label: "Fraud Operations",
    blurb:
      "Fraud alert review, disputes and escalation — adjacent to AML, often the same team.",
    tool: { label: "Alert sandbox", href: "/sandbox" },
  },
  "regulatory-compliance": {
    label: "Regulatory Compliance",
    blurb:
      "Policy, regulatory reporting, exam support and non-FC compliance operations.",
    tool: { label: "Filing guides", href: "/filing" },
  },
  "crypto-compliance": {
    label: "Crypto / VASP Compliance",
    blurb:
      "Travel Rule, VASP obligations and on-chain investigations — the fastest-growing niche.",
    tool: { label: "On-chain SQL + Reactor bench", href: "/sql" },
  },
};

/** Which discipline each curated posting belongs to. */
export const JOB_DISCIPLINE: Record<string, Discipline> = {
  "barclays-fcs-chennai": "sanctions-screening",
  "corpay-tm-chennai": "financial-crime-ops",
  "corpay-jr-reg-chennai": "regulatory-compliance",
  "sc-fcc-chennai": "financial-crime-ops",
  "guidehouse-tm-chennai": "transaction-monitoring",
  "accenture-kcc-chennai": "kyc-onboarding",
  "ntt-data-banking-chennai": "transaction-monitoring",
  "capgemini-tm-chennai": "transaction-monitoring",
  "tcs-aml-chennai": "kyc-onboarding",
  "wipro-aml-trainer": "transaction-monitoring",
  "sundaram-aml-chennai": "transaction-monitoring",
  "db-tm-bengaluru": "transaction-monitoring",
  "jpm-gfcc-hyd": "transaction-monitoring",
  "gs-fcc-hyd": "transaction-monitoring",
  "cba-fcc-bengaluru": "financial-crime-ops",
  "barclays-alert-gurgaon": "transaction-monitoring",
  "modulr-fc-mumbai": "transaction-monitoring",
  "bitfinex-tm-remote": "crypto-compliance",
  "bitpay-fc-remote": "crypto-compliance",
  "aml-rightsource-remote": "transaction-monitoring",
  "aml-incubator-remote": "transaction-monitoring",
  "zepz-fc-remote": "financial-crime-ops",
  "tazapay-onboarding-chennai": "kyc-onboarding",
  "infosys-kyc-walkin-chennai": "kyc-onboarding",
  "hcl-aml-walkin-chennai": "kyc-onboarding",
};

export function disciplineOf(job: JobPost): Discipline {
  return JOB_DISCIPLINE[job.id] ?? "transaction-monitoring";
}
