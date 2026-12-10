// Corporate Structure & UBO Lab — the KYB skill: unwrap ownership trees,
// apply the beneficial-ownership threshold, spot nominees/trusts/circular
// structures, and aggregate holdings under the sanctions 50% rule.
// Exercises are scored on the exam-correct answer; debriefs explain the
// ownership math and the FATF R.10 / OFAC 50% logic.

export type StructKind = "entity" | "person" | "trust" | "nominee";

export interface StructNode {
  id: string;
  name: string;
  kind: StructKind;
  /** % of the parent held by this node (omit on the root) */
  pct?: number;
  /** red-flag / context note shown under the name */
  note?: string;
  children?: StructNode[];
}

export type StructQuestion =
  | {
      type: "ubo";
      /** persons who are UBOs under the stated threshold */
      answerIds: string[];
      prompt: string;
    }
  | {
      type: "pct";
      /** node id whose indirect stake in the root we ask for */
      targetId: string;
      /** correct indirect % of the root */
      answer: number;
      prompt: string;
    }
  | {
      type: "action";
      answer: string;
      options: string[];
      prompt: string;
    };

export interface StructureExercise {
  id: string;
  title: string;
  context: string;
  threshold: number;
  root: StructNode;
  question: StructQuestion;
  explanation: string;
}

