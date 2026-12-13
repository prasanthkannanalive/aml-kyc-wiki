/** goAML Lab — file a mock STR in the goAML format used by India (FIU-IND),
 *  UAE (goAML UAE) and other Egmont jurisdictions. One guided scenario,
 *  deterministic rubric scoring, model answer reveal. */

export interface GoAmlScenario {
  id: string;
  jurisdiction: string;
  regulator: string;
  deadlineDays: number;
  caseRef: string;
  brief: string;
  facts: string[];
  /** fields the filing must capture */
  requiredFields: { key: string; label: string }[];
  /** narrative rubric — each item = points, keyword hints */
  narrativeChecks: { label: string; points: number; hints: string[] }[];
  modelNarrative: string;
  traps: string[];
}

export const GOAML_SCENARIOS: GoAmlScenario[] = [
  {
    id: "india-str-001",
    jurisdiction: "India",
    regulator: "FIU-IND via goAML",
    deadlineDays: 7,
    caseRef: "STR/2026/0142",
    brief:
      "A current account at your bank shows a classic funnel pattern. File the Suspicious Transaction Report in goAML format — every field an FIU analyst will check.",
    facts: [
      "Account holder: Sharma Textiles, a declared textile trader (CIF KYC on file, 4 yrs)",
      "Between 04–11 Mar: 14 cash deposits of ₹8.5–9.8 lakh each (all below the ₹10 lakh CTR threshold), totalling ≈ ₹1.32 crore",
      "Within 24–48h of each deposit cluster, near-equal sums moved out via RTGS to 6 different Mumbai-based shell companies",
      "No matching trade invoices or inventory purchases to explain the cash inflow",
      "Account is 3 weeks old in its current high-velocity form; earlier activity was modest",
    ],
    requiredFields: [
      { key: "entity", label: "Reporting entity (bank name + branch)" },
      { key: "account", label: "Account/CIF identifier of the subject" },
      { key: "activityType", label: "Suspicious activity type" },
      { key: "period", label: "Transaction period (from–to dates)" },
      { key: "amount", label: "Total suspicious amount" },
      { key: "subject", label: "Subject details (name, type, relationship)" },
      { key: "narrative", label: "Narrative of suspicious activity" },
    ],
    narrativeChecks: [
      {
        label: "States who — account holder identity and declared business",
        points: 15,
        hints: ["sharma", "textile", "account holder", "declared"],
      },
      {
        label: "States what — the structuring pattern and amounts",
        points: 20,
        hints: ["structur", "cash deposit", "below", "threshold", "10 lakh", "₹"],
      },
      {
        label: "States when — the transaction period",
        points: 10,
        hints: ["mar", "march", "04", "11", "between", "period"],
      },
      {
        label: "States where the funds went — counterparties/destination",
        points: 15,
        hints: ["rtgs", "outward", "transfer", "shell", "mumbai", "counterpart", "companies"],
      },
      {
        label: "Explains why it is suspicious — mismatch with declared business",
        points: 20,
        hints: ["no matching", "invoice", "unexplained", "does not", "not consistent", "suspicious", "mismatch"],
      },
      {
        label: "Recommends action — escalation/conclusion",
        points: 10,
        hints: ["recommend", "escalat", "sar", "str", "file", "investig"],
      },
      {
        label: "Narrative is substantive (50+ words)",
        points: 10,
        hints: [],
      },
    ],
    modelNarrative:
      "Between 4 and 11 March 2026, account CIF-88214 held by Sharma Textiles received 14 cash deposits totalling approximately ₹1.32 crore, each individually below the ₹10 lakh cash-transaction reporting threshold — a structuring pattern. The declared business is textile trading; no matching invoices or inventory activity explains cash inflows of this scale. Within 24–48 hours of each deposit cluster, near-equal sums were transferred outward via RTGS to six Mumbai-based shell companies. Activity is inconsistent with the declared business and suggests layering through a funnel account. Recommend filing this STR to FIU-IND and escalating for EDD on the counterparties.",
    traps: [
      "Don't file a CTR instead — CTRs report the cash; the structuring pattern is what makes it suspicious",
      "Don't omit counterparties — FIU analysts need the outward flow destinations",
      "Don't speculate on guilt — state facts and why they are inconsistent with the declared profile",
      "goAML STRs in India carry a 7-day filing window from suspicion formation",
    ],
  },
];

export const GOAML_FIELD_KEYS = [
  "entity",
  "account",
  "activityType",
  "period",
  "amount",
  "subject",
  "narrative",
] as const;
