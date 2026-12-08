// Per-jurisdiction "how it works on the ground" profiles for learning-path
// pages — the process flow, the bodies that oversee it and their timing,
// the organisations that hire for it, and the roles actually in demand.

export interface JurisdictionPhase {
  step: string;
  detail: string;
  timing?: string;
}

export interface JurisdictionBody {
  name: string;
  role: string;
  timing: string;
}

export interface JurisdictionRole {
  title: string;
  responsibilities: string;
  employers: string;
}

export interface JurisdictionProfile {
  phases: JurisdictionPhase[];
  bodies: JurisdictionBody[];
  employers: string[];
  roles: JurisdictionRole[];
}

export const JURISDICTION_PROFILES: Record<string, JurisdictionProfile> = {
  India: {
    phases: [
      { step: "Onboarding & CDD", detail: "KYC documents collected and verified — CKYC registry, OVD, PAN, proof of address. Risk-rated low/medium/high.", timing: "At account opening" },
      { step: "Periodic refresh", detail: "High-risk customers re-verified on a cycle; downgraded or closed if docs lapse.", timing: "1–10 yrs by risk rating" },
      { step: "Ongoing monitoring", detail: "TM rules flag structuring below CTR threshold, velocity spikes, round-tripping, mule patterns.", timing: "Continuous / daily batches" },
      { step: "Alert investigation", detail: "L1 analysts disposition alerts; L2 investigates suspicious cases and drafts the STR.", timing: "SLAs of days–weeks" },
      { step: "STR filing to FIU-IND", detail: "Suspicious transaction report filed electronically; tipping-off prohibited under PMLA s.8.", timing: "Within 7 days of suspicion" },
      { step: "Examination & audit", detail: "RBI inspection + internal audit test the program; FIU-IND analyses STRs and shares with ED.", timing: "Risk-based inspection cycles" },
    ],
    bodies: [
      { name: "FIU-IND", role: "Receives STRs, analyses and disseminates intelligence to ED and partner agencies", timing: "STR due in 7 days; no fixed acknowledgement SLA" },
      { name: "Enforcement Directorate", role: "PMLA investigation, attachment of proceeds, prosecution", timing: "Acts on FIU-IND inputs; ED summons drive deadlines" },
      { name: "RBI", role: "Prudential supervision of banks/NBFCs; AML directions under PML Rules", timing: "Risk-based inspections, typically annual for large banks" },
      { name: "SEBI", role: "Securities-market intermediaries — brokers, funds, RTAs", timing: "Periodic inspections + annual audit findings" },
      { name: "IFSCA", role: "GIFT City IFSC entities — separate AML/CTF/KYC Guidelines 2022 stack", timing: "Annual returns + inspection regime" },
    ],
    employers: [
      "Private & PSU banks (HDFC, ICICI, SBI, Axis…)",
      "NBFCs & housing finance",
      "Fintechs & payment apps (Paytm, PhonePe ecosystem)",
      "Brokerages & depository participants",
      "Big-4 / mid-tier consultancies",
      "Captives at GCCs & MNCs",
    ],
    roles: [
      { title: "AML/KYC Analyst (L1/L2)", responsibilities: "Alert disposition, CDD verification, STR data collection, case notes", employers: "Banks, NBFCs, fintechs" },
      { title: "MLRO / Deputy MLRO", responsibilities: "Program ownership, FIU-IND liaison, board reporting, PMLA accountability", employers: "Banks, large NBFCs" },
      { title: "Financial Crime Investigator", responsibilities: "Complex casework — layering, TBML, mule networks; evidence pack preparation", employers: "Banks, consultancies, ED-adjacent roles" },
      { title: "KYC Operations Head", responsibilities: "Onboarding QA, vendor/BIU management, audit remediation", employers: "Banks, shared-service centres" },
      { title: "Fintech Compliance Lead", responsibilities: "PMLA + DPDP/IT Act overlap, app onboarding risk, RBI/SEBI interface", employers: "Payment apps, neo-banks, lending apps" },
    ],
  },

  "United States": {
    phases: [
      { step: "Customer onboarding & CDD", detail: " CIP + beneficial-ownership certification at account opening; risk rating drives EDD.", timing: "Before account activation" },
      { step: "Ongoing CDD & monitoring", detail: "Transaction monitoring rules (BSA/AML program), sanctions screening every payment, periodic reviews.", timing: "Continuous; reviews by risk rating" },
      { step: "Alert & case management", detail: "TM alerts investigated in case-management tools (Actimize, Verafin, FCCM); SAR decision documented.", timing: "Internal SLA, typically days" },
      { step: "SAR filing to FinCEN", detail: "Suspicious Activity Report via BSA E-Filing; continuing SARs for ongoing activity.", timing: "Within 30 days of initial detection" },
      { step: "Regulatory examination", detail: "FFIEC BSA/AML exam manual — scope, testing, findings, MRAs; FinCEN 314(a)/(b) lookbacks.", timing: "Multi-year exam cycles" },
    ],
    bodies: [
      { name: "FinCEN", role: "SAR/CTR repository, 314(a)/(b) information sharing, enforcement vs MSBs", timing: "SAR due in 30 days; 314(b) voluntary sharing" },
      { name: "FFIEC agencies", role: "Interagency BSA/AML examination manual for banks", timing: "Exams on supervisory cycle, findings via MRA" },
      { name: "OFAC", role: "Sanctions lists + strict-liability civil penalties", timing: "Blocking reports within 10 business days" },
      { name: "State regulators", role: "Non-bank licensees — money transmitters, lenders", timing: "State exam cycles vary" },
    ],
    employers: [
      "National & regional banks",
      "Fintechs & neobanks (Chime, SoFi, Stripe)",
      "MSBs & money transmitters",
      "Crypto VASPs (Coinbase, Kraken)",
      "Consultancies & law firms",
      "GovCon / RegTech vendors",
    ],
    roles: [
      { title: "BSA/AML Analyst", responsibilities: "Alert review, SAR drafting support, CTR aggregation checks", employers: "Banks, MSBs, fintechs" },
      { title: "BSA Officer / MLRO", responsibilities: "Program owner — board reporting, examiner liaison, independent testing oversight", employers: "Banks, MSBs" },
      { title: "Sanctions Analyst", responsibilities: "OFAC screening, true-match adjudication, 314(a) lookback responses", employers: "Banks, VASPs, logistics" },
      { title: "Fintech Compliance Manager", responsibilities: "MSB licensing, state matrix, SAR program at scale", employers: "Neobanks, payments" },
      { title: "RegTech Implementation Analyst", responsibilities: "TM rule tuning, FCCM/Quantexa configuration, alert-quality metrics", employers: "Consultancies, banks' 2nd line" },
    ],
  },

  "United Kingdom": {
    phases: [
      { step: "CDD & firm onboarding", detail: "MLR 2017 customer due diligence — standard vs enhanced; UBO verification at onboarding.", timing: "Before relationship" },
      { step: "OFSI sanctions screening", detail: "Every payment screened against consolidated UK/EU/UN lists; potential matches actioned same-day.", timing: "Real-time / per transaction" },
      { step: "Monitoring & alerts", detail: "TM alerts reviewed; MLRO notified of suspicions — DAML consent regime governs tipping-off.", timing: "Internal SLAs; DAML pre-approval" },
      { step: "SAR to UKFIU (NCA)", detail: "Suspicious activity report filed; seeking consent where required before proceeding.", timing: "Promptly — no fixed statutory days" },
      { step: "Supervision", detail: "FCA/PRA supervision for banks; NCA/POCA enforcement; OFSI strict-liability civil penalties.", timing: "Ongoing + thematic reviews" },
    ],
    bodies: [
      { name: "UKFIU (NCA)", role: "Receives SARs, analyses, disseminates to law enforcement", timing: "File promptly; consent requests gate transactions" },
      { name: "FCA", role: "Conduct supervision of banks, e-money, crypto firms", timing: "Thematic reviews + skilled-person reports" },
      { name: "PRA", role: "Prudential supervision of banks & insurers", timing: "Annual regulatory reviews" },
      { name: "OFSI", role: "Financial sanctions enforcement — strict civil liability", timing: "Monetary penalties published; reporting of frozen assets" },
    ],
    employers: [
      "High-street & challenger banks",
      "Building societies & credit unions",
      "Cryptoasset firms (FCA-registered)",
      "Payment institutions & e-money",
      "Law firms (PoCA reporting)",
      "Accountancy & trust companies",
    ],
    roles: [
      { title: "MLRO", responsibilities: "Nominated officer — SAR decisions, MLRO report to board, NCA liaison", employers: "Every MLR-regulated firm" },
      { title: "Financial Crime Analyst", responsibilities: "Alert review, sanctions true-match work, EDD file QA", employers: "Banks, crypto firms" },
      { title: "Sanctions Officer", responsibilities: "OFSI screening, list updates, frozen-asset reporting", employers: "Banks, corporates" },
      { title: "ICA-qualified Compliance Officer", responsibilities: "Programme design, FCA/PRA exam prep, control testing", employers: "Banks, professional bodies" },
    ],
  },

  "European Union": {
    phases: [
      { step: "Onboarding CDD", detail: "AMLD6 CDD — UBO registers (public in most states), risk scoring at onboarding.", timing: "Before account" },
      { step: "Transaction monitoring", detail: "National TM setups under AMLD; CASP Travel Rule for crypto transfers.", timing: "Continuous" },
      { step: "STR to national FIU", detail: "Suspicious transaction reports filed in national format via goAML or local portals.", timing: "Varies by member state — days, not fixed EU-wide" },
      { step: "National supervision", detail: "BaFin (DE), ACPR (FR), DNB (NL)… under AMLD6 → AMLA single rulebook transition.", timing: "National exam cycles" },
      { step: "AMLA transition", detail: "EU-level AML Authority takes direct supervision of ~40 largest cross-border entities.", timing: "2025–2027 phased" },
    ],
    bodies: [
      { name: "National FIUs", role: "STR receipt via goAML; analysis & dissemination (FIU.net)", timing: "National deadlines vary — typically prompt filing" },
      { name: "AMLA", role: "EU-level authority — direct supervision of largest cross-border FIs", timing: "Phased 2025–2027" },
      { name: "National supervisors", role: "BaFin, ACPR, DNB, MAS-analogs — prudential + AML oversight", timing: "Risk-based inspections" },
      { name: "ECB/SSM", role: "Significant-bank oversight incl. AML findings escalation", timing: "Annual SSM cycle" },
    ],
    employers: [
      "EU universal banks (HSBC EU, BNP, Deutsche)",
      "Neobanks & EMI/PI licenses",
      "Crypto CASPs under MiCA",
      "Big-4 & law firms",
      "RegTech scale-ups",
      "National FIU-adjacent consulting",
    ],
    roles: [
      { title: "AML Officer / MLRO", responsibilities: "National programme ownership, FIU liaison, AMLA readiness", employers: "Banks, CASPs" },
      { title: "Case Analyst (L1/L2)", responsibilities: "Alert disposition, SAR drafting in national format", employers: "Banks, payments" },
      { title: "Crypto Compliance Analyst", responsibilities: "MiCA/CASP obligations, Travel Rule, chain analytics", employers: "CASPs, VASPs" },
      { title: "Sanctions & PEP Analyst", responsibilities: "EU/UN/OFAC consolidated screening, PEP lifecycle", employers: "Banks, corporates" },
      { title: "AMLA Transition Lead", responsibilities: "Gap analysis, governance redesign for direct supervision", employers: "Large cross-border banks" },
    ],
  },

  Canada: {
    phases: [
      { step: "Onboarding & CDD", detail: "PCMLTFA identification + beneficial-ownership requirements at onboarding.", timing: "Before account" },
      { step: "Ongoing monitoring", detail: "Business relationship monitoring, EFT reporting thresholds, sanctions screening.", timing: "Continuous" },
      { step: "STR to FINTRAC", detail: "Suspicious Transaction Report — 'as soon as practicable', no fixed day count.", timing: "As soon as practicable" },
      { step: "EFTR/LCTR filings", detail: "Large Cash Transaction Reports >CAD 10k; EFTRs for international EFTs ≥CAD 10k.", timing: "Within 15 days / 5 working days" },
      { step: "OSFI + FINTRAC oversight", detail: "OSFI prudential exam; FINTRAC compliance examination of REs.", timing: "Risk-based cycles" },
    ],
    bodies: [
      { name: "FINTRAC", role: "STR/LCTR/EFTR intake, compliance exams, enforcement vs REs", timing: "STR 'as soon as practicable'; exam cycles" },
      { name: "OSFI", role: "Prudential supervision of banks/insurers incl. AML findings", timing: "Annual supervisory cycle" },
      { name: "RCMP / provincial", role: "Investigation & prosecution under PCMLTFA/Criminal Code", timing: "Case-driven" },
      { name: "Provincial securities", role: "BCSC/OSC etc. for capital-market firms", timing: "Inspection cycles" },
    ],
    employers: [
      "Big-5 banks & credit unions",
      "MSBs & remittance firms",
      "Provincial securities firms",
      "Fintechs & payments",
      "Law firms (LCTRs for lawyers)",
      "Accountants & real-estate brokerages",
    ],
    roles: [
      { title: "PCMLTFA Compliance Officer", responsibilities: "STR filing to FINTRAC, program testing, RE obligations", employers: "Banks, MSBs" },
      { title: "AML Analyst", responsibilities: "Alert review, CDD verification, LCTR/EFTR checks", employers: "Banks, fintechs" },
      { title: "Sanctions Analyst", responsibilities: "Listed-person/property screening, UN/CA lists", employers: "Banks, MSBs" },
      { title: "FINTRAC-liaison MLRO", responsibilities: "Exam responses, board reporting, regulatory interface", employers: "Large REs" },
    ],
  },

  Singapore: {
    phases: [
      { step: "Onboarding CDD", detail: "MAS Notice requirements — CDD for banks, capital markets, VASPs under PS Act.", timing: "Before account" },
      { step: "Transaction monitoring", detail: "TM rules under MAS notices; VASP Travel Rule for digital payment token transfers.", timing: "Continuous" },
      { step: "STR to STRO", detail: "Suspicious transaction reports filed with Suspicious Transaction Reporting Office.", timing: "Within 5 days of knowledge" },
      { step: "Targeted financial sanctions", detail: "TFS notices — freeze & prohibit; report to MAS.", timing: "Within 1 day of freeze" },
      { step: "MAS supervision", detail: "MAS inspections + AML/CFT guidance; VASP licensing regime.", timing: "Risk-based inspections" },
    ],
    bodies: [
      { name: "STRO", role: "STR intake within MAS; analysis & dissemination", timing: "STR due in 5 days; TFS reports in 1 day" },
      { name: "MAS", role: "Prudential + AML supervision of banks, CMS, VASPs", timing: "Inspections + annual AML returns" },
      { name: "CNB (Commercial Affairs)", role: "Financial-crime enforcement & prosecution", timing: "Case-driven" },
      { name: "AGC / ministry", role: "TFS designation powers under TTFCA/PS Act", timing: "Designation notices" },
    ],
    employers: [
      "DBS, OCBC, UOB & local banks",
      "MAS-licensed VASPs (Coinbase SG, Independent Reserve)",
      "Payment firms & remittances",
      "Wealth managers & trust cos",
      "Big-4 & law firms",
    ],
    roles: [
      { title: "AML Analyst", responsibilities: "Alert review, STR drafting support, CDD refresh", employers: "Banks, VASPs" },
      { title: "MLRO / Compliance Head", responsibilities: "MAS interface, STR accountability, board reporting", employers: "Banks, VASPs" },
      { title: "VASP Compliance Officer", responsibilities: "PS Act licensing conditions, Travel Rule, chain analytics", employers: "Licensed VASPs" },
      { title: "Sanctions Officer", responsibilities: "TFS list screening, 1-day freeze reporting", employers: "Banks, corporates" },
    ],
  },

  Australia: {
    phases: [
      { step: "Onboarding & enrolment", detail: "Reporting entities enrol with AUSTRAC; CDD at onboarding under AML/CTF Act.", timing: "Enrol before transacting" },
      { step: "Ongoing customer due diligence", detail: "OCDD refreshes, SMR/TTR reporting, sanctions screening.", timing: "Continuous + periodic" },
      { step: "SMR/TTR filings", detail: "Suspicious Matter Reports & Threshold Transaction Reports to AUSTRAC.", timing: "Within 3 business days (TTR: 10 days cash)" },
      { step: "AUSTRAC enforcement", detail: "Infringement notices → civil penalties; enforceable undertakings.", timing: "Investigation-driven" },
      { step: "APRA prudential", detail: "APRA CPS 230/234 adjacent — operational risk incl. AML control expectations.", timing: "Annual prudential reviews" },
    ],
    bodies: [
      { name: "AUSTRAC", role: "SMR/TTR intake, RE compliance monitoring, civil enforcement", timing: "SMR in 3 business days; TTR thresholds" },
      { name: "APRA", role: "Prudential supervision of ADIs/insurers incl. financial-crime controls", timing: "Annual prudential cycle" },
      { name: "AFP / ACIC", role: "Criminal investigation of money laundering", timing: "Case-driven" },
      { name: "ASIC", role: "Market-infrastructure & credit licensee conduct oversight", timing: "Surveillance + exams" },
    ],
    employers: [
      "Big-4 banks & building societies",
      "Remitters & money operators",
      "Gambling & casino operators",
      "Bullion dealers & lawyers",
      "Fintechs & BNPLs",
      "Accountants & real-estate agencies",
    ],
    roles: [
      { title: "AML/CTF Compliance Officer", responsibilities: "SMR/TTR filing, program risk assessment, AUSTRAC liaison", employers: "All reporting entities" },
      { title: "Financial Crime Analyst", responsibilities: "Alert review, CDD refresh, threshold checks", employers: "Banks, remitters" },
      { title: "AML Auditor (3rd line)", responsibilities: "Independent testing of AML/CTF program", employers: "Banks, consultancies" },
      { title: "MLRO-equivalent (Nominated Officer)", responsibilities: "Program accountability to AUSTRAC, board reporting", employers: "Smaller REs" },
    ],
  },

  UAE: {
    phases: [
      { step: "CDD at onboarding", detail: "Federal AML law CDD — UBO identification, risk rating for banks & financial firms.", timing: "Before relationship" },
      { step: "Real-time monitoring", detail: "goAML-integrated TM, sanctions screening on every transaction incl. real-time lists.", timing: "Continuous / near real-time" },
      { step: "STR/SAR via goAML", detail: "Suspicious transaction/activities reports filed electronically to UAE FIU.", timing: "Prompt filing per federal rules" },
      { step: "CBUAE + VARA oversight", detail: "CBUAE supervises banks & exchange houses; VARA licenses virtual-asset activities.", timing: "Risk-based supervision" },
      { step: "Enforcement", detail: "Administrative fines + criminal referral under federal AML law.", timing: "Case-driven" },
    ],
    bodies: [
      { name: "UAE FIU (goAML)", role: "STR/SAR receipt & analysis; real-time sanctions list feed", timing: "Prompt filing; goAML is the channel" },
      { name: "CBUAE", role: "Central bank supervision of banks, finance cos, exchange houses", timing: "Supervisory cycles + AML returns" },
      { name: "VARA", role: "Virtual-asset regulation — VASP licensing & AML rules", timing: "License conditions + inspections" },
      { name: "SCA / DFSA / ADGM", role: "Securities & free-zone financial regulators", timing: "Entity-level supervision" },
    ],
    employers: [
      "UAE national & Islamic banks",
      "Exchange houses & money remitters",
      "VARA-licensed VASPs",
      "Free-zone financial firms (DIFC/ADGM)",
      "Family offices & private banks",
      "Big-4 regional practices",
    ],
    roles: [
      { title: "MLRO", responsibilities: "Federal AML program ownership, goAML filing, board accountability", employers: "Banks, VASPs, exchangers" },
      { title: "AML Analyst", responsibilities: "Alert review, CDD/EDD files, goAML STR data prep", employers: "Banks, remitters" },
      { title: "VASP Compliance Officer", responsibilities: "VARA license conditions, Travel Rule, chain analytics", employers: "Licensed VASPs" },
      { title: "Sanctions Officer", responsibilities: "Real-time list screening, freeze reporting", employers: "Banks, exchangers" },
    ],
  },

  Switzerland: {
    phases: [
      { step: "Onboarding CDD", detail: "AMLO + CDB 20 for banks — identification, UBO verification, risk classification.", timing: "Before relationship" },
      { step: "Ongoing monitoring", detail: "Transaction monitoring, sanctions screening (SECO lists), PEP handling.", timing: "Continuous" },
      { step: "SAR to MROS", detail: "Suspicious-activity reports to Money Laundering Reporting Office Switzerland.", timing: "Prompt filing" },
      { step: "20-day blocking rule", detail: "Assets blocked up to 20 days on MROS report while analysis proceeds.", timing: "Up to 20 days" },
      { step: "FINMA / SRO oversight", detail: "FINMA for banks; SROs supervise non-bank financial intermediaries.", timing: "Risk-based audits" },
    ],
    bodies: [
      { name: "MROS", role: "SAR intake, analysis, forwarding to prosecution", timing: "Prompt filing; 20-day asset blocking" },
      { name: "FINMA", role: "Prudential + AML supervision of banks & insurers", timing: "Risk-based supervision" },
      { name: "SROs", role: "Self-regulatory orgs for non-bank financial intermediaries", timing: "Periodic SRO audits" },
      { name: "SECO / fedpol", role: "Sanctions lists + criminal investigation", timing: "List updates; case-driven" },
    ],
    employers: [
      "Big-2 banks (UBS, Credit Suisse→UBS)",
      "Private banks & wealth managers",
      "Trust companies & fiduciaries",
      "Forex & payment intermediaries",
      "Law firms & notaries",
      "Precious-metals dealers",
    ],
    roles: [
      { title: "AML Officer / MLRO", responsibilities: "AMLO/CDB program, MROS filings, 20-day blocking execution", employers: "Banks, intermediaries" },
      { title: "KYC Analyst", responsibilities: "CDD files, UBO verification, PEP classification", employers: "Banks, trusts" },
      { title: "Sanctions Officer", responsibilities: "SECO/EU/UN/OFSI screening, asset freezes", employers: "Banks, corporates" },
      { title: "SRO Compliance Officer", responsibilities: "Non-bank AML duties, SRO audit readiness", employers: "Financial intermediaries" },
    ],
  },

  "Hong Kong": {
    phases: [
      { step: "CDD at onboarding", detail: "AMLO 2012 CDD — banks (HKMA) + securities (SFC) regimes; UBO verification.", timing: "Before account" },
      { step: "Ongoing monitoring", detail: "Transaction monitoring, sanctions screening (UN + local lists), PEP handling.", timing: "Continuous" },
      { step: "STR to JFIU", detail: "Suspicious transaction reports to Joint Financial Intelligence Unit (Customs & Excise).", timing: "Prompt filing — no tipping off" },
      { step: "HKMA / SFC supervision", detail: "HKMA on-site examinations for banks; SFC for securities firms.", timing: "Risk-based exam cycles" },
      { step: "Enforcement", detail: "AMLO criminal offences + disciplinary action by HKMA/SFC.", timing: "Case-driven" },
    ],
    bodies: [
      { name: "JFIU", role: "STR receipt & analysis (within Customs & Excise Dept)", timing: "Prompt filing; no tipping-off" },
      { name: "HKMA", role: "Banking supervision incl. AML examinations", timing: "On-site exams, risk-based" },
      { name: "SFC", role: "Securities/ futures AML supervision", timing: "Thematic inspections" },
      { name: "Police / DOJ", role: "Investigation & prosecution under AMLO/DTROP", timing: "Case-driven" },
    ],
    employers: [
      "HSBC, BOC HK & local banks",
      "SFC-licensed brokers & fund houses",
      "Money changers & remitters",
      "Insurance brokers",
      "Trust & fiduciary cos",
      "Law firms",
    ],
    roles: [
      { title: "AML Analyst", responsibilities: "Alert review, STR drafting support, CDD refresh", employers: "Banks, brokers" },
      { title: "MLRO", responsibilities: "AMLO accountability, JFIU liaison, board reporting", employers: "AMLO-regulated firms" },
      { title: "Sanctions Officer", responsibilities: "UN/local list screening, freeze handling", employers: "Banks, corporates" },
      { title: "SFC-facing Compliance Officer", responsibilities: "Securities AML rules, SFC exam readiness", employers: "Brokerages, fund managers" },
    ],
  },
};

