import { courses, glossary, interviewSections } from "@/lib/content";
import { enforcementCases } from "@/lib/cases";
import { disciplines } from "@/lib/disciplines";
import { listChapters } from "@/lib/chapters";
import { listLibrary } from "@/lib/library";
import { REGULATORS } from "@/lib/regulators";
import { VENDORS, LAYERS } from "@/lib/compliance-stack";
import type { SearchItem } from "@/components/SearchBrowser";

let cache: SearchItem[] | null = null;

/** Full-site search index — courses, chapters, questions, cases, tools,
 *  regulators, vendors, documents, glossary. Built once, cached. */
export function buildSearchItems(): SearchItem[] {
  if (cache) return cache;
const items: SearchItem[] = [];

for (const c of courses) {
  items.push({
    title: c.title,
    subtitle: `${c.code} · ${c.tagline}`,
    href: `/courses/${c.slug}`,
    kind: "Course",
    text: `${c.description} ${c.outcomes.join(" ")}`,
  });
  for (const ch of listChapters(c.slug)) {
    items.push({
      title: `${ch.num} ${ch.title}`,
      subtitle: `${c.code} · ${ch.moduleTitle ?? ""}`,
      href: `/courses/${c.slug}/chapters/${ch.num}`,
      kind: "Chapter",
      text: `${ch.title} ${ch.moduleTitle ?? ""}`,
    });
  }
}

for (const s of interviewSections) {
  for (const i of s.items) {
    items.push({
      title: i.q,
      subtitle: `Interview prep · ${s.title}`,
      href: "/interview-prep",
      kind: "Question",
      text: `${i.a} ${s.title}`,
    });
  }
}

for (const c of enforcementCases) {
  items.push({
    title: c.org,
    subtitle: `Case · ${c.headline} (${c.year})`,
    href: `/cases/${c.slug}`,
    kind: "Case",
    text: `${c.summary} ${c.mistakes.map((m) => m.title).join(" ")} ${c.typologies.join(" ")}`,
  });
}

for (const d of disciplines) {
  items.push({
    title: d.title,
    subtitle: `Discipline · ${d.tagline}`,
    href: `/disciplines/${d.slug}`,
    kind: "Discipline",
    text: `${d.overview} ${d.concepts.map((c) => c.name).join(" ")} ${d.typologies.join(" ")}`,
  });
}

items.push(
  {
    title: "Learning Paths — role-based course sequences",
    subtitle: "Guided · curated paths",
    href: "/paths",
    kind: "Course",
    text: "Role-based learning paths: AML analyst, fraud analyst, sanctions specialist, crypto compliance, FIU intelligence and trade finance — ordered courses with a path certificate.",
  },
  {
    title: "Skill Analytics — progress & practice report",
    subtitle: "Progress · personal dashboard",
    href: "/analytics",
    kind: "Tool",
    text: "Personal AML/KYC skill report — course coverage per programme, quiz accuracy by topic with weakest-area flags, and hands-on practice scores from the TM Console, Crypto Risk Spotter, job simulations and arcade streaks.",
  },
  {
    title: "Cheat Sheets — quick recap of every course",
    subtitle: "Reference · one-page recaps",
    href: "/cheatsheets",
    kind: "Tool",
    text: "Printable-style quick recaps for all AML/KYC courses — key distinctions, numbers that matter, traps to remember — plus the practice toolkit reference for sandbox, labs, exams and field craft.",
  },
  {
    title: "Typologies Cheat Sheet — ML, fraud & sanctions evasion",
    subtitle: "Reference · typology patterns",
    href: "/typologies",
    kind: "Tool",
    text: "Every major money-laundering, fraud and sanctions-evasion typology — placement, layering, integration, fraud, evasion and emerging — with how each works and what an analyst sees, plus quick-reference glossary terms.",
  },
  {
    title: "Crypto Risk Categories — virtual asset ML/TF reference",
    subtitle: "Reference · virtual assets",
    href: "/crypto-risk",
    kind: "Tool",
    text: "Virtual-asset money-laundering and terrorist-financing risk categories — sanctions exposure, mixers and tumblers, darknet markets, ransomware, scams, theft, privacy coins, unhosted wallets, mule networks, nested services and geographic risk — each with how the typology works on-chain, the red flags analysts screen for, and severity weighting. Distilled from FATF red-flag guidance and VASP risk-based approach documents.",
  },
  {
    title: "Banking Systems & Examination Regimes — worldwide AML/KYC",
    subtitle: "Reference · jurisdictions & exams",
    href: "/banking",
    kind: "Tool",
    text: "Worldwide banking and financial systems under AML/KYC — institution types, correspondent banking, internal vs external examination regimes, and the law/FIU/supervisor/filing stack for the main jurisdictions.",
  },
  {
    title: "Website Walkthrough — guided tour of everything",
    subtitle: "Guide · site orientation",
    href: "/walkthrough",
    kind: "Tool",
    text: "An 11-step interactive tour of the AML/KYC Wiki — courses, learning paths, playground simulations, field-craft labs, exams, credentials, reference material and community features.",
  },
  {
    title: "Practice Sessions — animated AML transaction lifecycle",
    subtitle: "Interactive · watch + exam",
    href: "/practice",
    kind: "Tool",
    text: "Animated step-by-step sessions that follow a transaction through the AML lifecycle — onboarding, sanctions screening, transaction monitoring, alert investigation, SAR filing and oversight. Packet-style event animation, per-step inspector fields, sequence-diagram view, and a practice exam with judgement questions and a rebuild-the-sequence exercise. Progress saved on device.",
  },
  {
    title: "AML Training — courses & analyst practice",
    subtitle: "Learning path · fundamentals to filings",
    href: "/aml-training",
    kind: "Course",
    text: "Free AML training: money-laundering fundamentals, FATF frameworks, typologies, SAR writing and hands-on analyst labs — learn AML then practice on real scenarios.",
  },
  {
    title: "KYC Training — CDD, EDD & onboarding",
    subtitle: "Learning path · customer due diligence",
    href: "/kyc-training",
    kind: "Course",
    text: "Free KYC training: customer due diligence, beneficial ownership, PEP screening, EDD and UBO unwrapping — plus scored onboarding and risk-rating labs.",
  },
  {
    title: "Transaction Monitoring Training — alert triage",
    subtitle: "Learning path · TM analyst practice",
    href: "/transaction-monitoring-training",
    kind: "Course",
    text: "Free transaction-monitoring training: alert queues, typologies, case investigation, SAR escalation and TM rule tuning — with scored analyst simulations.",
  },
  {
    title: "AML Interview Questions & Answers",
    subtitle: "Interview prep · question bank",
    href: "/aml-interview-questions",
    kind: "Course",
    text: "AML and KYC interview questions with model answers — typologies, TM workflows, SAR writing, sanctions and career scenarios, plus per-JD mock decks.",
  },
  {
    title: "SAR Writing Guide & Practice",
    subtitle: "Guide · suspicious activity reports",
    href: "/sar-writing",
    kind: "Course",
    text: "Learn to write SARs/STRs that get filed right — the five Ws + how, narrative structure, filing deadlines across jurisdictions and a graded SAR writer lab.",
  },
  {
    title: "PEP Screening Guide",
    subtitle: "Guide · politically exposed persons",
    href: "/pep-screening",
    kind: "Course",
    text: "Free PEP screening training: domestic vs foreign PEPs, relatives and close associates, EDD workflows and ongoing monitoring — with scored screening labs.",
  },
  {
    title: "EDD Guide — Enhanced Due Diligence",
    subtitle: "Guide · enhanced due diligence",
    href: "/edd-guide",
    kind: "Course",
    text: "Free EDD guide: when enhanced due diligence is required, source of funds vs wealth, high-risk customers and jurisdictions, and the evidence EDD demands.",
  },
  {
    title: "AML Jobs & Careers",
    subtitle: "Careers · analyst roles & hiring",
    href: "/aml-jobs",
    kind: "Course",
    text: "AML analyst careers: KYC, TM, fraud and sanctions roles — readiness scoring, JD gap analysis, live job openings and interview preparation.",
  },
  {
    title: "AML Certification Mock Tests",
    subtitle: "Practice · IIBF, NISM, CAMS, CGSS",
    href: "/aml-certification-mock-tests",
    kind: "Course",
    text: "Free AML certification practice tests: IIBF AML/KYC, NISM XXIV, CAMS, CGSS and ops-tooling mocks with explanations — plus course-aligned chapter checks.",
  },
  {
    title: "CAMS Training",
    subtitle: "Prep · ACAMS Certified Anti-Money Laundering Specialist",
    href: "/cams-training",
    kind: "Course",
    text: "Free CAMS training for the ACAMS Certified Anti-Money Laundering Specialist exam — study path, typologies, case practice and a 120-question mock in real exam format.",
  },
  {
    title: "IIBF AML/KYC Training",
    subtitle: "Prep · IIBF Certificate in AML/KYC",
    href: "/iibf-training",
    kind: "Course",
    text: "Free IIBF AML/KYC training for the Indian Institute of Banking & Finance certification — PMLA, KYC norms, TM and SAR practice plus a 120-question mock in exam format.",
  },
  {
    title: "NISM XXIV Training",
    subtitle: "Prep · NISM Series XXIV AML & CFT",
    href: "/nism-training",
    kind: "Course",
    text: "Free NISM Series XXIV AML/CFT training — SEBI-compliant AML study modules, certification practice and a 50-question mock in real exam format.",
  },
  {
    title: "CGSS Training",
    subtitle: "Prep · Government Sector Screening Specialist",
    href: "/cgss-training",
    kind: "Course",
    text: "Free CGSS training for the ACAMS Certified Government Sector Screening Specialist exam — screening fundamentals, practice questions and mock test.",
  },
  {
    title: "TM Scenarios — Transaction Monitoring Practice",
    subtitle: "Practice · alert triage cases",
    href: "/tm-scenarios",
    kind: "Course",
    text: "Practice transaction-monitoring scenarios: alert triage, structuring, TBML, mule accounts and crypto flows — graded dispositions with expert explanations.",
  },
  {
    title: "Compare — vs ACAMS, IIBF, Sumsub & PDFs",
    subtitle: "Comparison · honest alternatives",
    href: "/compare",
    kind: "Course",
    text: "Honest comparison of AML/KYC Wiki vs ACAMS, IIBF/NISM prep, Sumsub Academy and free PDFs — who each is best for and where practical simulation wins.",
  },
  {
    title: "AML Program Health Check — free self-audit",
    subtitle: "Assessment · 15 questions, 8 control areas",
    href: "/audit",
    kind: "Tool",
    text: "Free AML program self-assessment: 15 questions across governance, risk assessment, CDD/EDD, transaction monitoring, sanctions, SAR reporting, training and recordkeeping — instant maturity score and gap remediation plan.",
  },
  {
    title: "Skills Passport — verified AML/KYC competencies",
    subtitle: "Credentials · courses, badges, exam passes",
    href: "/passport",
    kind: "Tool",
    text: "Verifiable skills passport: course completion bars, assessment passes, achievement badges and practice scores — all computed server-side from recorded activity. Shareable public link.",
  },
  {
    title: "Playground — 100 challenging AML scenarios + all interactive tools",
    subtitle: "Interactive · scenario judgment",
    href: "/playground",
    kind: "Tool",
    text: "145 hard AML/KYC decision scenarios across 18 domains with difficulty ratings, plus links to every interactive experience: sandbox, data lab, exams, review, tools, simulations, arcade.",
  },
  {
    title: "Alert Sandbox — TM triage simulation",
    subtitle: "Interactive · hands-on practice",
    href: "/sandbox",
    kind: "Tool",
    text: "Interactive transaction monitoring alert triage simulation with mock alerts and dispositions.",
  },
  {
    title: "Lookback Review Lab — retrospective SAR audit",
    subtitle: "Interactive · Big 4 / consulting practice",
    href: "/lookback",
    kind: "Tool",
    text: "Re-review alerts a previous analyst already closed and opine whether each disposition was supportable — identify missed SARs, unsupported filings and documentation gaps. The core deliverable of BSA/AML lookback engagements.",
  },
  {
    title: "Examiner Findings Lab — TM program review",
    subtitle: "Interactive · regulator / bank-examiner practice",
    href: "/examiner",
    kind: "Tool",
    text: "Bank-examiner and regulatory practice — given workpaper evidence about a transaction-monitoring program, identify the reportable findings and reject plausible-sounding decoys across SAR timeliness, rule design, QA sampling, training, correspondent CDD and sanctions screening.",
  },
  {
    title: "Corporate Structure & UBO Lab — beneficial ownership practice",
    subtitle: "Interactive · KYB / ownership unwrapping",
    href: "/structure-lab",
    kind: "Tool",
    text: "Practice beneficial-ownership unwrapping — walk multi-layered ownership trees, identify UBOs under the threshold, compute indirect stakes, and spot nominees, trusts, circular structures and OFAC 50%-rule aggregation.",
  },
  {
    title: "Customer Risk Rating Lab — RBA calibration",
    subtitle: "Interactive · CDD/EDD risk rating practice",
    href: "/risk-lab",
    kind: "Tool",
    text: "Assign inherent-risk bands to customer profiles — PEPs and RCAs, high-risk jurisdictions, cash-intensive businesses, VASPs, vulnerable customers, correspondent banks — and learn which driver set the rating and which control is proportionate.",
  },
  {
    title: "Pipeline Spot-the-Bug Lab — fincrime code review",
    subtitle: "Interactive · financial-crime-technology practice",
    href: "/pipeline-lab",
    kind: "Tool",
    text: "Review AML pipeline artifacts — Python ingestion, SQL queries, cloud bucket policies, LLM SAR drafters, model cards — and tick the real defects among plausible nitpicks. Precision/recall scored like a staff-engineer review.",
  },
  {
    title: "OSINT & Adverse Media Lab — signal vs noise",
    subtitle: "Interactive · investigation practice",
    href: "/osint-lab",
    kind: "Tool",
    text: "Triage adverse-media screening hits like an investigator — classify each as material risk, namesake noise, or needs-verification. Covers OSINT techniques, namesake disambiguation and adverse-media signal evaluation.",
  },
  {
    title: "Crypto Trace Lab — follow the money",
    subtitle: "Interactive · blockchain investigation",
    href: "/crypto-trace",
    kind: "Tool",
    text: "Investigate stolen-crypto cases across Bitcoin, Ethereum, USDT, Litecoin and Bitcoin Cash — TXID anchoring, UTXO splits, clustering heuristics, mixers, chain-hopping, peel chains and exchange KYC choke points, with a verdict quiz per case.",
  },
  {
    title: "RFI & Production-Order Lab — investigation writing",
    subtitle: "Interactive · RFIs, subpoenas, FIU requests",
    href: "/rfi-lab",
    kind: "Tool",
    text: "Draft information requests and law-enforcement responses graded on element coverage — legal basis, specific asks, deadlines, SAR confidentiality and records preservation. Correspondent RFIs, grand-jury subpoenas, EDD requests and FIU replies.",
  },
  {
    title: "Capstone Case File — full investigation",
    subtitle: "Interactive · end-to-end case practice",
    href: "/capstone",
    kind: "Tool",
    text: "One customer file taken end-to-end — KYC risk rating, transaction triage, SAR decision and narrative, then examiner Q&A. The complete AML investigation workflow in a single case file.",
  },
  {
    title: "AML Arcade — daily brain games",
    subtitle: "Interactive · daily puzzles",
    href: "/arcade",
    kind: "Tool",
    text: "Daily AML brain games: typology sorting, word puzzles, timed recognition, regulatory dates and alert dispositions.",
  },
  {
    title: "Daily Challenge — five AML calls, one leaderboard",
    subtitle: "Interactive · daily competition",
    href: "/challenge",
    kind: "Tool",
    text: "Five fixed AML scenario questions per day, same for everyone worldwide — submit your score to today's leaderboard and build a streak.",
  },
  {
    title: "Tech Skills — SQL, Python, Web3 & RegTech for AML roles",
    subtitle: "Reference · technical track",
    href: "/tech",
    kind: "Tool",
    text: "The programming layer AML/KYC roles hire for: SQL window functions and joins, Python pandas automation, Excel/VBA, Solidity reading and blockchain APIs, RegTech/AI workflows and BI — mapped to each role level.",
  },
  {
    title: "Interactive Tools — risk calculator, UBO calculator, SAR timer",
    subtitle: "Interactive · calculators",
    href: "/tools",
    kind: "Tool",
    text: "CDD customer risk calculator, beneficial ownership threshold calculator and SAR/STR filing deadline timer.",
  },
  {
    title: "AML/KYC Job Simulation — analyst shift roleplay",
    subtitle: "Interactive · scored decisions",
    href: "/job-simulation",
    kind: "Tool",
    text: "Simulated AML analyst shifts: alert triage, KYC/EDD, adverse media, SAR drafting and filing decisions with scored feedback.",
  },
  {
    title: "Mock Exam Simulator — timed practice papers",
    subtitle: "Assessment · timed exams",
    href: "/exams",
    kind: "Tool",
    text: "Timed randomized mock exams across all AML/KYC courses — mixed papers or per-course, 15-minute timer, per-module score breakdown.",
  },
  {
    title: "Certification Mock Exams — IIBF, NISM, CAMS",
    subtitle: "Assessment · certification prep",
    href: "/cert-mocks",
    kind: "Tool",
    text: "Full-length certification mocks — IIBF AML/KYC (120 Qs/2h/60%), NISM Series XXIV (50 Qs/1h/50%), ACAMS CAMS (120 Qs/3.5h/75 correct) — with per-option explanations.",
  },
  {
    title: "SQL & Data Skills for AML/KYC — learning track",
    subtitle: "Learn · technical skills",
    href: "/sql",
    kind: "Course",
    text: "Six-section SQL track for AML analysts — joins, window functions, structuring detection, Dune/Flipside/BigQuery blockchain SQL practice — with section checks and a capstone.",
  },
  {
    title: "Excel Practice Lab — MIS reporting",
    subtitle: "Practice · hands-on spreadsheet",
    href: "/excel-lab",
    kind: "Tool",
    text: "In-browser Excel lab for operational MIS reporting — SUMIFS, COUNTIFS, VLOOKUP, XLOOKUP, INDEX-MATCH, IF/IFS, dashboards and QA drills with auto-checked tasks and XP ranks.",
  },
  {
    title: "Daily Review — spaced repetition",
    subtitle: "Assessment · daily quiz",
    href: "/review",
    kind: "Tool",
    text: "Ten random questions from every course's module banks for spaced-repetition review, with a daily streak tracker.",
  },
  {
    title: "Transaction Data Lab — rule tuning sandbox",
    subtitle: "Interactive · synthetic data",
    href: "/labs",
    kind: "Tool",
    text: "Build AML detection rules — structuring, velocity, large amounts, layering — and run them against a synthetic transaction dataset to see alerts fire.",
  },
  {
    title: "Study Teams — cohort progress tracking",
    subtitle: "Community · group learning",
    href: "/teams",
    kind: "Tool",
    text: "Create a study team with a shareable join code and track member progress across all AML/KYC courses.",
  },
  {
    title: "AML/KYC Careers — roles, requirements, certifications",
    subtitle: "Guide · career ladder",
    href: "/careers",
    kind: "Tool",
    text: "AML/KYC career paths from entry analyst to MLRO/CCO — responsibilities, requirements, certifications and a personal readiness tracker.",
  },
  {
    title: "Templates & Checklists",
    subtitle: "Resources · job aids",
    href: "/resources",
    kind: "Tool",
    text: "SAR narrative template, CDD checklist, EDD PEP checklist, alert disposition framework, TM tuning checklist.",
  },
  {
    title: "SAR Writing Practice — narrative drafting exercises",
    subtitle: "Field craft · scored drafts",
    href: "/sar-writer",
    kind: "Tool",
    text: "Draft suspicious-activity report narratives from real case briefs — structuring, nominee onboarding, TBML — with fact-coverage scoring and model answers.",
  },
  {
    title: "Document Red-Flag Spotter — issue detection",
    subtitle: "Field craft · spot the problems",
    href: "/doc-spotter",
    kind: "Tool",
    text: "Spot planted red flags in realistic LC documents, KYB registry extracts, Travel Rule records and SAR drafts — hidden among plausible decoys.",
  },
  {
    title: "Filing Walkthroughs — SAR/STR by jurisdiction",
    subtitle: "Field craft · filing guides",
    href: "/filing",
    kind: "Tool",
    text: "How suspicious-activity reports are filed in the US, UK, EU, Canada, India and Singapore — deadlines, channels, form fields and examiner traps.",
  }
);

items.push({
  title: "Regulatory Bodies — FIUs & AML supervisors by country",
  subtitle: "Directory · 16 jurisdictions",
  href: "/regulators",
  kind: "Tool",
  text: "Financial intelligence units and AML regulators by country — legal framework, filing channel, deadline style and regime maturity.",
});

for (const r of REGULATORS) {
  items.push({
    title: `${r.country} — ${r.fiu.split("—")[0].trim()}`,
    subtitle: `Regulator · ${r.tier} regime`,
    href: `/regulators#${r.code.toLowerCase()}`,
    kind: "Regulator",
    text: `${r.regulator} ${r.law} ${r.filing} ${r.deadline} ${r.note} ${r.fatf}`,
  });
}

items.push(
  {
    title: "Pricing — Free, Pro & Team plans",
    subtitle: "Page · subscriptions",
    href: "/pricing",
    kind: "Tool",
    text: "Subscription tiers for AML/KYC Wiki — free courses and tools, Pro simulations and exams, Team seats.",
  },
  {
    title: "Contact & Support",
    subtitle: "Page · billing, help, enterprise",
    href: "/contact",
    kind: "Tool",
    text: "Reach the AML/KYC Wiki team — billing issues, subscriptions, technical support and content corrections.",
  }
);

items.push({
  title: "Compliance Stack Landscape — AML vendors & platforms",
  subtitle: "Directory · blockchain analytics, KYC screening, certifications",
  href: "/stack",
  kind: "Tool",
  text: "The platforms compliance teams use — Chainalysis, TRM Labs, Elliptic, CipherTrace, World-Check and more — plus the SAR workflow and certifications like CCCA.",
});

for (const v of VENDORS) {
  items.push({
    title: v.name,
    subtitle: `Vendor · ${LAYERS.find((l) => l.key === v.layer)!.label}`,
    href: `/stack#vendor-${v.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    kind: "Vendor",
    text: `${v.tagline} ${v.caps.join(" ")} ${v.cert ?? ""} ${v.seenIn ?? ""}`,
  });
}

for (const d of listLibrary()) {
  items.push({
    title: d.title,
    subtitle: `Document · ${d.category} · PDF`,
    href: `/library#${d.file}`,
    kind: "Document",
    text: `${d.description} ${d.category} ${d.file}`,
  });
}

for (const t of glossary) {
  items.push({
    title: t.term,
    subtitle: `Glossary · ${t.category}`,
    href: "/glossary",
    kind: "Term",
    text: t.definition,
  });
}


  cache = items;
  return items;
}
