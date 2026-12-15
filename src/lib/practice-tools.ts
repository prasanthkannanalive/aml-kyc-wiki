// Shared catalogue of hands-on tools/labs — used by the playground explorer
// and the /practice page's "Practice" tab.

export interface PracticeTool {
  href: string;
  title: string;
  tag: string;
  desc: string;
}

export const PRACTICE_TOOLS: PracticeTool[] = [
  {
    href: "/practice",
    title: "Animated Lifecycle Sessions",
    tag: "Watch + exam",
    desc: "Follow a transaction through onboarding → screening → monitoring → filing, step by step — then test yourself.",
  },
  {
    href: "/practice?tab=shift",
    title: "Analyst Shift Sim",
    tag: "Timed case work",
    desc: "Work a TM alert queue like the ops desk — pull 6-month statements, flag suspicious activity, link parties, attach proof and disposition before the SLA.",
  },
  {
    href: "/sandbox",
    title: "Alert Sandbox",
    tag: "TM triage",
    desc: "Work a queue of transaction-monitoring alerts and file your dispositions.",
  },
  {
    href: "/labs",
    title: "Transaction Data Lab",
    tag: "Rule tuning",
    desc: "Build detection rules and run them against a synthetic ledger with planted typologies.",
  },
  {
    href: "/exams",
    title: "Mock Exam Simulator",
    tag: "Timed assessment",
    desc: "15-minute randomized papers across all courses with per-module breakdowns.",
  },
  {
    href: "/review",
    title: "Daily Review",
    tag: "Spaced repetition",
    desc: "Ten questions a day from every course — keep the forgetting curve at bay.",
  },
  {
    href: "/tools",
    title: "Analyst Tools",
    tag: "Calculators",
    desc: "CDD risk calculator, UBO calculator, SAR deadline timer, Travel Rule checker and more.",
  },
  {
    href: "/job-simulation",
    title: "Job Simulation",
    tag: "Roleplay shift",
    desc: "Live an analyst's shift — triage, EDD, SAR drafting — with scored decisions.",
  },
  {
    href: "/arcade",
    title: "AML Arcade",
    tag: "Daily games",
    desc: "Typology sorting, word puzzles, timed recognition and more — streaks included.",
  },
  {
    href: "/stack",
    title: "Compliance Stack",
    tag: "Vendor landscape",
    desc: "Guided console walkthrough, hop explorer and DeFi flow graph of real platforms.",
  },
  {
    href: "/sar-writer",
    title: "SAR Writing Practice",
    tag: "Field craft",
    desc: "Draft suspicious-activity narratives from real case briefs — fact-coverage scoring + model answers.",
  },
  {
    href: "/doc-spotter",
    title: "Document Red-Flag Spotter",
    tag: "Field craft",
    desc: "Spot planted issues in realistic LC, KYB, Travel Rule and SAR documents — among decoys.",
  },
  {
    href: "/filing",
    title: "Filing Walkthroughs",
    tag: "Field craft",
    desc: "How SARs/STRs are actually filed — US BSA, UK DAML, goAML, FINTRAC, FIU-IND, STRO.",
  },
  {
    href: "/tm-console",
    title: "US TM Console",
    tag: "Alert queue",
    desc: "Disposition 15 real-regime alerts — US FinCEN, UK POCA and EU goAML — with SAR clock and AI grading.",
  },
  {
    href: "/tm-console/cases",
    title: "Correlation Lab",
    tag: "Case files",
    desc: "Decide which alerts in the queue are the same underlying scheme — the senior-analyst skill.",
  },
  {
    href: "/lookback",
    title: "Lookback Review Lab",
    tag: "Big 4 / consulting",
    desc: "Re-review closed alerts and opine on prior dispositions — missed SARs, over-filing, doc gaps.",
  },
  {
    href: "/examiner",
    title: "Examiner Findings Lab",
    tag: "Regulator practice",
    desc: "Find the reportable findings in TM-program evidence — and reject the plausible decoys.",
  },
  {
    href: "/structure-lab",
    title: "UBO Lab",
    tag: "KYB practice",
    desc: "Unwrap ownership trees — find beneficial owners, compute indirect stakes, spot nominees and 50%-rule aggregation.",
  },
  {
    href: "/risk-lab",
    title: "Risk Rating Lab",
    tag: "RBA practice",
    desc: "Band customer profiles Low/Medium/High — PEPs, VASPs, vulnerable customers — and pick the proportionate control.",
  },
  {
    href: "/capstone",
    title: "Capstone Case File",
    tag: "Full investigation",
    desc: "One case end-to-end — KYC review, alert triage, SAR narrative, examiner Q&A. Every skill compounding.",
  },
  {
    href: "/osint-lab",
    title: "OSINT & Adverse Media Lab",
    tag: "Investigation",
    desc: "Triage screening hits — material risk vs namesake noise vs needs-verification.",
  },
  {
    href: "/crypto-trace",
    title: "Crypto Trace Lab",
    tag: "Blockchain investigation",
    desc: "Follow stolen funds across 100 scenarios and five chains — TXID anchors, clustering, mixers and exchange choke points.",
  },
  {
    href: "/rfi-lab",
    title: "RFI & Production-Order Lab",
    tag: "Investigation writing",
    desc: "Draft RFIs, subpoena responses and FIU replies — graded on legal element coverage.",
  },
  {
    href: "/pipeline-lab",
    title: "Pipeline Spot-the-Bug Lab",
    tag: "Fincrime tech",
    desc: "Review AML pipelines and AI components — find the real defects among the nitpicks.",
  },
];