export function getJurisdictionProfile(country: string): JurisdictionProfile | null {
  return JURISDICTION_PROFILES[country] ?? null;
}

/* ------------------------------------------------------------------ */
/* Role-discipline deep dives — same shape as jurisdiction profiles    */
/* ------------------------------------------------------------------ */

export const ROLE_PROFILES: Record<string, JurisdictionProfile> = {
  "aml-analyst": {
    phases: [
      { step: "Alert generation", detail: "TM scenarios fire on threshold proximity, velocity, structuring, dormant-reactivation and mule patterns.", timing: "Daily rule batches" },
      { step: "L1 triage", detail: "Analyst dispositions each alert — true positive, false positive or needs L2 — with documented reasoning.", timing: "Internal SLA, typically 1–3 days" },
      { step: "L2 investigation", detail: "Deeper workup: customer profile, counterparty graph, source-of-funds, typology match.", timing: "Days to weeks" },
      { step: "SAR/STR decision", detail: "If suspicion remains, a suspicious activity report is drafted — five Ws, no tipping-off.", timing: "US: 30 days · India: 7 days · UK: prompt" },
      { step: "Quality & exam", detail: "QA samples dispositions; regulators test the program via FFIEC/PRA-FCA/MAS exams.", timing: "Continuous QA + exam cycles" },
    ],
    bodies: [
      { name: "FATF", role: "Global standard-setter — 40 Recommendations every national regime implements", timing: "Mutual evaluations every ~5–10 yrs per country" },
      { name: "National FIUs", role: "Receive STRs/SARs — FinCEN, FIU-IND, UKFIU, goAML national units", timing: "National filing deadlines apply" },
      { name: "Prudential supervisors", role: "FFIEC agencies, PRA/FCA, RBI, MAS — examine bank AML programs", timing: "Risk-based exam cycles" },
      { name: "Egmont Group", role: "FIU-to-FIU secure information exchange network", timing: "Ongoing analytical support" },
    ],
    employers: [
      "Banks (all tiers)",
      "NBFCs & fintechs",
      "Payment companies & MSBs",
      "Insurance & capital markets",
      "Big-4 & specialist consultancies",
    ],
    roles: [
      { title: "AML Analyst L1", responsibilities: "Alert disposition, basic CDD checks, case documentation", employers: "Banks, fintechs" },
      { title: "Senior AML Analyst L2", responsibilities: "Complex investigations, SAR drafting, typology expertise", employers: "Banks, MSBs" },
      { title: "QA Analyst", responsibilities: "Samples L1/L2 work, calibration sessions, audit support", employers: "Banks, consultancies" },
      { title: "AML Team Lead", responsibilities: "Workload management, escalations, MLRO interface", employers: "Mid-size FIs" },
    ],
  },
  "fraud-analyst": {
    phases: [
      { step: "Detection signals", detail: "Fraud rules + ML models flag APP scams, account takeover, synthetic ID, mule activity.", timing: "Real-time to daily" },
      { step: "Case investigation", detail: "Device/IP analysis, transaction tracing, victim/interview context, mule mapping.", timing: "Hours–days for hot cases" },
      { step: "Containment", detail: "Block accounts/cards, freeze proceeds, notify victims, file charges where applicable.", timing: "Immediate for fraud" },
      { step: "Recovery & reporting", detail: "Chargeback/recovery workflows, law-enforcement referral, SAR/STR where laundering suspected.", timing: "Case-dependent" },
      { step: "Feedback loop", detail: "Fraud outcomes tune detection rules; AML gets laundering referrals from fraud cases.", timing: "Continuous" },
    ],
    bodies: [
      { name: "FATF", role: "Fraud-as-predicate-offence lens — mule accounts and scam proceeds are laundering typologies", timing: "Recommendations + typology reports" },
      { name: "National cyber/FIU units", role: "Receive fraud + laundering reports; action scam infrastructure", timing: "National regimes" },
      { name: "Law enforcement", role: "Investigate organised fraud, freeze mule proceeds, prosecute", timing: "Case-driven" },
      { name: "Card networks / regulators", role: "Visa/MC fraud rules; FCA/PRA treat fraud control as conduct risk", timing: "Scheme rules + exams" },
    ],
    employers: [
      "Banks' fraud ops",
      "Payment & card processors",
      "E-commerce & marketplace platforms",
      "Telecom & digital wallets",
      "Fraud consultancies & vendors",
    ],
    roles: [
      { title: "Fraud Analyst", responsibilities: "Alert review, scam-pattern recognition, victim-impact assessment", employers: "Banks, payments" },
      { title: "Fraud Investigator", responsibilities: "Deep casework — mule chains, device forensics, evidence packs", employers: "Banks, platforms" },
      { title: "Fraud Risk Analyst", responsibilities: "Rule/model tuning, false-positive management, control design", employers: "2nd line, consultancies" },
      { title: "AML-Fraud Liaison", responsibilities: "Converts fraud findings into SAR/STR filings; mule-network mapping", employers: "Large FIs" },
    ],
  },
  "sanctions-specialist": {
    phases: [
      { step: "List maintenance", detail: "OFAC SDN, UN, EU, UK OFSI, SECO lists ingested and kept current.", timing: "Continuous updates" },
      { step: "Screening", detail: "Every customer, counterparty and payment screened pre- and post-transaction.", timing: "Real-time / batch" },
      { step: "Match adjudication", detail: "Fuzzy hits reviewed — true match vs false positive; fuzzy-name and alias logic.", timing: "Same-day for payments" },
      { step: "True-match escalation", detail: "Freeze/block per regime rules; file blocking reports; MLRO notified.", timing: "OFAC blocking: 10 business days" },
      { step: "Ownership probing", detail: "UBO look-through — 50%+ ownership/control tests defeat list evasion.", timing: "Per case" },
    ],
    bodies: [
      { name: "OFAC (US)", role: "SDN/SSI lists + strict-liability enforcement", timing: "Blocking reports within 10 business days" },
      { name: "OFSI (UK)", role: "UK sanctions + strict civil liability", timing: "Report frozen assets promptly" },
      { name: "UN Security Council", role: "ISIL/Al-Qaida + country sanctions regimes", timing: "Consolidated list updates" },
      { name: "EU / national authorities", role: "EU consolidated list; member-state implementations", timing: "Regulation-driven" },
      { name: "SECO (CH) / others", role: "Swiss + sectoral lists (export, proliferation)", timing: "Ordonnance updates" },
    ],
    employers: [
      "Global banks & MSBs",
      "Shipping & logistics",
      "Commodities & trade firms",
      "Crypto VASPs",
      "Law firms & consultancies",
    ],
    roles: [
      { title: "Sanctions Analyst", responsibilities: "Match review, true/false adjudication, blocking reports", employers: "Banks, VASPs" },
      { title: "Sanctions Officer/MLRO-delegate", responsibilities: "Program ownership, list-change impact, regulator exams", employers: "FIs" },
      { title: "Ownership Research Analyst", responsibilities: "UBO/PSC graph building, evasion-pattern detection", employers: "Consultancies, corporates" },
      { title: "Trade Sanctions Specialist", responsibilities: "End-use/end-user checks, export-control linkage", employers: "Manufacturers, logistics" },
    ],
  },
  "crypto-compliance": {
    phases: [
      { step: "VASP onboarding", detail: "Exchange/custodian verifies users — KYC tiering, source-of-wealth for high risk.", timing: "Before trading" },
      { step: "Chain monitoring", detail: "Every deposit/withdrawal screened vs sanctions, mixers, darknet, scam clusters.", timing: "Real-time on-chain" },
      { step: "Travel Rule", detail: "Originator/beneficiary data exchanged for transfers above thresholds.", timing: "Per transfer (EU: all; US: ≥$3k)" },
      { step: "SAR/STR filing", detail: "Crypto SARs cite tx hashes, cluster attribution and exposure %.", timing: "US 30 days · India 7 days" },
      { step: "Regulator interface", detail: "FinCEN MSB rules, EU MiCA/CASP, India FIU VDA guidance, MAS PS Act.", timing: "License + exam regimes" },
    ],
    bodies: [
      { name: "FATF", role: "Virtual-Asset Standards — Recommendation 15 Travel Rule origin", timing: "Standards + mutual evaluations" },
      { name: "FinCEN (US)", role: "MSB registration + SAR/CTR for VASPs", timing: "SAR 30 days" },
      { name: "EU (MiCA)", role: "CASP licensing + AMLD6 obligations", timing: "License conditions + national FIUs" },
      { name: "FIU-IND & other FIUs", role: "VDA guidance — India requires STRs on virtual digital assets", timing: "National deadlines" },
      { name: "Chain analytics vendors", role: "Chainalysis / Elliptic / TRM — cluster attribution feeding filings", timing: "Real-time screening" },
    ],
    employers: [
      "Crypto exchanges & custodians",
      "Fintechs adding crypto",
      "Payment firms with VASP exposure",
      "Consultancies & law firms",
      "RegTech / chain-analytics vendors",
    ],
    roles: [
      { title: "Crypto Compliance Analyst", responsibilities: "On-chain alert review, Travel Rule data, VASP CDD", employers: "Exchanges, custodians" },
      { title: "VASP MLRO", responsibilities: "MSB/CASP program ownership, FinCEN/EU FIU liaison", employers: "Licensed VASPs" },
      { title: "Blockchain Intelligence Analyst", responsibilities: "Cluster tracing, mixer exposure, SAR evidence packs", employers: "Exchanges, investigations" },
      { title: "Travel Rule Operations", responsibilities: "Originator/beneficiary data exchange, counterparty VASP checks", employers: "VASPs, payment firms" },
    ],
  },
  "fiu-intelligence": {
    phases: [
      { step: "Collection", detail: "STRs/SARs + 314(a) requests + open-source intelligence feed the FIU.", timing: "Continuous intake" },
      { step: "Analysis", detail: "Analysts connect transactions across reports — networks, typologies, jurisdictions.", timing: "Case queues, days–weeks" },
      { step: "Dissemination", detail: "Intelligence packages go to law enforcement, supervisors, foreign FIUs (Egmont).", timing: "Per priority" },
      { step: "Investigation support", detail: "FIU answers LE requests; financial evidence shapes prosecutions.", timing: "Request-driven" },
      { step: "Feedback & typologies", detail: "Outcomes feed typology reports (FATF, national) improving detection.", timing: "Periodic" },
    ],
    bodies: [
      { name: "Egmont Group", role: "Secure FIU-to-FIU exchange — the global intelligence network", timing: "Ongoing" },
      { name: "FATF", role: "Typology reports + mutual evaluations shaping FIU methods", timing: "Periodic" },
      { name: "National LE agencies", role: "Receive FIU intelligence — ED, FBI, NCA, AFP", timing: "Case-driven" },
      { name: "Supervisors", role: "FIU shares AML weaknesses back to regulators for exam focus", timing: "Periodic" },
    ],
    employers: [
      "National FIUs (FIU-IND, UKFIU, FinCEN-adjacent units)",
      "Law-enforcement financial units",
      "Intelligence agencies",
      "Think tanks & academic institutes",
      "Consultancies serving FIUs",
    ],
    roles: [
      { title: "Financial Intelligence Analyst", responsibilities: "STR analysis, network mapping, intelligence writing", employers: "FIUs, LE" },
      { title: "FIU Case Manager", responsibilities: "Queue management, prioritisation, inter-agency liaison", employers: "National FIUs" },
      { title: "Financial Investigator (LE)", responsibilities: "Proceeds tracing, asset recovery, prosecution support", employers: "ED, FBI, NCA" },
      { title: "Typology Researcher", responsibilities: "Methodology reports, detection-pattern research", employers: "FIUs, FATF-style bodies" },
    ],
  },
  "us-regulatory-frameworks": {
    phases: [
      { step: "BSA program pillars", detail: "Internal controls, independent testing, BSA Officer, training, CDD — the five pillars examiners grade.", timing: "Continuous program" },
      { step: "CTR aggregation", detail: "Cash >$10k aggregated per customer per day — structuring is itself a violation.", timing: "Daily filing" },
      { step: "SAR lifecycle", detail: "Detection → investigation → decision → filing → continuing SARs for ongoing activity.", timing: "Within 30 days of detection" },
      { step: "OFAC screening", detail: "SDN/SSI/sectoral lists; blocking + rejected-transaction reports.", timing: "Real-time; blocking in 10 business days" },
      { step: "FFIEC examination", detail: "BSA/AML exam manual — scope, testing, findings, MRAs.", timing: "Multi-year cycles" },
    ],
    bodies: [
      { name: "FinCEN", role: "SAR/CTR repository, 314(a)/(b), MSB enforcement", timing: "30-day SARs; 314(b) sharing" },
      { name: "FFIEC agencies", role: "Interagency exam manual for banks", timing: "Exam cycles + MRAs" },
      { name: "OFAC", role: "Sanctions programs + strict-liability penalties", timing: "Blocking reports 10 business days" },
      { name: "State regulators", role: "Money transmitters, lenders, non-bank licensees", timing: "State exam cycles" },
    ],
    employers: [
      "US banks & credit unions",
      "MSBs & money transmitters",
      "Fintechs & neobanks",
      "Crypto MSBs",
      "Law firms & consultants",
    ],
    roles: [
      { title: "BSA Officer", responsibilities: "Program owner — pillars, board reporting, examiner liaison", employers: "Banks, MSBs" },
      { title: "BSA Analyst", responsibilities: "Alert work, SAR support, CTR aggregation checks", employers: "FIs" },
      { title: "OFAC Analyst", responsibilities: "SDN screening, true-match work, blocking reports", employers: "FIs, VASPs" },
      { title: "BSA Auditor", responsibilities: "Independent testing of the five pillars", employers: "3rd line, consultancies" },
    ],
  },
  "trade-finance-compliance": {
    phases: [
      { step: "Document review", detail: "LCs, invoices, B/Ls checked for consistency — TBML hides in documentary mismatches.", timing: "Per transaction" },
      { step: "Over/under-invoicing", detail: "Price manipulation moves value without goods moving proportionally.", timing: "Per transaction" },
      { step: "Multiple invoicing", detail: "Same goods invoiced repeatedly — a classic TBML layering technique.", timing: "Per transaction" },
      { step: "Ghost shipping", detail: "Fictitious shipments generate clean-looking trade flows and payments.", timing: "Per transaction" },
      { step: "SAR/STR filing", detail: "Trade SARs document the documentary trail — invoices, routes, counterparties.", timing: "National deadlines" },
    ],
    bodies: [
      { name: "FATF", role: "Trade-based money laundering typology reports", timing: "Periodic" },
      { name: "FIUs", role: "Receive TBML-linked STRs; cross-border trade intel sharing", timing: "National deadlines" },
      { name: "Export-control bodies", role: "Sanctions overlap — dual-use goods, embargoed destinations", timing: "License regimes" },
      { name: "Correspondent-banking supervisors", role: "FFIEC/ Basel corridor risk expectations", timing: "Exam cycles" },
    ],
    employers: [
      "Correspondent banks",
      "Trade-finance ops teams",
      "Commodities traders",
      "Logistics & freight forwarders",
      "Documentary-credit consultancies",
    ],
    roles: [
      { title: "Trade Finance Analyst", responsibilities: "LC/document review, discrepancy flagging, client advisory", employers: "Banks" },
      { title: "TBML Investigator", responsibilities: "Invoice-route analysis, over/under-invoicing detection", employers: "Banks, FIUs" },
      { title: "Correspondent Banking Manager", responsibilities: "Nested-corridor risk, respondent due diligence", employers: "Global banks" },
      { title: "Trade Compliance Officer", responsibilities: "Export controls + AML overlap, sanctions end-use checks", employers: "Manufacturers, logistics" },
    ],
  },
  "fincrime-technology": {
    phases: [
      { step: "Requirements translation", detail: "Compliance needs ('detect structuring', 'monitor high-risk') become testable technical requirements.", timing: "Discovery & design" },
      { step: "Build", detail: "Python services, SQL models, cloud pipelines, integrations with TM/case/core systems.", timing: "Sprints to months" },
      { step: "Test & validate", detail: "Unit/contract/golden-file tests plus model validation under SR 11-7-style MRM.", timing: "Pre-production" },
      { step: "Deploy & stabilize", detail: "CI/CD with change control, hypercare monitoring, business-outcome sign-off.", timing: "Go-live + weeks after" },
      { step: "Operate & govern", detail: "Reconciliation, drift/performance monitoring, audit evidence, RAID ownership.", timing: "Continuous" },
    ],
    bodies: [
      { name: "Prudential regulators", role: "SR 11-7/OCC model risk, operational resilience, third-party risk — Fed, OCC, PRA/FCA, RBI", timing: "Exam cycles" },
      { name: "AML regulators", role: "FinCEN, FIU-IND, national FIUs — control effectiveness and timeliness evidence", timing: "National deadlines + exams" },
      { name: "Privacy regulators", role: "GDPR DPAs, state privacy laws — data minimisation, residency, breach duties", timing: "Regulation-driven" },
      { name: "Standards bodies", role: "Basel model-risk principles, FATF tech guidance, ACAMS/industry practice", timing: "Periodic guidance" },
    ],
    employers: [
      "Big-4 & specialist consultancies (EY, Deloitte, Accenture)",
      "Banks' technology & data teams",
      "Regtech vendors (Actimize, SAS, Featurespace, Unit21)",
      "Fintechs & payments firms",
      "Managed-service providers",
    ],
    roles: [
      { title: "FinCrime Technology Consultant", responsibilities: "Requirements-to-delivery ownership across Python, SQL, cloud, AI", employers: "Consultancies" },
      { title: "AML Platform Engineer", responsibilities: "Builds pipelines, integrations and tooling around TM/case systems", employers: "Banks, vendors" },
      { title: "Data & AI Delivery Lead", responsibilities: "Leads multidisciplinary teams; owns RAID, estimation, go-live", employers: "Consultancies, large FIs" },
      { title: "Model Risk / AI Governance Analyst", responsibilities: "Validates and monitors fincrime ML/GenAI systems", employers: "Banks, vendors" },
    ],
  },
};

export function getRoleProfile(slug: string): JurisdictionProfile | null {
  return ROLE_PROFILES[slug] ?? null;
}