export const STRUCTURE_EXERCISES: StructureExercise[] = [
  {
    id: "st-01",
    title: "Two-layer trading company",
    context:
      "Onboarding a UK commodity trader. Two holding layers sit between the operating company and the individuals. UBO threshold: 25%.",
    threshold: 25,
    root: {
      id: "opco",
      name: "Meridian Trading Ltd",
      kind: "entity",
      children: [
        {
          id: "holdco",
          name: "Atlas Holdings BV",
          kind: "entity",
          pct: 100,
          children: [
            {
              id: "p1",
              name: "Daniel Okafor",
              kind: "person",
              pct: 60,
              note: "Dutch national — director since 2019",
            },
            {
              id: "p2",
              name: "Sofia Lindqvist",
              kind: "person",
              pct: 40,
            },
          ],
        },
      ],
    },
    question: {
      type: "ubo",
      prompt: "Select every individual who is a beneficial owner of Meridian Trading Ltd.",
      answerIds: ["p1", "p2"],
    },
    explanation:
      "Both individuals look through both layers: Okafor holds 60% × 100% = 60% indirect, Lindqvist 40%. Both clear 25%. The BV is transparent for UBO purposes — nationality doesn't matter for ownership, only control.",
  },
  {
    id: "st-02",
    title: "The minority partner problem",
    context:
      "A Singapore fund vehicle. Threshold 25% — but your firm's policy applies 10% for investment structures. Which threshold governs the UBO set?",
    threshold: 10,
    root: {
      id: "fund",
      name: "Straits Capital Fund III",
      kind: "entity",
      children: [
        {
          id: "gp",
          name: "Straits GP Pte Ltd",
          kind: "entity",
          pct: 2,
          note: "general partner — controls the fund",
          children: [
            { id: "m1", name: "Wei Chen", kind: "person", pct: 55 },
            { id: "m2", name: "Priya Nair", kind: "person", pct: 45 },
          ],
        },
        {
          id: "lp1",
          name: "Kowloon Pension Trust",
          kind: "trust",
          pct: 38,
          children: [
            {
              id: "b1",
              name: "Beneficiary class (unidentified)",
              kind: "person",
              pct: 100,
              note: "discretionary beneficiaries — not yet identified",
            },
          ],
        },
        {
          id: "lp2",
          name: "Henderson Family Office",
          kind: "entity",
          pct: 30,
          children: [
            { id: "h1", name: "Alan Henderson", kind: "person", pct: 100 },
          ],
        },
        {
          id: "lp3",
          name: "Tanaka Holdings KK",
          kind: "entity",
          pct: 30,
          children: [
            {
              id: "t1",
              name: "Kenji Tanaka",
              kind: "person",
              pct: 50,
              note: "also holds 50% of sister fund Tanaka REIT",
            },
            { id: "t2", name: "Yuki Sato", kind: "person", pct: 50 },
          ],
        },
      ],
    },
    question: {
      type: "ubo",
      prompt: "At the 10% firm threshold, which individuals are beneficial owners?",
      answerIds: ["m1", "m2", "h1", "t1", "t2"],
    },
    explanation:
      "Control beats percentage: GP managers Chen and Nair qualify through control of the GP despite its 2% economic stake. Henderson (30% × 100%) and Tanaka/Sato (30% × 50% = 15% each) clear 10%. The discretionary trust's unidentified beneficiaries cannot be confirmed — escalate rather than guess.",
  },
  {
    id: "st-03",
    title: "Trust and corporate trustee",
    context:
      "A Luxembourg fund's unit register shows a corporate trustee holding for a family trust. Threshold 25%.",
    threshold: 25,
    root: {
      id: "fund",
      name: "Alpenrose SICAV",
      kind: "entity",
      children: [
        {
          id: "trustee",
          name: "Fiduciaire du Léman SA",
          kind: "trust",
          pct: 60,
          note: "corporate trustee — holds for the 'Borel Family Trust'",
          children: [
            {
              id: "settlor",
              name: "Henri Borel (settlor)",
              kind: "person",
              pct: 100,
              note: "retains investment powers per trust deed",
            },
            {
              id: "protector",
              name: "Claire Borel (protector)",
              kind: "person",
              pct: 100,
              note: "can veto distributions and remove trustee",
            },
          ],
        },
        {
          id: "anchor",
          name: "Founders' anchor block",
          kind: "entity",
          pct: 40,
          children: [
            { id: "a1", name: "Marc Delacroix", kind: "person", pct: 100 },
          ],
        },
      ],
    },
    question: {
      type: "ubo",
      prompt: "Which individuals must be identified as beneficial owners?",
      answerIds: ["settlor", "protector", "a1"],
    },
    explanation:
      "Trusts look through to the natural persons exercising control: the settlor (investment powers) and protector (veto/removal) both control the 60% block even though neither owns it economically. Delacroix owns 40% outright. Economic ownership is not required for UBO status — control is.",
  },
  {
    id: "st-04",
    title: "Nominee smokescreen",
    context:
      "A BVI company claims three equal corporate shareholders. Registry extract shows the 'shareholders' are nominees for undisclosed principals. Threshold 25%.",
    threshold: 25,
    root: {
      id: "bvi",
      name: "Coral Reef Holdings Ltd",
      kind: "entity",
      children: [
        {
          id: "n1",
          name: "Nominee A — 'Apex Corporate Services'",
          kind: "nominee",
          pct: 34,
          note: "registered agent nominee — principals undisclosed",
        },
        {
          id: "n2",
          name: "Nominee B — 'Island Trust Co'",
          kind: "nominee",
          pct: 33,
          note: "nominee shareholder",
        },
        {
          id: "n3",
          name: "Nominee C — 'Pacific Fiduciary'",
          kind: "nominee",
          pct: 33,
          note: "nominee shareholder",
        },
      ],
    },
    question: {
      type: "action",
      prompt: "All shareholders are nominees — what is the correct CDD response?",
      answer: "escalate",
      options: [
        "Accept the corporate shareholders as the UBOs — they hold >25% each",
        "Escalate for EDD — nominees conceal the natural-person UBOs; onboarding cannot complete on registry data alone",
        "Apply the 25% threshold to the nominee entities and file CDD",
        "Decline automatically — nominee structures are prohibited",
      ],
    },
    explanation:
      "Nominees hold legal title, not beneficial ownership. FATF R.10 requires identifying the natural persons behind them. The correct path is EDD: demand the principals' identity, or decline/escalate if the bank cannot obtain it. Nominee structures are not banned — opaque ones are unbankable.",
  },
  {
    id: "st-05",
    title: "The circular structure",
    context:
      "A German GmbH's register loops back on itself. Threshold 25%.",
    threshold: 25,
    root: {
      id: "gmbh",
      name: "Rheinwerk GmbH",
      kind: "entity",
      children: [
        {
          id: "ag",
          name: "Rheinwerk AG",
          kind: "entity",
          pct: 55,
          note: "parent — itself 30% owned by the GmbH (circular)",
          children: [
            {
              id: "fam",
              name: "Weber Family Holdings",
              kind: "entity",
              pct: 70,
              children: [
                { id: "w1", name: "Katrin Weber", kind: "person", pct: 80 },
                { id: "w2", name: "Stefan Weber", kind: "person", pct: 20 },
              ],
            },
            {
              id: "emp",
              name: "Employee trust",
              kind: "trust",
              pct: 30,
              children: [
                {
                  id: "empb",
                  name: "~340 employees (class)",
                  kind: "person",
                  pct: 100,
                  note: "broad employee class — no individual ≥25%",
                },
              ],
            },
          ],
        },
        { id: "vc", name: "NorthPeak Ventures", kind: "entity", pct: 45 },
      ],
    },
    question: {
      type: "ubo",
      prompt: "Which individuals are UBOs of Rheinwerk GmbH?",
      answerIds: ["w1", "w2"],
    },
    explanation:
      "Break the loop: the AG's 30% self-ownership doesn't create a UBO — you look through the AG to the Weber family (70% × 80% = 56% of AG → controls the 55% GmbH block). Stefan Weber's 20% of family holdings still passes through control of the structure. The employee class holds 30% × 30% = 9% — below threshold and diffused anyway.",
  },
  {
    id: "st-06",
    title: "Indirect percentage math",
    context:
      "Same structure as the Meridian case but through a joint venture. What is Sofia Lindqvist's indirect stake?",
    threshold: 25,
    root: {
      id: "jv",
      name: "Andes Copper JV S.A.",
      kind: "entity",
      children: [
        {
          id: "atlas",
          name: "Atlas Holdings BV",
          kind: "entity",
          pct: 50,
          children: [
            {
              id: "p1",
              name: "Daniel Okafor",
              kind: "person",
              pct: 60,
            },
            { id: "p2", name: "Sofia Lindqvist", kind: "person", pct: 40 },
          ],
        },
        {
          id: "state",
          name: "Ministry of Mines (state)",
          kind: "entity",
          pct: 50,
          note: "foreign state-owned enterprise",
        },
      ],
    },
    question: {
      type: "pct",
      targetId: "p2",
      answer: 20,
      prompt:
        "Sofia Lindqvist holds 40% of Atlas Holdings BV, which holds 50% of the JV. What is her indirect ownership of Andes Copper JV?",
    },
    explanation:
      "Multiply down the chain: 40% × 50% = 20%. At a 25% threshold she is NOT a UBO — Okafor (60% × 50% = 30%) is. This is why JV structures matter: the state partner halves everyone's economic exposure and can push individuals below threshold.",
  },
  {
    id: "st-07",
    title: "The 50% rule aggregation",
    context:
      "Sanctions screening escalation: 'Volga Marine Services LLC' is 30% owned by an SDN-designated entity. A second shareholder is another SDN at 25%. Threshold for blocked-party aggregation: 50%.",
    threshold: 50,
    root: {
      id: "vms",
      name: "Volga Marine Services LLC",
      kind: "entity",
      children: [
        {
          id: "sdn1",
          name: "Oceanic Freight ZAO ⚠ SDN",
          kind: "entity",
          pct: 30,
          note: "on OFAC SDN list — blocked",
        },
        {
          id: "sdn2",
          name: "Baltic Shipping Group ⚠ SDN",
          kind: "entity",
          pct: 25,
          note: "on OFAC SDN list — blocked",
        },
        {
          id: "clean",
          name: "Harborline Capital",
          kind: "entity",
          pct: 45,
          children: [{ id: "hc1", name: "Ingrid Halvorsen", kind: "person", pct: 100 }],
        },
      ],
    },
    question: {
      type: "action",
      prompt:
        "Two SDN entities hold 30% + 25% = 55% of Volga Marine Services. What is the correct treatment?",
      answer: "blocked",
      options: [
        "Not blocked — no single SDN owns ≥50%",
        "Blocked — OFAC's 50% rule aggregates SDN ownership; 55% combined means the entity is treated as SDN-owned property",
        "Blocked only if both SDNs are ≥50% individually",
        "Escalate to legal — aggregation rules differ by jurisdiction",
      ],
    },
    explanation:
      "The 50% rule aggregates: entities owned 50% or more, directly or indirectly, by one or more blocked persons are themselves blocked. 30% + 25% = 55% ≥ 50% — Volga Marine Services is blocked property. The clean 45% shareholder doesn't cure it.",
  },
  {
    id: "st-08",
    title: "Bearer shares — the dead end",
    context:
      "Onboarding a Panama corporation. The registry shows bearer shares — no named holder exists on the share certificate. Threshold 25%.",
    threshold: 25,
    root: {
      id: "panama",
      name: "Isthmus Trading Corp",
      kind: "entity",
      children: [
        {
          id: "bearer",
          name: "Bearer shares — holder unidentified",
          kind: "nominee",
          pct: 100,
          note: "physical certificate, no registered owner",
        },
      ],
    },
    question: {
      type: "action",
      prompt: "No UBO can be identified from the share register. What next?",
      answer: "edd",
      options: [
        "File standard CDD — bearer shares are legal in Panama",
        "EDD: demand the bearer convert to registered shares and disclose the holder, or decline — FATF requires natural-person identification",
        "Treat the corporate secretary as UBO",
        "Onboard with enhanced monitoring and revisit in 12 months",
      ],
    },
    explanation:
      "Bearer shares are a classic FATF red flag precisely because they defeat R.10 identification. Banks must either require conversion to registered shares with disclosed holders, obtain equivalent ownership evidence, or decline. 'Revisit later' is not a control.",
  },
];

/* ---------- helpers for rendering + scoring ---------- */

export function allPersons(node: StructNode, acc: StructNode[] = []): StructNode[] {
  if (node.kind === "person") acc.push(node);
  for (const c of node.children ?? []) allPersons(c, acc);
  return acc;
}

/** indirect % of root held by node, multiplying pcts down the path */
export function indirectPct(root: StructNode, targetId: string): number | null {
  const walk = (n: StructNode, acc: number): number | null => {
    const here = acc * ((n.pct ?? 100) / 100);
    if (n.id === targetId) return here * 100;
    for (const c of n.children ?? []) {
      const r = walk(c, here);
      if (r !== null) return r;
    }
    return null;
  };
  return walk(root, 1);
}
