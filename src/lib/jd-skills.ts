// JD keyword → site resource map for the gap analyzer. Keyword matching is
// deliberately transparent: each entry lists the terms we scan for and where
// to practise them. Honest version — no AI, just coverage you can verify.

export interface JdSkill {
  id: string;
  label: string;
  /** lowercase substrings/words that mark this skill in a JD */
  keywords: string[];
  href: string;
  cta: string;
  /** what good looks like in one line */
  note: string;
}

export const JD_SKILLS: JdSkill[] = [
  {
    id: "sql-alerts",
    label: "SQL & alert triage",
    keywords: ["sql", "query", "queries", "database", "alert queue", "alert investigation", "alert review", "alert disposition", "case management system", "misys", "fis", "aml analytics", "l2 alert", "level 2 alert", "tier 2", "tier-2"],
    href: "/sql/ide",
    cta: "Practice alert queries in the SQL IDE",
    note: "JDs increasingly list SQL — the IDE has guided lessons on real alert tables.",
  },
  {
    id: "sar-narrative",
    label: "SAR/STR drafting",
    keywords: ["sar", "str", "suspicious activity report", "suspicious transaction report", "narrative", "filing", "fiu", "fincen", "regulatory reporting", "sar escalation", "str escalation", "escalation"],
    href: "/sar-writer",
    cta: "Draft a SAR narrative",
    note: "The hardest interview test — practice the Who/What/When/Where/Why/How structure.",
  },
  {
    id: "kyc-cdd",
    label: "KYC / CDD / EDD",
    keywords: ["kyc", "know your customer", "cdd", "customer due diligence", "edd", "enhanced due diligence", "onboarding", "remediation", "ubo", "beneficial owner", "periodic review", "customer risk", "risk rating", "risk assessment", "risk score", "risk-based approach"],
    href: "/courses/kyc-cdd-tm-analyst",
    cta: "KYC/CDD certification course",
    note: "Core screening + onboarding craft — CDD vs EDD triggers and UBO tracing.",
  },
  {
    id: "sanctions",
    label: "Sanctions & screening",
    keywords: ["sanctions", "ofac", "pep", "politically exposed", "watchlist", "adverse media", "screening", "sdn", "false positive", "true match"],
    href: "/courses/sanctions-screening",
    cta: "Sanctions screening course",
    note: "Watchlist/PEP/adverse-media alert resolution — the Barclays FCS wheelhouse.",
  },
  {
    id: "tm-typologies",
    label: "Transaction monitoring & typologies",
    keywords: ["transaction monitoring", "typology", "typologies", "monitoring", "threshold", "velocity", "structuring", "smurfing", "alert tuning", "model", "red flag", "red flags", "aml transaction monitoring", "transaction monitoring analyst"],
    href: "/typologies",
    cta: "Typologies cheat sheet + TM labs",
    note: "Know placement/layering/integration cold — examiners probe this directly.",
  },
  {
    id: "crypto-vasp",
    label: "Crypto / VASP / blockchain",
    keywords: ["crypto", "vasp", "blockchain", "virtual asset", "travel rule", "fatf", "mixers", "wallet", "chainalysis", "trm", "elliptic", "on-chain", "kyc crypto", "crypto transaction monitoring", "blockchain investigation", "crypto investigation", "chain analysis"],
    href: "/sql",
    cta: "On-chain scenarios + Reactor bench",
    note: "Fastest-growing niche — Travel Rule plus chain-analytics tool fluency.",
  },
  {
    id: "fraud",
    label: "Fraud operations",
    keywords: ["fraud", "dispute", "chargeback", "app fraud", "account takeover", "mule", "first-party fraud", "bec"],
    href: "/sandbox",
    cta: "Free alert sandbox drill",
    note: "Fraud alert review overlaps AML — the sandbox is free to try.",
  },
  {
    id: "case-ops",
    label: "Case ops & SLA queues",
    keywords: ["case management", "sla", "queue", "escalation", "fiu intake", "triage", "prioritisation", "prioritization", "aging"],
    href: "/job-simulation",
    cta: "Job simulation — analyst shift",
    note: "FIU intake and SLA discipline — exactly what Corpay/Genpact JDs describe.",
  },
  {
    id: "regulatory",
    label: "Regulatory & filing",
    keywords: ["regulatory", "compliance", "policy", "rbi", "sebi", "fiu-ind", "audit", "exam", "reporting", "governance"],
    href: "/filing",
    cta: "Filing guides by jurisdiction",
    note: "Know the filing regimes — SAR vs STR vs goAML vs FINTRAC.",
  },
  {
    id: "certs",
    label: "Certifications",
    keywords: ["nism", "iibf", "cams", "acams", "ica", "certification", "certified", "cfe", "cisa"],
    href: "/cert-mocks",
    cta: "Certification mocks — real exam format",
    note: "NISM-XXIV and IIBF are the India-standard signals; CAMS for global roles.",
  },
  {
    id: "tm-platforms",
    label: "TMS platforms & vendor tools",
    keywords: ["actimize", "mantas", "oracle mantas", "nice actimize", "nice systems", "fircosoft", "verafin", "quantexa", "unit21", "featurespace", "feedzai", "sas aml", "oracle fccm", "tms", "ftran", "netreveal", "case manager", "alert queue platform", "aml platform"],
    href: "/stack",
    cta: "Compliance stack browser — every platform",
    note: "JDs name the queue software — know what Actimize, Mantas, Verafin and Unit21 actually do.",
  },
  {
    id: "risk-rating",
    label: "Customer risk rating",
    keywords: ["customer risk rating", "customer risk assessment", "customer risk score", "risk banding", "low medium high risk", "inherent risk", "residual risk"],
    href: "/risk-lab",
    cta: "Calibrate risk ratings in the Risk Lab",
    note: "Over-rating burns EDD capacity, under-rating is a finding — examiners probe the methodology.",
  },
  {
    id: "fc-investigations",
    label: "Financial crime investigations",
    keywords: ["financial crime", "money laundering investigation", "investigation", "investigations", "case investigation", "funds tracing", "tracing funds", "money trail"],
    href: "/lookback",
    cta: "Work a retrospective investigation",
    note: "The lookback lab re-works closed alerts the way a Big 4 engagement does.",
  },
  {
    id: "interview",
    label: "Interview readiness",
    keywords: ["interview", "communication", "stakeholder", "presentation", "english", "written", "documentation"],
    href: "/interview-prep",
    cta: "AML/KYC interview question bank",
    note: "Behavioural + technical rounds — the bank covers both.",
  },
];

export interface JdMatch {
  skill: JdSkill;
  /** which JD keywords actually matched */
  hits: string[];
}

export function analyzeJd(text: string): { matches: JdMatch[]; coverage: number } {
  const hay = ` ${text.toLowerCase().replace(/[^a-z0-9\s]/g, " ")} `;
  const matches: JdMatch[] = [];
  for (const skill of JD_SKILLS) {
    const hits = skill.keywords.filter((k) =>
      k.includes(" ") ? hay.includes(` ${k} `) : hay.includes(k)
    );
    if (hits.length) matches.push({ skill, hits });
  }
  // coverage = how many of the detected skill areas you can drill here
  return { matches, coverage: matches.length };
}
