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
