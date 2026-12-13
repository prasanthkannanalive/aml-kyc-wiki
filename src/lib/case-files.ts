/** Fintech Case Files — real enforcement cases converted into interactive
 *  decision exercises. Each case replays the actual failure points that
 *  regulators prosecuted, so learners practise the judgement calls
 *  compliance teams at real institutions face. */

export interface CaseStep {
  title: string;
  context: string;
  options: { label: string; correct?: boolean; partial?: boolean; feedback: string }[];
}

export interface CaseFile {
  id: string;
  name: string;
  institution: string;
  year: string;
  penalty: string;
  sector: string;
  summary: string;
  steps: CaseStep[];
  lesson: string;
}

export const CASE_FILES: CaseFile[] = [
  {
    id: "danske-estonia",
    name: "The Non-Resident Portfolio That Wasn't",
    institution: "Danske Bank · Estonia branch",
    year: "2018 scandal · €200bn laundered",
    penalty: "€56bn in suspicious flows; CEO resigned; Estonia branch closed",
    sector: "Banking / fintech rails",
    summary:
      "Danske's Estonian branch ran a 'non-resident portfolio' where customers had no local presence, used shell intermediaries, and moved €200bn — roughly 10× Denmark's GDP — while the bank's own whistleblower warnings were ignored for years.",
    steps: [
      {
        title: "KYC red flag: what should onboarding have caught?",
        context:
          "A customer opens an account through an intermediary in a high-risk jurisdiction. They claim to be a trading company but provide no business registration, no physical premises, and their stated turnover is inconsistent with expected payment flows.",
        options: [
          { label: "Accept — intermediated onboarding is normal in correspondent banking", feedback: "Wrong — intermediated onboarding is normal, but absent business documentation for a high-risk jurisdiction is not. This is exactly where EDD triggers." },
          { label: "Apply EDD: verify the entity exists, demand source of wealth, escalate to compliance before activation", correct: true, feedback: "Correct — unverifiable entity + high-risk jurisdiction + intermediated onboarding = mandatory EDD before the account goes live." },
          { label: "Reject outright — all non-resident accounts are suspicious", feedback: "Too blunt — non-resident accounts are legitimate. The failure was skipping verification, not serving the segment." },
        ],
      },
      {
        title: "Monitoring: €200bn moved through these accounts",
        context:
          "Post-onboarding, the portfolio shows explosive growth: accounts with no local employees, turnover 100× the declared business size, funds arriving from unrelated third parties and leaving to unrelated jurisdictions within hours.",
        options: [
          { label: "Treat high turnover as success — more volume = more revenue", feedback: "This is precisely the failure. Danske staff described the portfolio as 'successful' by revenue while ignoring that the flows made no commercial sense." },
          { label: "Flag as pass-through activity inconsistent with declared business and freeze pending investigation", correct: true, feedback: "Correct — funds in from unrelated parties, out to unrelated jurisdictions, no business rationale = classic layering. Freeze and investigate." },
          { label: "File CTRs for the large transactions and move on", feedback: "CTR filing reports cash transactions; it does not resolve suspicion of layering. A SAR/STR is the instrument here." },
        ],
      },
      {
        title: "The whistleblower warned compliance in 2013. What went wrong?",
        context:
          "An internal whistleblower flagged the portfolio's suspicious nature years before the scandal broke. Internal emails later showed executives downplayed the warnings to protect the revenue stream.",
        options: [
          { label: "Nothing structural — whistleblowers are often wrong", feedback: "Wrong — multiple independent warnings plus the flow data made this a willful blindness case, not a judgment call." },
          { label: "Revenue incentives overrode the compliance function — the control existed but had no authority to stop the business", correct: true, feedback: "Correct — this is the governance lesson every fintech studies: a compliance team that can be overruled by revenue isn't a control." },
          { label: "The regulator should have caught it earlier", feedback: "Partially true but misses the point — institutions are the first line. Danske paid €2bn in fines because internal controls failed first." },
        ],
      },
    ],
    lesson:
      "The largest money-laundering scandal in history wasn't a technology failure — it was a governance failure. Intermediated onboarding + pass-through flows + a compliance function without authority = €200bn.",
  },
  {
    id: "westpac-au",
    name: "31 Million Transactions That Weren't Monitored",
    institution: "Westpac · Australia",
    year: "2019 · AUSTRAC Federal Court",
    penalty: "A$1.3 billion — then a record for AML penalties",
    sector: "Banking / real-time payments",
    summary:
      "Westpac's automated monitoring system had a design flaw: it could not detect 'structuring' across its real-time payment rails. 31 million transactions worth ~A$11bn went unmonitored while the bank self-reported the gap to the regulator.",
    steps: [
      {
        title: "The monitoring gap: what did the system miss?",
        context:
          "Westpac's TM rules were built for batch-processed correspondent flows. Its new real-time payment rails generated transaction patterns the rules literally could not see — including repeated just-under-threshold transfers designed to evade reporting.",
        options: [
          { label: "The rules were fine — real-time payments are too fast to launder through", feedback: "Wrong — the payments weren't fast enough to dodge rules; they were structured to exploit the gap between rails and batch monitoring." },
          { label: "Monitoring rules must evolve with payment rails — new rails need new detection logic before go-live", correct: true, feedback: "Correct — Westpac launched real-time capability without updating detection logic. The gap between product innovation and control coverage is the lesson." },
          { label: "Manual review would have caught it — automation was the problem", feedback: "Inverted — the problem was automation that couldn't see the new pattern, not automation itself. Human review at that volume is impossible." },
        ],
      },
      {
        title: "A customer sends 40 transfers of A$9,800 in one week",
        context:
          "Your TM system flags nothing because each transaction is below the A$10,000 threshold and the rule set only fires on single-transaction breaches. The customer is a small business with plausible invoices.",
        options: [
          { label: "Close it — each transaction is legal and below threshold", feedback: "This is the exact failure mode. Threshold-based rules miss aggregation — 40 × $9,800 is $392k of structured movement." },
          { label: "Aggregate-rule: cumulative same-counterparty flow in a window should trigger review regardless of individual amounts", correct: true, feedback: "Correct — modern TM uses sliding-window aggregation precisely because structuring exploits per-transaction thresholds." },
          { label: "Wait for a single transaction over $10k then file", feedback: "The whole point of structuring is avoiding that. Waiting means never detecting it." },
        ],
      },
      {
        title: "You discover your institution has the same blind spot. First move?",
        context:
          "Internal audit finds your real-time payment product launched 8 months ago has no structuring-detection rules. Volume is growing weekly.",
        options: [
          { label: "Backfill rules quietly — no need to alarm anyone", feedback: "Dangerous — undisclosed control gaps are themselves a regulatory finding. The gap existed for 8 months; document and remediate transparently." },
          { label: "Document the gap, implement aggregation rules, and assess whether historical transactions need retrospective review", correct: true, feedback: "Correct — this is exactly what Westpac did (and got penalised partly for the 8-month delay). Speed of remediation matters; concealment matters more." },
          { label: "Shut down the payment product until rules exist", feedback: "Disproportionate — you can run detection in parallel while building rules. Shutdown decisions belong to risk committees with full facts." },
        ],
      },
    ],
    lesson:
      "Payment innovation outruns monitoring logic. Westpac's fine wasn't for laundering — it was for 31 million unmonitored transactions. Aggregation rules and rail-aware detection are table stakes for any real-time product.",
  },
  {
    id: "wirecard",
    name: "€1.9bn That Never Existed",
    institution: "Wirecard · Germany (fintech/payments)",
    year: "2020 collapse",
    penalty: "Insolvency; BaFin banned short-selling; EY audit failed",
    sector: "Fintech / payments",
    summary:
      "Wirecard claimed €1.9bn in trustee accounts in the Philippines that didn't exist. Regulators, auditors and journalists were gaslit for years — a case study in verification failure and regulatory capture.",
    steps: [
      {
        title: "Auditors couldn't verify the Philippine accounts. What should have happened?",
        context:
          "EY and later auditors requested direct bank confirmations for the trustee accounts. Wirecard provided documents that appeared to be confirmations but were later proven fabricated. BaFin (the regulator) responded by banning short-sellers instead of investigating.",
        options: [
          { label: "Accept the documents — confirmations on letterhead are standard practice", feedback: "Wrong — third-party confirmations must be independently verifiable (direct bank contact, SWIFT confirmation). Paper 'confirmations' are exactly what fraudsters forge." },
          { label: "Insist on direct verification with the custodian bank through independent channels; escalate unresolvable confirmations as a red flag", correct: true, feedback: "Correct — the single control that would have caught it: verify with the bank directly, not through the client's paperwork." },
          { label: "Trust BaFin's approval — regulators have verified it", feedback: "Regulatory approval is not audit evidence. BaFin's short-selling ban showed regulatory capture, not verification." },
        ],
      },
      {
        title: "Short-sellers published evidence of the fraud in 2019",
        context:
          "Research firms documented the phantom accounts with on-the-ground verification in the Philippines. Wirecard called them liars; BaFin opened criminal proceedings AGAINST the journalists and short-sellers.",
        options: [
          { label: "The regulators were right to protect a systemically important company", feedback: "Wirecard wasn't systemically important — it was a €24bn fintech. Protecting share price over evidence is the failure." },
          { label: "Credible external evidence of fraud should trigger investigation of the company — not prosecution of the accusers", correct: true, feedback: "Correct — the whistleblower/journalist-protection principle. Investigating critics instead of claims is a governance red flag every compliance officer should recognise." },
          { label: "Short sellers profit from crashes so their research is biased", feedback: "Motivation doesn't invalidate evidence. Their claims were independently verifiable — which is why they were right." },
        ],
      },
      {
        title: "You're onboarding a fintech that can't explain its revenue",
        context:
          "A payment fintech shows 40% revenue growth but can't produce underlying transaction-level data for its partner banks. Management attributes it to 'proprietary algorithms.'",
        options: [
          { label: "Growth without auditable transaction data is a fraud risk — require transaction-level reconciliation before onboarding", correct: true, feedback: "Correct — revenue you can't trace to underlying transactions is unverifiable. Wirecard's entire model collapsed because the flows didn't exist." },
          { label: "Fintechs are opaque by nature — accept the explanation", feedback: "Opacity isn't a business model. Every legitimate payment flow can be reconciled to underlying transactions." },
          { label: "Only worry about it if they hit a liquidity problem", feedback: "Reactive. AML/CDD requires understanding the source of funds — unexplained revenue means unexplained funds." },
        ],
      },
    ],
    lesson:
      "Verification must be independent. Wirecard survived because every check routed through the company itself — auditors accepted client-provided 'confirmations,' the regulator prosecuted critics. Direct third-party verification is the non-negotiable.",
  },
  {
    id: "1mdb",
    name: "The $4.5bn Money-Laundering Machine",
    institution: "1MDB / Goldman Sachs · Malaysia",
    year: "2015–2020 · DOJ Kleptocracy Unit",
    penalty: "$2.9bn+ forfeited/settled; Jho Low at large",
    sector: "Sovereign fund / private banking",
    summary:
      "Malaysia's sovereign fund became a vehicle for embezzlement: Goldman Sachs underwriters moved billions through shell companies, Swiss private banks held the loot, and real estate from NYC to the French Riviera was bought with stolen money.",
    steps: [
      {
        title: "A sovereign wealth fund requests complex bond structures",
        context:
          "1MDB issues bonds through Goldman Sachs. The structures route fees through offshore entities, and the 'investment' purpose is vague — funds end up in BVI shells instead of development projects.",
        options: [
          { label: "Sovereign issuers get simplified due diligence — it's a government", feedback: "Wrong — sovereign-connected PEPs are HIGHER risk, not lower. 1MDB's government ownership is exactly why enhanced scrutiny applied." },
          { label: "Apply PEP-level EDD: beneficial ownership of intermediaries, purpose-of-funds verification, ongoing monitoring of where proceeds actually land", correct: true, feedback: "Correct — government ownership triggers PEP frameworks. The fee structures and shell routing were visible red flags." },
          { label: "Defer to the underwriter's compliance team", feedback: "Responsibility doesn't delegate. Each institution in the chain owns its own KYC/AML obligations." },
        ],
      },
      {
        title: "Funds land in private bank accounts of a 'financial advisor'",
        context:
          "Billions move from the bond proceeds into accounts controlled by Jho Low, a self-described financial advisor with no verifiable source of wealth — yet private banks extend massive credit facilities against 'collateral' that later proves worthless.",
        options: [
          { label: "Private banking clients are vetted — trust the relationship manager's assessment", feedback: "RM assessments are sales documents, not compliance evidence. Low's source of wealth was never verifiable." },
          { label: "Source-of-wealth verification is non-negotiable for private banking — no verifiable SoW, no facilities, SAR if unexplained", correct: true, feedback: "Correct — the Swiss banks' failure to verify Low's wealth despite obvious impossibility is why they paid massive fines." },
          { label: "Collateralized lending is safe — the bank holds the assets", feedback: "The 'collateral' was itself fraudulent (worthless bonds/receivables). Collateral quality must be verified, not assumed." },
        ],
      },
      {
        title: "Investigators trace stolen funds into US real estate",
        context:
          "DOJ Kleptocracy Unit finds 1MDB money bought the Waldorf Astoria and a $200m Picasso. A US title company handled the purchases with no questions about source of funds.",
        options: [
          { label: "Real estate isn't a financial institution — AML doesn't apply", feedback: "Wrong — US law now covers real estate via geographic targeting orders, and 'not a bank' hasn't been a defense since FinCEN expanded scope." },
          { label: "Any professional handling large asset purchases should apply source-of-funds checks — luxury real estate is a classic laundering destination", correct: true, feedback: "Correct — this is why GTOs and real estate reporting rules exist. High-value purchases by unexplained wealth are a reporting trigger." },
          { label: "The US should have caught it at the bank wires instead", feedback: "The wires WERE flagged — the failure was downstream institutions not connecting the dots. Every gate matters." },
        ],
      },
    ],
    lesson:
      "1MDB shows AML failure is systemic: the underwriter, the private banks, the asset managers and the real estate lawyers each saw a slice. No single institution saw the whole — which is why information-sharing and beneficial-ownership registries exist.",
  },
];
