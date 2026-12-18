// ---------- AML Sim: investigation operations ----------
// Each operation is a case room: an evidence console (alert queue,
// transaction log, entity dossier, regulatory clock) plus graded tasks
// and a final disposition. Modeled on a SOC-shift workflow, AML edition.

export type SimDifficulty = "Walkthrough" | "Investigation" | "Advanced";

export interface SimLogRow {
  time?: string;
  severity?: "info" | "low" | "medium" | "high" | "critical";
  text: string;
  meta?: string;
}

export interface SimPanel {
  id: string;
  name: string;
  hint?: string;
  rows: SimLogRow[];
}

export interface SimTask {
  id: string;
  prompt: string;
  options: string[];
  /** index into options */
  answer: number;
  why: string;
  competency: string;
}

export interface SimVerdict {
  id: string;
  label: string;
  desc: string;
}

export interface SimOperation {
  id: string;
  title: string;
  subtitle: string;
  difficulty: SimDifficulty;
  estMin: number;
  points: number;
  brief: string[];
  panels: SimPanel[];
  tasks: SimTask[];
  verdicts: SimVerdict[];
  bestVerdict: string;
  typologies: string[];
}

const SEV_STYLE: Record<string, string> = {};
void SEV_STYLE;

export const SIM_OPS: SimOperation[] = [
  {
    id: "structuring-101",
    title: "Operation: Corner-Shop Structuring",
    subtitle: "A weekend alert queue teaches the fundamentals — walk it end to end.",
    difficulty: "Walkthrough",
    estMin: 15,
    points: 50,
    brief: [
      "You are the L1 analyst on a Monday shift. Overnight, the transaction-monitoring engine raised 6 alerts on a single customer: a corner-shop owner whose cash deposits suddenly tripled.",
      "Work the queue top to bottom. For each alert, decide what it means, what to check next, and when to escalate. This walkthrough teaches the core loop: alert → context → verdict.",
    ],
    panels: [
      {
        id: "queue",
        name: "Alert Queue",
        hint: "6 open alerts · 2 customers",
        rows: [
          { time: "02:14", severity: "high", text: "AL-1042 · Velocity: 14 cash deposits > $9,500 in 5 days", meta: "Rule VELOCITY-CASH-01" },
          { time: "02:31", severity: "medium", text: "AL-1043 · Structuring: deposits cluster $9,400–$9,900", meta: "Rule STRUCT-CTR-02" },
          { time: "03:02", severity: "low", text: "AL-1044 · New device login from new geography", meta: "Rule AUTH-GEO-01" },
          { time: "03:47", severity: "high", text: "AL-1045 · CTR gap: cash activity just under $10k daily", meta: "Rule CTR-WATCH-03" },
          { time: "04:15", severity: "medium", text: "AL-1046 · Wire out to unrelated third party same day", meta: "Rule PASS-THRU-01" },
          { time: "05:20", severity: "info", text: "AL-1047 · KYC refresh due in 30 days", meta: "Rule KYC-DUE-01" },
        ],
      },
      {
        id: "txns",
        name: "Transaction Log",
        hint: "Customer TXN-7731 · last 10 days",
        rows: [
          { time: "Mon 09:12", text: "CASH DEP +$9,600 — branch 114", meta: "CTR-exempt? no" },
          { time: "Mon 16:40", text: "WIRE OUT −$9,200 → 'Marina Foods LLC'", meta: "first-time beneficiary" },
          { time: "Tue 10:05", text: "CASH DEP +$9,450 — branch 114", meta: "" },
          { time: "Wed 11:22", text: "CASH DEP +$9,800 — ATM 2211", meta: "different channel" },
          { time: "Thu 09:58", text: "WIRE OUT −$9,100 → 'Marina Foods LLC'", meta: "same beneficiary" },
          { time: "Fri 14:31", text: "CASH DEP +$9,700 — branch 114", meta: "" },
          { time: "Sat 10:44", text: "CASH DEP +$9,550 — ATM 2211", meta: "weekend activity" },
          { time: "Sun 15:02", text: "CASH DEP +$9,900 — branch 114", meta: "highest day" },
        ],
      },
      {
        id: "dossier",
        name: "Entity Dossier",
        hint: "KYC + onboarding snapshot",
        rows: [
          { text: "Entity: 'Ali & Sons Grocery' — sole prop, onboarded 14 months ago", meta: "risk: Low-Medium" },
          { text: "Declared activity: card sales + cash takings ~$18k/week", meta: "profile fit: 3.1×" },
          { text: "UBO: Ali Hassan (100%) — ID + proof of address verified", meta: "EDD: not triggered" },
          { text: "No prior alerts, no prior SARs, clean sanctions screen", meta: "" },
          { text: "POS terminal monthly volume: stable ~$22k for 12 months", meta: "cash is the anomaly" },
        ],
      },
      {
        id: "clock",
        name: "Regulatory Clock",
        hint: "Deadlines on this case",
        rows: [
          { text: "SAR filing deadline: 30 days from first suspicious activity", meta: "day 4 of 30" },
          { text: "CTR: auto-generated for cash > $10k — none triggered yet", meta: "watch the $10k line" },
          { text: "Tipping-off: customer must not learn of the review", meta: "applies on SAR decision" },
        ],
      },
    ],
    tasks: [
      {
        id: "t1",
        prompt: "AL-1042/1043 both point at the same pattern. What's the primary typology?",
        options: ["Smurfing / structuring to evade CTR", "Layering through trade invoices", "PEP-related concealment", "Account takeover"],
        answer: 0,
        why: "Repeated deposits just under the $10k CTR threshold, across channels, is the textbook structuring signature — placement designed to stay invisible to currency reporting.",
        competency: "Typology recognition",
      },
      {
        id: "t2",
        prompt: "The wires to 'Marina Foods LLC' — what do you check first?",
        options: ["Whether Marina Foods is a registered entity with real operations", "The colour of the wire confirmation", "Whether the customer has a middle name", "The branch manager's commission"],
        answer: 0,
        why: "Pass-through to a first-time, unrelated beneficiary is the second half of the pattern. Registry check, website, and address come before any conclusion — could be a legit supplier.",
        competency: "Evidence gathering",
      },
      {
        id: "t3",
        prompt: "Cash takings are 3.1× the declared profile but the POS volume is stable. Best explanation to test?",
        options: ["Skimming cash sales to launder third-party money", "The business suddenly became very popular", "A data error in the POS feed", "Seasonal Ramadan demand"],
        answer: 0,
        why: "POS proves card revenue didn't grow — the extra cash isn't from sales. Cash businesses are the cheapest laundering fronts; undeclared cash intake is the hypothesis to test.",
        competency: "Hypothesis formation",
      },
      {
        id: "t4",
        prompt: "Weekend + ATM deposits that the owner can't easily explain on camera — which control matters most?",
        options: ["Site visit / merchant inspection", "Ask the customer politely on the phone", "Wait for the next CTR to file automatically", "Close the account immediately"],
        answer: 0,
        why: "Physical verification beats remote asks for cash businesses — you can count the takings drawer. Closing without evidence destroys the case; a phone call tips nothing but learns nothing.",
        competency: "Control selection",
      },
      {
        id: "t5",
        prompt: "The wires and cash pattern together suggest the account is being used for…",
        options: ["Placement + pass-through — likely a collection point for other people's money", "Normal wholesale cash trading", "A payroll account misfiled as business", "Charitable donation processing"],
        answer: 0,
        why: "Structuring in + wires out to one beneficiary = collection and consolidation. The 'business' is probably a wrapper for moving third-party funds.",
        competency: "Typology recognition",
      },
      {
        id: "t6",
        prompt: "You've confirmed skimming via site visit. Now the SAR decision — what standard applies?",
        options: ["File when you have a 'reasonable suspicion' — you don't need proof of crime", "Wait for a police report first", "Only file if the amount exceeds $1M", "Ask the customer to self-report"],
        answer: 0,
        why: "BSA requires filing on reasonable suspicion of ML — below the criminal-proof bar, above a hunch. Documented skimming + unexplained pass-through clears it comfortably.",
        competency: "SAR judgment",
      },
    ],
    verdicts: [
      { id: "close", label: "Close — legitimate seasonal business", desc: "Activity fits a growing cash business; no escalation needed." },
      { id: "edd", label: "Trigger EDD — request source of funds", desc: "Ask the customer to document cash sources and supplier relationship." },
      { id: "sar", label: "Escalate + file SAR", desc: "Confirmed structuring with pass-through — escalate to L2 and file within the deadline." },
      { id: "freeze", label: "Freeze and exit", desc: "Seize remaining funds and terminate the relationship immediately." },
    ],
    bestVerdict: "sar",
    typologies: ["Structuring", "Smurfing", "Pass-through accounts"],
  },
  {
    id: "dual-ledger",
    title: "Operation: The Dual Ledger",
    subtitle: "A restaurant empire with two sets of books — follow the money that isn't declared.",
    difficulty: "Investigation",
    estMin: 25,
    points: 100,
    brief: [
      "Coronation restaurant group, 3 locations, declared revenue growing 8% YoY. The TM engine flagged something odd: a second business account under a 'logistics partner' moving 2.4× the main account's volume.",
      "The declared books look clean. Your job is to determine whether the parallel account is a real operation — or the real business.",
    ],
    panels: [
      {
        id: "queue",
        name: "Alert Queue",
        hint: "Case COR-2291 · 4 correlated alerts",
        rows: [
          { time: "08:12", severity: "critical", text: "Parallel account volume 2.4× declared entity", meta: "Rule PARALLEL-ACCT" },
          { time: "08:40", severity: "high", text: "Nightly cash deposits exceed plausible takings ~40%", meta: "Rule CASH-ANOMALY" },
          { time: "09:05", severity: "high", text: "New signatory added 72h before volume spike", meta: "Rule SIGNATORY-CHG" },
          { time: "09:31", severity: "medium", text: "Weekly sweep to personal account in high-risk jurisdiction", meta: "Rule SWEEP-OUT" },
        ],
      },
      {
        id: "txns",
        name: "Transaction Log",
        hint: "Both accounts · last 14 days",
        rows: [
          { time: "Daily 23:40", text: "NOMINEE ACCT: CASH +$18–24k aggregated from 6 branches", meta: "after close" },
          { time: "Daily 23:58", text: "NOMINEE ACCT → wire −$21k avg to 'Holdings BVI Ltd'", meta: "same-day sweep" },
          { time: "Fri", text: "MAIN ACCT: supplier payments — consistent with declared P&L", meta: "looks normal" },
          { time: "Thu", text: "NOMINEE ACCT: cash deposit $22,400 — 'deposit slip: catering'", meta: "no catering contract on file" },
          { time: "Wed", text: "MAIN ACCT: POS settlements match card volume", meta: "declared side is clean" },
        ],
      },
      {
        id: "dossier",
        name: "Entity Dossier",
        hint: "Ownership + registry cross-check",
        rows: [
          { text: "Main entity: Coronation Dining Ltd — UBO verified, 3yr history", meta: "" },
          { text: "Nominee acct holder: 'V. Marchetti' — listed partner, ZERO operational role", meta: "registry: nominee director flagged" },
          { text: "V. Marchetti is nominee director on 11 other companies across 4 jurisdictions", meta: "OpenSanctions: no hit" },
          { text: "Signatory added: owner's brother — no prior banking relationship", meta: "added 72h pre-spike" },
          { text: "Health permits, liquor licence, tax filings: all current", meta: "front looks legitimate" },
        ],
      },
      {
        id: "clock",
        name: "Regulatory Clock",
        hint: "Deadlines on this case",
        rows: [
          { text: "SAR deadline: 30 days — day 6", meta: "" },
          { text: "L2 escalation SLA: 4 hours for critical alerts", meta: "met" },
          { text: "Tipping-off applies once SAR is contemplated", meta: "no customer contact about review" },
        ],
      },
    ],
    tasks: [
      {
        id: "t1",
        prompt: "The nominee partner fronts 11 companies across 4 jurisdictions. What does that pattern indicate?",
        options: ["A professional nominee — likely laundering infrastructure", "A successful restaurateur with diverse holdings", "A data quality issue in the registry feed", "Normal franchise expansion"],
        answer: 0,
        why: "Serial nominee directorship is the classic shell-company signature. Combined with zero operational role, it's a deliberate anonymity layer.",
        competency: "Entity analysis",
      },
      {
        id: "t2",
        prompt: "Cash takings exceed plausible covers by ~40% nightly. The strongest hypothesis?",
        options: ["The group runs an undeclared cash business alongside restaurants", "The POS feed is broken", "Customers are over-tipping massively", "The takings include a legitimate catering arm"],
        answer: 0,
        why: "POS proves card revenue is stable — so the extra cash isn't sales. A parallel cash operation (or collection service for third parties) is the hypothesis; the 'catering' slips have no contracts.",
        competency: "Hypothesis formation",
      },
      {
        id: "t3",
        prompt: "Why does the signatory change 72h before the spike matter?",
        options: ["It suggests the change was staged to enable the volume — possible takeover or insider facilitation", "Signatory changes are routine", "It proves the bank was hacked", "It means the account will close soon"],
        answer: 0,
        why: "Last-minute control changes before abnormal movement is a recognized manipulation indicator — someone needed authority to move the money.",
        competency: "Pattern recognition",
      },
      {
        id: "t4",
        prompt: "Weekly sweeps to 'Holdings BVI Ltd' — what's the laundering stage?",
        options: ["Layering — distance funds from their source via an offshore cut-out", "Placement — first entry into the system", "Integration — final clean spend", "Structuring — threshold evasion"],
        answer: 0,
        why: "Money collected locally, swept offshore, then presumably repatriated or spent — classic layering via a shell. The BVI entity is the cut-out.",
        competency: "Typology recognition",
      },
      {
        id: "t5",
        prompt: "Before filing, which evidence gap most weakens or strengthens the case?",
        options: ["Tracing where 'Holdings BVI' sends the money next", "The restaurant's menu prices", "The owner's social media following", "The age of the cash registers"],
        answer: 0,
        why: "Destination tracing turns suspicion into a narrative: if funds reach a known laundering hub or back to the owner personally, the SAR writes itself.",
        competency: "Evidence gathering",
      },
      {
        id: "t6",
        prompt: "The legitimate front (permits, filings, POS) is fully clean. Final call?",
        options: ["The front launders the parallel operation — file SAR on the nominee account flow", "Clean front = clean group, close all alerts", "Front is clean so only warn the nominee account", "File SAR on the restaurant's tax filings instead"],
        answer: 0,
        why: "TBML and dual-ledger schemes deliberately keep the front pristine — that's what makes them work. The SAR targets the nominee-account flow and the sweep chain, not the restaurants.",
        competency: "SAR judgment",
      },
    ],
    verdicts: [
      { id: "close", label: "Close — restaurant group is legitimate", desc: "Declared business verified; parallel account treated as separate matter." },
      { id: "edd", label: "Trigger EDD on both entities", desc: "Request source of funds documentation before any filing decision." },
      { id: "sar", label: "Escalate + file SAR on nominee flow", desc: "Undeclared parallel activity with layering — SAR covers the nominee account and sweep chain." },
      { id: "sar-all", label: "SAR + exit both relationships", desc: "File SAR and terminate all accounts including the main restaurant entity." },
    ],
    bestVerdict: "sar",
    typologies: ["Dual ledger / TBML", "Layering", "Nominee structures", "TBML fronts"],
  },
  {
    id: "dormant-wire",
    title: "Operation: The 4 AM Wire",
    subtitle: "A dead account wakes up, moves $240k in four hours, and nobody can say who sent it.",
    difficulty: "Investigation",
    estMin: 20,
    points: 100,
    brief: [
      "3:58 AM: a personal account dormant for 22 months receives a $240,000 wire. By 7:41 AM, $235,000 has left for a FATF high-risk jurisdiction. The customer — reachable only by voicemail — cannot name the sender.",
      "This is either the fastest clean pass-through you've ever seen, or a layering operation in progress. The SAR clock is already running.",
    ],
    panels: [
      {
        id: "queue",
        name: "Alert Queue",
        hint: "Case DOR-1177 · auto-escalated",
        rows: [
          { time: "03:58", severity: "critical", text: "Dormant account (22mo) receives $240k inbound wire", meta: "Rule DORMANT-WIRE" },
          { time: "04:22", severity: "critical", text: "94% pass-through within 4h to high-risk jurisdiction", meta: "Rule PASSTHRU-94" },
          { time: "05:10", severity: "high", text: "Originator 'Baltic Freight Solutions OU' — no registry match", meta: "Rule ORIGIN-VERIFY" },
          { time: "06:45", severity: "medium", text: "Cover story: 'consulting invoice INV-2026-0847' — no contract on file", meta: "Rule COVERSTORY" },
          { time: "07:41", severity: "high", text: "Outbound wire to 'Nordwind Logistics' — ultimate beneficiary unknown", meta: "correspondent: retry pending" },
        ],
      },
      {
        id: "txns",
        name: "Transaction Log",
        hint: "Full account history · 24 months",
        rows: [
          { time: "2024-08", text: "Last activity before dormancy: salary credits ~$3.2k/mo", meta: "profile: low-value personal" },
          { time: "2024-09 → 2026-03", text: "22 months zero activity", meta: "dormant flag set" },
          { time: "03:58", text: "WIRE IN +$240,000 ← Baltic Freight Solutions OU", meta: "originator unverified" },
          { time: "04:12", text: "Internal transfer to suspense — awaiting screening", meta: "hold placed" },
          { time: "07:41", text: "WIRE OUT −$235,000 → Nordwind Logistics (via 2 correspondents)", meta: "beneficiary TBD" },
          { time: "07:41", text: "Residual $5,000 retained", meta: "reads as facilitation fee" },
        ],
      },
      {
        id: "dossier",
        name: "Entity Dossier",
        hint: "Customer + originator checks",
        rows: [
          { text: "Customer: J. Okafor — employed nurse, KYC clean, no prior alerts", meta: "22-month dormancy unexplained" },
          { text: "Customer call: 'I don't know who sent it — maybe a client?'", meta: "no invoice, no contract" },
          { text: "Baltic Freight Solutions OU: name-only match in Estonian registry — dissolved 2023", meta: "likely spoofed originator" },
          { text: "Nordwind Logistics: registered in high-risk jurisdiction, director = PEP-adjacent", meta: "watchlist: possible match" },
          { text: "Wire references: generic 'consulting INV-2026-0847' — template fraud indicator", meta: "" },
        ],
      },
      {
        id: "clock",
        name: "Regulatory Clock",
        hint: "Deadlines on this case",
        rows: [
          { text: "SAR deadline: 30 days from suspicious activity — day 1", meta: "time-critical" },
          { text: "Outbound wire: correspondent hold expires in 6 hours", meta: "decision needed NOW" },
          { text: "Tipping-off: absolute — no contact about the SAR review", meta: "" },
        ],
      },
    ],
    tasks: [
      {
        id: "t1",
        prompt: "Dormant 22 months → single $240k wire → 94% out in 4 hours. Primary typology?",
        options: ["Pass-through layering — the account is a mule, not a customer", "Inheritance distribution", "Insurance settlement", "Crypto exchange cash-out"],
        answer: 0,
        why: "Dormancy + single large inflow + near-total rapid outflow + retained fee = textbook layering conduit. The customer profile is camouflage.",
        competency: "Typology recognition",
      },
      {
        id: "t2",
        prompt: "The originator entity checks out as dissolved/spoofed. What does that tell you?",
        options: ["The wire metadata was falsified — this is deliberate obfuscation, raising suspicion", "It's a bank data error — disregard", "The customer was hacked", "Estonian companies are always fake"],
        answer: 0,
        why: "A spoofed originator means someone engineered the payment to look legitimate — that's consciousness of guilt, not a mistake.",
        competency: "Evidence gathering",
      },
      {
        id: "t3",
        prompt: "Outbound wire hold expires in 6 hours. Your move?",
        options: ["Extend the hold and escalate — the correspondent must not release $235k to an unverified beneficiary", "Release it — the customer technically 'owns' the funds", "Return the inbound wire to sender", "Ask compliance in the morning"],
        answer: 0,
        why: "Once released, recovery is nearly impossible. Extend the hold pending L2/MLRO decision — speed matters more than the SLA here.",
        competency: "Control selection",
      },
      {
        id: "t4",
        prompt: "Customer says 'maybe a client?' with no invoice. How do you handle the SAR decision?",
        options: ["File on reasonable suspicion — you don't need the customer to explain or confess", "Wait until they produce the invoice", "File only if they admit involvement", "Close — insufficient evidence of crime"],
        answer: 0,
        why: "SAR standard is reasonable suspicion, not proof. Dormant activation + spoofed originator + pass-through + high-risk destination clears it decisively.",
        competency: "SAR judgment",
      },
      {
        id: "t5",
        prompt: "Nordwind Logistics' director is PEP-adjacent. Does that change the filing?",
        options: ["Yes — note the possible sanctions nexus in the SAR narrative", "No — PEP status is irrelevant to SARs", "It makes it a law-enforcement matter, not SAR", "It means the bank must freeze automatically"],
        answer: 0,
        why: "PEP-adjacency raises the stakes and belongs in the narrative as an aggravating factor — but the SAR obligation stands on the laundering pattern itself.",
        competency: "Documentation",
      },
      {
        id: "t6",
        prompt: "The customer calls again asking 'is my money ok?' — what do you say?",
        options: ["Nothing about the review — tipping-off is prohibited once SAR is contemplated", "Tell them funds are 'under routine review'", "Tell them to expect a delay", "Ask them again who sent the wire"],
        answer: 0,
        why: "Telling the customer their funds are held for review can tip them off to file/withdraw — a criminal offence in most jurisdictions. Neutral holding-language only.",
        competency: "Compliance conduct",
      },
    ],
    verdicts: [
      { id: "release", label: "Release outbound, monitor", desc: "Funds are the customer's; let the wire proceed and watch the account." },
      { id: "hold-edd", label: "Hold + request documentation", desc: "Keep funds pending while the customer provides invoice and ID." },
      { id: "sar", label: "Extend hold + file SAR", desc: "Block the outbound, escalate to MLRO, file SAR within deadline." },
      { id: "exit", label: "Freeze + exit + SAR", desc: "Freeze all balances, terminate relationship, file SAR." },
    ],
    bestVerdict: "sar",
    typologies: ["Layering", "Pass-through / mule accounts", "Spoofed originators", "Dormant account reactivation"],
  },
  {
    id: "vasp-structuring",
    title: "Operation: Chain-Hopper",
    subtitle: "A verified VASP customer launders through threshold-sized buys and mixer-adjacent exits.",
    difficulty: "Advanced",
    estMin: 30,
    points: 150,
    brief: [
      "A European VASP customer — fully KYC'd, clean history — has spent 11 weeks buying crypto in amounts that all land between $9,200 and $9,900. Every withdrawal goes to a fresh wallet, consolidates within hours, and exits toward a cluster your chain-analytics feed tags as mixer-adjacent.",
      "On-chain evidence is unusually strong here. The question isn't whether it's suspicious — it's how you document it for the SAR.",
    ],
    panels: [
      {
        id: "queue",
        name: "Alert Queue",
        hint: "Case VASP-4410 · on-chain correlated",
        rows: [
          { time: "Mon", severity: "critical", text: "18 buys in 11 weeks, all $9.2k–$9.9k — threshold clustering", meta: "Rule VASP-THRESH" },
          { time: "Mon", severity: "high", text: "All withdrawals to wallets created <24h before receipt", meta: "Rule FRESH-WALLET" },
          { time: "Tue", severity: "high", text: "Consolidation wallets feed cluster tagged MIXER-ADJACENT", meta: "TRM exposure: 3 hops" },
          { time: "Wed", severity: "medium", text: "Behaviour shifted: 6 months fiat-in/hold → 11 weeks buy-and-dump", meta: "Rule BEHAVIOR-SHIFT" },
          { time: "Thu", severity: "low", text: "Travel Rule data complete on all VASP-side transfers", meta: "counterparty KYC clean" },
        ],
      },
      {
        id: "txns",
        name: "Chain Trace",
        hint: "Follow-the-funds view",
        rows: [
          { time: "Wk 1–11", text: "FIAT IN → buy BTC/USDT $9.2–9.9k ×18", meta: "source: verified bank" },
          { time: "Each buy +2h", text: "Withdraw to fresh wallet W1…W18", meta: "no reuse" },
          { time: "Each +4h", text: "W→ consolidation wallet C1…C6", meta: "peel pattern" },
          { time: "C wallets", text: "→ swap on DEX → bridge to BTC chain", meta: "chain-hopping" },
          { time: "Terminal", text: "Cluster X: mixer-adjacent, exposure score 0.81", meta: "TRM Labs tag" },
        ],
      },
      {
        id: "dossier",
        name: "Entity Dossier",
        hint: "Customer + chain analytics",
        rows: [
          { text: "Customer: 'D. Ferreira' — software consultant, full VASP KYC + SoF docs", meta: "identity verified" },
          { text: "Declared purpose: 'accept client payments in crypto'", meta: "no clients identified" },
          { text: "SoF documents: salary + freelance invoices — consistent with fiat income only", meta: "crypto activity unexplained" },
          { text: "No sanctions/PEP hits; device & IP stable in home country", meta: "the on-ramp is clean — the off-ramp isn't" },
          { text: "Peer comparison: 0.3% of VASP customers show this wallet-churn pattern", meta: "statistically anomalous" },
        ],
      },
      {
        id: "clock",
        name: "Regulatory Clock",
        hint: "Deadlines on this case",
        rows: [
          { text: "SAR deadline: 30 days — day 9", meta: "chain evidence still collecting" },
          { text: "Exchange is CASP-registered — Travel Rule + MiCA obligations apply", meta: "" },
          { text: "Tipping-off applies; customer must not learn of the SAR review", meta: "" },
        ],
      },
    ],
    tasks: [
      {
        id: "t1",
        prompt: "18 buys all sized $9.2–9.9k. What does the clustering indicate?",
        options: ["Deliberate structuring under reporting/attention thresholds", "Coincidence of market prices", "A bot with fixed order size", "The customer's salary cadence"],
        answer: 0,
        why: "Random trade sizes don't cluster in a narrow band just under round thresholds — that's evasion design, not preference.",
        competency: "Typology recognition",
      },
      {
        id: "t2",
        prompt: "Fresh wallets → consolidation → DEX swap → cross-chain bridge. Which technique is this?",
        options: ["Chain-hopping / layering across chains to break traceability", "Simple cold storage", "Staking rewards harvesting", "OTC desk arbitrage" },
        answer: 0,
        why: "Each hop adds distance and cost — the only reason to chain-hop is to break the analytical trail. That's layering, on-chain edition.",
        competency: "Typology recognition",
      },
      {
        id: "t3",
        prompt: "Mixer-adjacent exposure score 0.81 at the terminal cluster. How strong is the SAR evidence?",
        options: ["Strong — tagged cluster exposure plus documented pattern beats most fiat SARs", "Weak — crypto can't be traced", "Irrelevant — mixers are legal", "It proves guilt beyond doubt"],
        answer: 0,
        why: "Chain analytics give you something fiat SARs rarely have: a visual, citable trail. 0.81 exposure + the full hop history is compelling reasonable suspicion.",
        competency: "SAR judgment",
      },
      {
        id: "t4",
        prompt: "The customer's declared purpose is 'client payments' but no clients are identified. Best next evidence?",
        options: ["Ask for client invoices/payment references matching the crypto receipts", "Check their social media for luxury posts", "Compare their electricity usage", "Request their exchange passwords"],
        answer: 0,
        why: "Test the stated purpose against documents — if 'client payments' are real, invoices exist. This is EDD-style verification, not surveillance.",
        competency: "Evidence gathering",
      },
      {
        id: "t5",
        prompt: "Travel Rule data is complete and counterparty KYC is clean. Does that weaken the case?",
        options: ["No — the on-ramp being clean makes the off-ramp pattern MORE suspicious, not less", "Yes — clean counterparties clear the customer", "It means no SAR is needed", "It proves the funds are legitimate"],
        answer: 0,
        why: "Legitimate inflows funding obfuscated outflows is the laundering signature — clean source + dirty destination = the money itself is the problem.",
        competency: "Pattern recognition",
      },
      {
        id: "t6",
        prompt: "How should the SAR narrative handle the on-chain evidence?",
        options: ["Cite txids, cluster tags and hop counts — make it reproducible for investigators", "Just say 'suspicious crypto activity'", "Attach a screenshot of a block explorer", "Omit chain details — too technical for SARs"],
        answer: 0,
        why: "SARs are read by investigators who can re-run your trail. Txids + cluster IDs + hop counts turn your narrative into an actionable map.",
        competency: "Documentation",
      },
    ],
    verdicts: [
      { id: "close", label: "Close — crypto trading is legitimate", desc: "Customer is KYC'd; trading patterns are within platform norms." },
      { id: "edd", label: "Trigger EDD — verify source of crypto funds", desc: "Request documentation for the crypto acquisition and purpose." },
      { id: "sar", label: "File SAR + restrict withdrawals", desc: "Document the chain evidence, file SAR, apply withdrawal limits pending review." },
      { id: "offboard", label: "SAR + offboard + notify VASP peers", desc: "File SAR, close account, and consider Travel-Rule information sharing." },
    ],
    bestVerdict: "sar",
    typologies: ["Structuring", "Chain-hopping", "Mixer adjacency", "Layering (on-chain)"],
  },
  {
    id: "bec-invoice",
    title: "Operation: The Lookalike Domain",
    subtitle: "A $68k invoice from a supplier that was registered nine days ago.",
    difficulty: "Investigation",
    estMin: 20,
    points: 100,
    brief: [
      "Accounts payable flagged an outlier: a $68,000 payment to 'Meridian Supplies Ltd' — a vendor the AP master added 48 hours ago. The email came from meridian-suplies.com (one letter off). The bank details don't match any vendor on file.",
      "This is probably business email compromise — but your institution's fraud team needs a clean financial-crime write-up either way.",
    ],
    panels: [
      {
        id: "queue",
        name: "Alert Queue",
        hint: "Case FIN-8820 · fraud + financial crime",
        rows: [
          { time: "09:02", severity: "critical", text: "New vendor + large payment same week — BEC pattern", meta: "Rule AP-NEWVENDOR" },
          { time: "09:20", severity: "high", text: "Supplier domain registered 9 days ago — typosquat of real vendor", meta: "WHOIS check" },
          { time: "09:44", severity: "high", text: "Bank details differ from vendor master record", meta: "Rule BANK-CHANGE" },
          { time: "10:15", severity: "medium", text: "Payment requested 'urgent — before month-end close'", meta: "social pressure" },
          { time: "10:30", severity: "medium", text: "No PO or goods receipt exists for invoice INV-2291", meta: "Rule PO-MISSING" },
        ],
      },
      {
        id: "txns",
        name: "Payment Timeline",
        hint: "Reconstructed from AP + email logs",
        rows: [
          { text: "Day −9: lookalike domain meridian-suplies.com registered", meta: "privacy-protected WHOIS" },
          { text: "Day −2: 'vendor onboarding' email → AP master entry created", meta: "no callback verification" },
          { text: "Day −1: invoice INV-2291 received — 'updated bank details attached'", meta: "from lookalike domain" },
          { text: "Day 0: payment run queued — $68,000 to new account", meta: "flagged pre-release" },
          { text: "Real Meridian Supplies: long-standing vendor, payment history 3yrs", meta: "never changed bank details" },
        ],
      },
      {
        id: "dossier",
        name: "Entity Dossier",
        hint: "Vendor + email forensics",
        rows: [
          { text: "Real vendor: Meridian Supplies Ltd — verified, 3yr payment history", meta: "AP ID V-2214" },
          { text: "Lookalike: 'suplies' vs 'supplies' — one-letter transposition", meta: "display name spoofed identical" },
          { text: "Email headers: SPF fail, DKIM none — sent via compromised/fake relay", meta: "display-name spoof" },
          { text: "Bank account on invoice: opened 6 days ago, different bank, different name", meta: "likely mule account" },
          { text: "No PO raised; 'services' invoice has no line-item detail", meta: "generic template" },
        ],
      },
      {
        id: "clock",
        name: "Regulatory Clock",
        hint: "Deadlines on this case",
        rows: [
          { text: "Payment release: TODAY at 14:00 — fraud window closing", meta: "act now" },
          { text: "Bank recall: best chance within 24–48h of payment", meta: "" },
          { text: "SAR: if proceeds reach a mule/crypto off-ramp, MLRO decides", meta: "fraud vs MLRO routing" },
        ],
      },
    ],
    tasks: [
      {
        id: "t1",
        prompt: "One-letter domain difference + fresh registration + identical display name = ?",
        options: ["Typosquatting — deliberate impersonation of a real vendor", "Vendor rebranded their domain", "A typo by the real vendor", "Normal email forwarding"],
        answer: 0,
        why: "Typosquats exploit human review — the display name looks right while the domain is attacker-controlled. Fresh WHOIS + identical branding = intentional.",
        competency: "Pattern recognition",
      },
      {
        id: "t2",
        prompt: "The 'new bank details' arrived by email with no callback. What's the control failure?",
        options: ["No out-of-band verification for bank-detail changes — the #1 BEC control", "The email was too short", "AP didn't use enough CC recipients", "The invoice number format was wrong"],
        answer: 0,
        why: "Bank-detail changes MUST be verified by phone to a known number — never by replying to the requesting email. This is the canonical BEC lesson.",
        competency: "Control selection",
      },
      {
        id: "t3",
        prompt: "Payment releases at 14:00. What's the correct immediate action?",
        options: ["STOP the payment and call the real vendor on the known number to confirm", "Release it — the invoice looks professional", "Release half and investigate the rest", "Email the 'vendor' asking if details are right"],
        answer: 0,
        why: "Stopping costs nothing; releasing likely loses $68k. Verify via the phone number on file — never via the suspicious channel.",
        competency: "Control selection",
      },
      {
        id: "t4",
        prompt: "If the payment had already gone out, what's the recovery sequence?",
        options: ["Recall request + freeze the beneficiary + SAR if it's a mule", "Wait for the vendor to complain", "Report to social media", "Reissue the payment correctly and move on"],
        answer: 0,
        why: "Speed is everything: recall within 24–48h, freeze the receiving account, and if it's a mule feeding crypto, the MLRO files — BEC proceeds are laundered fast.",
        competency: "Incident response",
      },
      {
        id: "t5",
        prompt: "The mule account receiving the funds is 6 days old with a different name. ML angle?",
        options: ["Fresh account + mismatched name = likely money mule — SAR if proceeds can't be recalled", "Normal — businesses change banks", "Means the real vendor is committing fraud", "Requires a police report before any SAR"],
        answer: 0,
        why: "BEC → fresh mule account → fast crypto off-ramp is a documented laundering pipeline. If recall fails, this crosses into MLRO/SAR territory.",
        competency: "SAR judgment",
      },
      {
        id: "t6",
        prompt: "Root cause for the post-incident report — what do you recommend?",
        options: ["Mandatory callback for ALL bank-detail changes + DMARC enforcement + vendor verification", "Hire more AP staff", "Use a different email provider", "Pay vendors by cheque again"],
        answer: 0,
        why: "The fix is procedural + technical: out-of-band verification, DMARC to kill spoofing, and dual-control on new vendors. Staffing doesn't fix the control gap.",
        competency: "Documentation",
      },
    ],
    verdicts: [
      { id: "release", label: "Release payment — invoice appears valid", desc: "Vendor was onboarded through normal AP process; proceed." },
      { id: "verify", label: "Hold + verify with known contact", desc: "Pause payment, call the real vendor's known number before release." },
      { id: "stop-sar", label: "Stop payment + report as BEC attempt", desc: "Block release, report the fraud attempt to the fraud team and FBI IC3." },
      { id: "stop-sar-mlro", label: "Stop + MLRO review for SAR", desc: "Block release and route to MLRO in case funds/proceeds hit laundering channels." },
    ],
    bestVerdict: "stop-sar",
    typologies: ["Business email compromise", "Typosquatting", "Mule accounts", "APP/fraud-to-laundering pipeline"],
  },
  {
    id: "conflict-ngo",
    title: "Operation: The Quiet Wire",
    subtitle: "An NGO in a conflict-adjacent country wants $500k/year — and its signatory is on a watchlist.",
    difficulty: "Advanced",
    estMin: 35,
    points: 150,
    brief: [
      "Meridian Aid Foundation — registered in a conflict-zone-adjacent country — applies for a USD account with $500k annual limits for 'field operations'. Registration documents are authentic. The website describes real programmes.",
      "But: a director appears on a sanctions-adjacent watchlist, expected activity is 100% cash, there are no audited financials, and the watchlisted director wants signing authority.",
    ],
    panels: [
      {
        id: "queue",
        name: "Alert Queue",
        hint: "Case NGO-3302 · onboarding review",
        rows: [
          { time: "Triage", severity: "critical", text: "Director on sanctions-adjacent watchlist (possible match)", meta: "OpenSanctions cross-ref" },
          { time: "Triage", severity: "high", text: "FATF high-risk jurisdiction + cash-intensive expected activity", meta: "jurisdiction risk: Tier-1" },
          { time: "Review", severity: "high", text: "No audited financials despite $500k requested limits", meta: "Rule FIN-TRANSPARENCY" },
          { time: "Review", severity: "medium", text: "Watchlisted director requested as account signatory", meta: "control conflict" },
          { time: "Review", severity: "medium", text: "100% cash expected activity, zero donor visibility", meta: "Rule CASH-NPO" },
        ],
      },
      {
        id: "txns",
        name: "Expected Activity Profile",
        hint: "What they told us vs what they'd do",
        rows: [
          { text: "Declared inflows: 'donations + grants' — all cash, all local", meta: "no wire/donor trail" },
          { text: "Declared outflows: 'field supplies, staff' — cash withdrawals", meta: "no vendor payments" },
          { text: "Requested: USD account, 3 signatories incl. watchlist director", meta: "" },
          { text: "Comparable NGOs in region: avg limits $80k, audited financials standard", meta: "this asks 6×" },
          { text: "Website: legitimate programmes, photos, named staff — but no financial reports", meta: "transparency gap" },
        ],
      },
      {
        id: "dossier",
        name: "Entity Dossier",
        hint: "Watchlist + registry checks",
        rows: [
          { text: "Registration: authentic, current, filed annually", meta: "legal entity confirmed" },
          { text: "Director 'R. Al-Sayed': sanctions-adjacent watchlist — possible match pending IDV", meta: "needs senior review" },
          { text: "Second director: clean, publicly listed professional", meta: "" },
          { text: "Funding sources claimed: 'private Gulf donors' — unnamed, unverifiable", meta: "Rule DONOR-VERIFY" },
          { text: "No prior relationship; no adverse media beyond watchlist hit", meta: "" },
        ],
      },
      {
        id: "clock",
        name: "Regulatory Clock",
        hint: "Deadlines on this case",
        rows: [
          { text: "Onboarding SLA: 10 business days — day 4", meta: "senior approval needed" },
          { text: "Watchlist match resolution: escalate to sanctions team", meta: "possible true match" },
          { text: "NPO guidance: FATF Recommendation 8 — NPO TF risk is real", meta: "" },
        ],
      },
    ],
    tasks: [
      {
        id: "t1",
        prompt: "Watchlisted director wants signing authority. What's the correct first move?",
        options: ["Resolve the possible match via sanctions team before ANY account decision", "Approve — 'possible match' isn't a true match", "Reject the application outright", "Remove the director from signatories and proceed"],
        answer: 0,
        why: "Possible sanctions matches must be resolved by the specialists — you don't onboard around a live watchlist question, and you don't reject on 'possible' alone.",
        competency: "Sanctions handling",
      },
      {
        id: "t2",
        prompt: "$500k/year cash-only with no donors named. The core vulnerability?",
        options: ["Perfect conditions for terror-finance layering — cash in, no trail, opaque out", "Cash is always suspicious for NGOs", "The amount is too small to matter", "NGOs can't legally hold cash"],
        answer: 0,
        why: "NPOs are FATF's named TF risk because cash + anonymity + conflict zones = ideal conduit. Unnamed 'private donors' is the red flag within the red flag.",
        competency: "Typology recognition",
      },
      {
        id: "t3",
        prompt: "No audited financials but requests 6× regional limits. What does EDD require here?",
        options: ["Audited financials, donor documentation, and source-of-funds for the Gulf donors", "Just a utility bill for the director", "Nothing — NGOs are exempt from EDD", "A reference letter from another bank"],
        answer: 0,
        why: "Proportionality: risk this high demands commensurate documentation. Audited accounts, named donors with SoF, and transparency are the EDD floor.",
        competency: "EDD judgment",
      },
      {
        id: "t4",
        prompt: "If all documentation arrives clean and the match clears — what's the right structure?",
        options: ["Onboard with enhanced controls: lower limits, no cash > threshold, monthly review, restricted geographies", "Full $500k limits as requested", "Onboard but ignore the risk rating", "Onboard only the clean director as signatory"],
        answer: 0,
        why: "Residual risk remains even with clean docs — controls must match it. Enhanced monitoring, cash caps, and periodic review are the proportionate answer.",
        competency: "Control selection",
      },
      {
        id: "t5",
        prompt: "If documentation never arrives and the match stays unresolved after 10 days?",
        options: ["Decline — you can't onboard around unresolved sanctions exposure and opacity", "Approve with a warning letter", "Extend the deadline indefinitely", "Onboard with the watchlisted director removed"],
        answer: 0,
        why: "Onboarding is a privilege, not a right. Unresolved sanctions + missing financials + unverifiable donors = decline. Document the rationale thoroughly.",
        competency: "EDD judgment",
      },
      {
        id: "t6",
        prompt: "What's the single most important thing to document in the file?",
        options: ["Every step: match status, docs requested, risk rating, control rationale — the file IS the defense", "Just the final decision", "The director's home address", "The website screenshots only"],
        answer: 0,
        why: "For NPO/high-risk decisions, examiners and SAR reviewers reconstruct your reasoning from the file. A clean narrative of 'what we asked, what they gave, why we decided' is everything.",
        competency: "Documentation",
      },
    ],
    verdicts: [
      { id: "approve", label: "Approve as requested", desc: "Documents are authentic; approve with standard controls." },
      { id: "edd", label: "Conditional EDD approval", desc: "Onboard only after financials + donor SoF verified, with enhanced controls." },
      { id: "decline", label: "Decline — unresolved risk", desc: "Sanctions match unresolved + financial opacity = cannot onboard." },
      { id: "partial", label: "Approve limited account", desc: "Small USD account for documented programmes only, no cash, tight limits." },
    ],
    bestVerdict: "decline",
    typologies: ["NPO terror-finance risk", "Sanctions evasion", "Unverifiable source of funds", "High-risk jurisdiction onboarding"],
  },
];

export function getSimOp(id: string): SimOperation | undefined {
  return SIM_OPS.find((o) => o.id === id);
}
