// SQL playground challenges — run against the Data Lab synthetic datasets.
// Each challenge has a scenario, a reference query; user results are
// compared to the reference result set.

export type SqlDataset =
  | "bank"
  | "chain"
  | "sanctions"
  | "kyc"
  | "ibm"
  | "vessel"
  | "hawala";

export interface SqlChallenge {
  id: string;
  title: string;
  /** Analyst roleplay framing — the "real" scenario. */
  scenario: string;
  dataset: SqlDataset;
  prompt: string;
  hint: string;
  /** Reference SQL producing the expected result set (run in the same engine). */
  referenceSql: string;
  explain: string;
  /** Optional link to try the pattern on the real platform. */
  tryOn?: { label: string; url: string };
}

/** Per-dataset labels used across the IDE chrome (alert card, SAR draft,
 *  typology chip, debrief notes). */
export const DATASET_META: Record<
  SqlDataset,
  {
    tag: string;
    table: string;
    primaryTable: string;
    typology: string;
    source: string;
    caseNotes: string[];
  }
> = {
  bank: {
    tag: "bank ledger",
    table: "bank ledger",
    primaryTable: "transactions",
    typology: "CTR-evasion / structuring",
    source: "core-banking TM",
    caseNotes: [
      "Attach this query + row count to the case narrative as evidence.",
      "Cite the typology (structuring / funneling / dormancy) in the SAR.",
      "Set a review window — recurring patterns escalate faster.",
    ],
  },
  chain: {
    tag: "on-chain",
    table: "on-chain table",
    primaryTable: "chain_transactions",
    typology: "Mixing / peel-chain",
    source: "chain-analytics",
    caseNotes: [
      "Export the counterparty cluster addresses into the SAR exhibit.",
      "Note hop depth and % forwarded in the chain-of-funds section.",
      "Tag deposit addresses for travel-rule / VASP follow-up.",
    ],
  },
  sanctions: {
    tag: "sanctions screening",
    table: "SDN list + applicants",
    primaryTable: "sdn_list",
    typology: "Sanctions evasion / listed-party exposure",
    source: "name-screening queue",
    caseNotes: [
      "Freeze onboarding pending MLRO adjudication on true matches.",
      "Record the match logic (name tokens + DOB) as screening evidence.",
      "Escalate near-misses to the screening team for fuzzy re-review.",
    ],
  },
  kyc: {
    tag: "KYC risk file",
    table: "customer risk records",
    primaryTable: "kyc_customers",
    typology: "EDD / high-risk customer review",
    source: "periodic KYC refresh",
    caseNotes: [
      "Route flagged customers into the EDD queue with source-of-wealth requests.",
      "Attach the risk-flag breakdown to the customer file.",
      "Set a review date — incomplete CDD must be remediated first.",
    ],
  },
  ibm: {
    tag: "benchmark ledger",
    table: "HI-Small transactions",
    primaryTable: "ibm_trans",
    typology: "Money-laundering pattern (Fan-In/Out, Cycle, Stacking, Scattering)",
    source: "IBM AML benchmark",
    caseNotes: [
      "Export laundering rows + pattern labels as the investigation exhibit.",
      "Quantify exposure per pattern for the typology report.",
      "Cross-check is_laundering labels against your detection logic.",
    ],
  },
  vessel: {
    tag: "vessel screening",
    table: "vessels + port calls",
    primaryTable: "port_calls",
    typology: "Sanctions evasion / AIS dark activity / flag-hopping",
    source: "maritime AIS + port registry",
    caseNotes: [
      "Correlate dark periods with sanctioned-port arrivals before clearing payments.",
      "Flag-state churn is a primary evasion indicator — document each change.",
      "STS transfers break cargo provenance — escalate to trade-finance review.",
    ],
  },
  hawala: {
    tag: "remittance flows",
    table: "agents + remittances",
    primaryTable: "remittances",
    typology: "Hawala / informal value transfer / structuring",
    source: "MSB remittance monitoring",
    caseNotes: [
      "Same-day settlement is the hawala tell — bank rails take days.",
      "Fan-in receivers funded by many senders are collection nodes.",
      "Unlicensed agents are a primary SAR category regardless of volume.",
    ],
  },
};

export const SQL_CHALLENGES: SqlChallenge[] = [
  // ---------- bank ledger scenarios ----------
  {
    id: "volume-by-customer",
    title: "Who moves the most money?",
    scenario:
      "You are a TM analyst at a mid-size bank. Management wants the customer concentration report before the quarterly AML committee — which clients dominate payment flows?",
    dataset: "bank",
    prompt:
      "List each customer's total transaction volume (all types), highest first. Show customer name and total volume.",
    hint: "GROUP BY customer, SUM(amount), ORDER BY total DESC.",
    referenceSql:
      "SELECT customer, SUM(amount) AS total_volume FROM transactions GROUP BY customer ORDER BY total_volume DESC",
    explain:
      "GROUP BY collapses rows per customer; SUM(amount) totals volume; ORDER BY ... DESC ranks them. In AML this is the 'who are my biggest movers' question.",
  },
  {
    id: "structuring-band",
    title: "Spot the structuring band",
    scenario:
      "A branch manager flags 'Nova Retail' — five cash deposits landed just under the reporting line within a week. Pull every transaction sitting in the suspicious band.",
    dataset: "bank",
    prompt:
      "Find all deposit transactions between $9,000 and $9,999 — the classic sub-$10k structuring band. Show date, customer, amount.",
    hint: "WHERE type = 'deposit' AND amount BETWEEN 9000 AND 9999.",
    referenceSql:
      "SELECT ts, customer, amount FROM transactions WHERE type = 'deposit' AND amount BETWEEN 9000 AND 9999 ORDER BY ts",
    explain:
      "Structuring hides just under reporting thresholds. A BETWEEN filter on the band surfaces candidates instantly — the first query every AML analyst writes.",
  },
  {
    id: "repeat-structurer",
    title: "Who keeps skirting the threshold?",
    scenario:
      "One-off sub-threshold deposits are noise; repetition is the signal. Build the aggregate view: which customers keep depositing just under $10k?",
    dataset: "bank",
    prompt:
      "Find customers with 3 or more deposit transactions under $10,000. Show customer and their deposit count.",
    hint: "GROUP BY customer + HAVING COUNT(*) >= 3, filtered to deposits under 10000.",
    referenceSql:
      "SELECT customer, COUNT(*) AS deposits FROM transactions WHERE type = 'deposit' AND amount < 10000 GROUP BY customer HAVING COUNT(*) >= 3 ORDER BY deposits DESC",
    explain:
      "HAVING filters after aggregation — WHERE alone can't express '3 or more'. This is the smurfing signature: repetition below the line.",
  },
  {
    id: "velocity-day",
    title: "Busiest day on the books",
    scenario:
      "A fraud alert mentions 'unusual activity on a Tuesday'. Find the single busiest day in the dataset — then check which customers drove it.",
    dataset: "bank",
    prompt:
      "Find the single calendar day with the most transactions, and show how many transactions happened that day.",
    hint: "GROUP BY date(ts), COUNT(*), ORDER BY count DESC LIMIT 1. Use date(ts) to bucket timestamps.",
    referenceSql:
      "SELECT date(ts) AS day, COUNT(*) AS txns FROM transactions GROUP BY day ORDER BY txns DESC LIMIT 1",
    explain:
      "date(ts) buckets timestamps into days; GROUP BY + COUNT finds the peak. Velocity spikes often precede laundering events.",
  },
  {
    id: "round-layering",
    title: "Round-number layering",
    scenario:
      "Trade finance flagged 'Kite Logistics' — eight transfers of suspiciously round amounts to a new subsidiary. List every round-amount transfer in the book.",
    dataset: "bank",
    prompt:
      "List transfer transactions of exactly $25,000, $50,000, $75,000 or $100,000 — round amounts often signal layering. Show customer, counterparty, amount.",
    hint: "WHERE type = 'transfer' AND amount IN (25000, 50000, 75000, 100000).",
    referenceSql:
      "SELECT customer, counterparty, amount FROM transactions WHERE type = 'transfer' AND amount IN (25000, 50000, 75000, 100000) ORDER BY ts",
    explain:
      "Layering moves funds in clean round amounts through intermediaries. IN (...) filters exact values; amount % 5000 = 0 catches all round thousands.",
  },
  {
    id: "new-counterparty",
    title: "First-seen counterparties",
    scenario:
      "Onboarding data marks some counterparties as first-seen this month. Mule networks love fresh relationships — pull every transaction touching one.",
    dataset: "bank",
    prompt:
      "List transactions flagged as first-seen counterparties (is_new_cp = 1). Show customer, counterparty, amount, channel.",
    hint: "WHERE is_new_cp = 1 — the dataset already flags first sightings.",
    referenceSql:
      "SELECT customer, counterparty, amount, channel FROM transactions WHERE is_new_cp = 1 ORDER BY ts",
    explain:
      "New counterparties are a standard red flag — mule accounts and layering often route through fresh relationships. In production this flag comes from a counterparty-age lookup.",
  },

  // ---------- on-chain / Dune-style scenarios ----------
  {
    id: "chain-peel-trace",
    title: "Trace the peeling chain",
    scenario:
      "Chain analytics flagged 0xWhale01 — a wallet that received a large position and started peeling it through fresh addresses. Reconstruct the flow hop by hop, exactly like a Dune dashboard query.",
    dataset: "chain",
    prompt:
      "List every transfer sent FROM the whale or any peel-chain address (0xWhale01, 0xPeel01–0xPeel08), in time order. Show block_time, from_address, to_address, value.",
    hint: "WHERE from_address = '0xWhale01' OR from_address LIKE '0xPeel%' ORDER BY block_time.",
    referenceSql:
      "SELECT block_time, from_address, to_address, value FROM chain_transactions WHERE from_address = '0xWhale01' OR from_address LIKE '0xPeel%' ORDER BY block_time",
    explain:
      "A peeling chain moves value through sequential addresses, each forwarding ~90%. LIKE '0xPeel%' reconstructs the whole path in one query — the same pattern analysts run on ethereum.transactions in Dune.",
    tryOn: { label: "Try on Dune ↗", url: "https://dune.com" },
  },
  {
    id: "chain-mixer-exposure",
    title: "Who used the mixer?",
    scenario:
      "Compliance tagged 0xTornado01 as a high-risk mixer. Your exchange needs the counterparty list for its travel-rule review — who sent funds in, and where did withdrawals land?",
    dataset: "chain",
    prompt:
      "List all transfers INTO the mixer (to_address = '0xTornado01') and all transfers OUT of it. Show block_time, from_address, to_address, value, token.",
    hint: "WHERE to_address = '0xTornado01' OR from_address = '0xTornado01' ORDER BY block_time.",
    referenceSql:
      "SELECT block_time, from_address, to_address, value, token FROM chain_transactions WHERE to_address = '0xTornado01' OR from_address = '0xTornado01' ORDER BY block_time",
    explain:
      "Mixers pool and redistribute funds to break the trail. Screening both directions exposes depositors and fresh withdrawal addresses — on Dune this is a standard etherscan-style query.",
    tryOn: { label: "Try on Dune ↗", url: "https://dune.com" },
  },
  {
    id: "chain-usdc-movers",
    title: "Stablecoin whales",
    scenario:
      "The risk team wants the top USDC senders across all chains this month — stablecoins are the preferred laundering rail. Rank addresses by total USDC sent.",
    dataset: "chain",
    prompt:
      "Find the top 5 addresses by total USDC sent (token = 'USDC'). Show from_address and total value sent.",
    hint: "WHERE token = 'USDC' GROUP BY from_address ORDER BY total DESC LIMIT 5.",
    referenceSql:
      "SELECT from_address, SUM(value) AS total_sent FROM chain_transactions WHERE token = 'USDC' GROUP BY from_address ORDER BY total_sent DESC LIMIT 5",
    explain:
      "Stablecoins combine price stability with instant settlement — ideal for illicit movement. GROUP BY + SUM + LIMIT is the universal 'top movers' pattern across every chain dataset.",
    tryOn: { label: "Try on Dune ↗", url: "https://dune.com" },
  },
  {
    id: "chain-dormant-wake",
    title: "Dormant whale wakes up",
    scenario:
      "A wallet dormant for ~3 weeks suddenly burst into activity — classic compromised-key or sold-wallet pattern. Find every transaction it sent after day 20.",
    dataset: "chain",
    prompt:
      "List all transfers sent by 0xDormantWhale after January 21, 2025. Show block_time, to_address, value, token.",
    hint: "WHERE from_address = '0xDormantWhale' AND block_time >= '2025-01-21' ORDER BY block_time.",
    referenceSql:
      "SELECT block_time, to_address, value, token FROM chain_transactions WHERE from_address = '0xDormantWhale' AND block_time >= '2025-01-21' ORDER BY block_time",
    explain:
      "Dormancy-then-activity is a behavioural red flag in both banking and chain analytics. Text timestamps compare lexicographically — ISO dates make range filters trivial.",
    tryOn: { label: "Try on Dune ↗", url: "https://dune.com" },
  },
  {
    id: "kyc-tier-exposure",
    title: "Risk-tier exposure report",
    scenario:
      "The MLRO wants the quarterly exposure view: total payment volume split by each customer's KYC risk tier. This is the JOIN every real TM query starts with — ledger rows mean nothing without the risk context.",
    dataset: "bank",
    prompt:
      "Join transactions to the customers table and show total transaction volume per KYC risk tier, highest first. Columns: kyc_tier, total volume.",
    hint: "FROM transactions t JOIN customers c ON t.customer = c.name, then GROUP BY c.kyc_tier with SUM(t.amount).",
    referenceSql:
      "SELECT c.kyc_tier, SUM(t.amount) AS total_volume FROM transactions t JOIN customers c ON t.customer = c.name GROUP BY c.kyc_tier ORDER BY total_volume DESC",
    explain:
      "JOIN attaches the risk tier to every ledger row; GROUP BY + SUM aggregates exposure per tier. On a real core-banking schema this is a two-table join across millions of rows — the pattern is identical.",
  },
  {
    id: "same-day-burst",
    title: "Same-day transaction burst",
    scenario:
      "A velocity rule fired overnight: one customer pushed an unusual number of transactions inside a single day. Reproduce the detection logic — group by customer AND day, then keep only the bursts.",
    dataset: "bank",
    prompt:
      "Find customer + day combinations with 10 or more transactions. Show customer, the day, and the transaction count.",
    hint: "GROUP BY customer, date(ts) — then HAVING COUNT(*) >= 10.",
    referenceSql:
      "SELECT customer, date(ts) AS day, COUNT(*) AS txns FROM transactions GROUP BY customer, day HAVING txns >= 10 ORDER BY txns DESC",
    explain:
      "Velocity detection = GROUP BY a time bucket + HAVING a count threshold. date(ts) collapses timestamps into days; this is the exact shape of a rule-based TM scenario in any AML engine.",
  },
  {
    id: "nightly-batch",
    title: "The nightly batch job",
    scenario:
      "Your team automates monitoring: every night at 02:00 a scheduled job runs one report — daily transaction counts and volumes for the whole month. Write the query that job executes.",
    dataset: "bank",
    prompt:
      "Produce the daily monitoring report: for each calendar day, show the transaction count and total volume, oldest day first.",
    hint: "GROUP BY date(ts), COUNT(*) and SUM(amount), ORDER BY day.",
    referenceSql:
      "SELECT date(ts) AS day, COUNT(*) AS txns, SUM(amount) AS volume FROM transactions GROUP BY day ORDER BY day",
    explain:
      "Automation doesn't change the SQL — the same GROUP BY query a human runs ad-hoc becomes the scheduled job's output. In production this feeds dashboards and alert thresholds automatically.",
  },
  {
    id: "chain-exchange-inflow",
    title: "Where peeled money lands",
    scenario:
      "Chain analytics traced the peeling chain to its end: 0xExchangeHot1, a hot wallet. Compliance needs every inflow to that wallet — the cash-out point where illicit funds become spendable.",
    dataset: "chain",
    prompt:
      "List every transfer INTO 0xExchangeHot1. Show block_time, from_address, value, token — time order.",
    hint: "WHERE to_address = '0xExchangeHot1' ORDER BY block_time.",
    referenceSql:
      "SELECT block_time, from_address, value, token FROM chain_transactions WHERE to_address = '0xExchangeHot1' ORDER BY block_time",
    explain:
      "Following funds to their cash-out endpoint is core blockchain investigation — the same 'tracing to exchange deposit addresses' workflow analysts run on Arkham/Nansen labels and Dune queries.",
    tryOn: { label: "Try on Nansen ↗", url: "https://www.nansen.ai" },
  },
  {
    id: "chain-fanin-aggregation",
    title: "Fan-in: who collects from everyone?",
    scenario:
      "Your blockchain analytics vendor flagged an address receiving funds from dozens of unrelated wallets — a fan-in point where many sources converge. Exchange hot wallets and mixers both look like this. Quantify every aggregation point in the dataset before the typology report.",
    dataset: "chain",
    prompt:
      "Find every address that received transfers from at least 3 distinct senders. Show the receiving address and how many distinct sources fed it, biggest fan-in first.",
    hint: "GROUP BY to_address with COUNT(DISTINCT from_address), then HAVING >= 3.",
    referenceSql:
      "SELECT to_address, COUNT(DISTINCT from_address) AS sources FROM chain_transactions GROUP BY to_address HAVING COUNT(DISTINCT from_address) >= 3 ORDER BY sources DESC",
    explain:
      "COUNT(DISTINCT ...) inside HAVING is the fan-in detector — one address, many independent sources. This is the same aggregation heuristic behind 'mixer' and 'exchange' labels in Chainalysis/TRM clusters.",
    tryOn: { label: "Try on Dune ↗", url: "https://dune.com" },
  },

  // ---------- sanctions screening (OFAC SDN-format data) ----------
  {
    id: "screen-surname-sweep",
    title: "The inverted-list problem",
    scenario:
      "Your bank's screening queue just received 40 onboarding applicants. The compliance team loaded the OFAC SDN list into the screening table — but OFAC stores person names as 'SURNAME, Given', while applicants arrive as 'Given Surname'. First job: cast the widest sensible net — every applicant whose surname appears on the list.",
    dataset: "sanctions",
    prompt:
      "Find every applicant whose last_name matches an SDN *person's* surname (the text before the comma in sdn_list.name). Show applicant name, DOB, nationality and the matching SDN entry.",
    hint: "JOIN on upper(substr(s.name,1,instr(s.name,',')-1)) = upper(a.last_name) with s.entry_type='person'.",
    referenceSql:
      "SELECT a.full_name, a.dob, a.nationality, s.name AS sdn_name FROM screening_applicants a JOIN sdn_list s ON s.entry_type = 'person' AND upper(substr(s.name, 1, instr(s.name, ',') - 1)) = upper(a.last_name) ORDER BY a.id, s.name",
    explain:
      "OFAC person names are inverted ('SURNAME, Given'), so the surname lives before the comma — substr + instr extracts it. This sweep returns candidates, not verdicts: same-name different-person false positives are expected and get culled by DOB next.",
  },
  {
    id: "screen-dob-confirm",
    title: "DOB does the adjudicating",
    scenario:
      "The surname sweep returned candidates — now the real screening skill: confirm or reject each hit on date of birth. A sanctions match needs name AND biographical agreement, not just a shared surname.",
    dataset: "sanctions",
    prompt:
      "From the surname candidates, keep only DOB-confirmed matches — applicant DOB equals the SDN entry's DOB. Show applicant, matched SDN name and sanctions program.",
    hint: "Same surname join, plus a.dob = s.dob. Restrict to applicant_type='individual'.",
    referenceSql:
      "SELECT a.full_name, s.name AS sdn_name, s.program FROM screening_applicants a JOIN sdn_list s ON s.entry_type = 'person' AND upper(substr(s.name, 1, instr(s.name, ',') - 1)) = upper(a.last_name) AND a.dob = s.dob WHERE a.applicant_type = 'individual' ORDER BY a.id",
    explain:
      "Name + DOB is the classic two-factor sanctions match. Note what survived: 'Nabil Ben Attia' matched 'BEN ATTIA, Nabil Ben Mohamed Ben Ali' — middle-name variance is normal on real lists. What died: same-name/different-DOB duplicates, exactly the false positives screening teams adjudicate daily.",
  },
  {
    id: "screen-false-positives",
    title: "Audit the rejects",
    scenario:
      "Your MLRO wants the false-positive file before sign-off: which candidates did DOB rule out, and what did they collide with? This is the evidence trail a screening audit asks for.",
    dataset: "sanctions",
    prompt:
      "List every applicant who matched an SDN surname but FAILED the DOB check. Show applicant name, applicant DOB, the SDN name and the SDN DOB.",
    hint: "Same surname join, but WHERE a.dob <> s.dob.",
    referenceSql:
      "SELECT a.full_name, a.dob AS applicant_dob, s.name AS sdn_name, s.dob AS sdn_dob FROM screening_applicants a JOIN sdn_list s ON s.entry_type = 'person' AND upper(substr(s.name, 1, instr(s.name, ',') - 1)) = upper(a.last_name) WHERE a.dob <> s.dob ORDER BY a.id",
    explain:
      "Three applicants collided on surname alone — 'Vladimir Potanin' (b.1985 vs listed b.1961), a second 'Gulmurod Khalimov' (b.1990 vs b.1975) and 'Sergey Morozov' (b.1975 vs b.1959). Documenting WHY each was rejected is what makes screening defensible to an examiner.",
  },
  {
    id: "screen-entity-exposure",
    title: "Entity screening is containment, not equality",
    scenario:
      "Corporate applicants screen differently — entity names on the SDN list are natural-order strings, and a listed name can sit inside a longer legal name ('Wagner Group Logistics LLC' contains listed 'WAGNER GROUP'). Find every exposed company.",
    dataset: "sanctions",
    prompt:
      "For company applicants, find matches where either name contains the other (LIKE '%name%' both directions) against SDN entity entries. Show applicant, SDN entity, program.",
    hint: "s.entry_type='entity' AND (lower(a.full_name) LIKE '%'||lower(s.name)||'%' OR lower(s.name) LIKE '%'||lower(a.full_name)||'%').",
    referenceSql:
      "SELECT a.full_name AS applicant, s.name AS sdn_entity, s.program FROM screening_applicants a JOIN sdn_list s ON s.entry_type = 'entity' AND (lower(a.full_name) LIKE '%' || lower(s.name) || '%' OR lower(s.name) LIKE '%' || lower(a.full_name) || '%') WHERE a.applicant_type = 'company' ORDER BY a.id, s.name",
    explain:
      "Entity matching is substring containment in both directions — 'Air Koryo Trading Corporation' contains listed 'AIR KORYO'. Watch the near-misses that correctly did NOT match: 'Gazprom Export LLC' shares the Gazprom brand family but no listed entity name, and 'Nord Stream Trading' is clean. Brand adjacency is not a match.",
  },
  {
    id: "screen-program-map",
    title: "Which regimes are you exposed to?",
    scenario:
      "Compliance committee wants the exposure view: of the DOB-confirmed person matches, which sanctions programs do the listed entries fall under? One customer can appear under several programs — count each listing.",
    dataset: "sanctions",
    prompt:
      "For DOB-confirmed person matches, count matches per sanctions program. Show program and match count, most-exposed first.",
    hint: "Same confirmed-match join as the DOB check, then GROUP BY s.program.",
    referenceSql:
      "SELECT s.program, COUNT(*) AS confirmed_matches FROM screening_applicants a JOIN sdn_list s ON s.entry_type = 'person' AND upper(substr(s.name, 1, instr(s.name, ',') - 1)) = upper(a.last_name) AND a.dob = s.dob GROUP BY s.program ORDER BY confirmed_matches DESC, s.program",
    explain:
      "Russia-related programs dominate this queue — realistic, since EO14424 designations have flooded the SDN list since 2022. Programs are semicolon/composite strings on the real list; production systems normalize them into a separate table before reporting.",
  },

  // ---------- KYC / EDD risk scoring ----------
  {
    id: "kyc-edd-queue",
    title: "Rebuild the EDD queue from raw flags",
    scenario:
      "A new analyst inherited the KYC file refresh — 72 customer records, nine risk flags each, no pre-computed score. Your firm's rule: 4 or more flags means Enhanced Due Diligence. Rebuild the queue the MLRO expects.",
    dataset: "kyc",
    prompt:
      "Find customers with 4 or more risk flags (sum of pep_status, sanctions_flag, adverse_media, ownership_complexity, cash_intensity, cross_border, activity_mismatch, txn_spike, profile_change). Show id, name, flag count — highest first.",
    hint: "Add the nine flag columns together; WHERE sum >= 4 after aliasing or repeating the expression.",
    referenceSql:
      "SELECT id, name, (pep_status + sanctions_flag + adverse_media + ownership_complexity + cash_intensity + cross_border + activity_mismatch + txn_spike + profile_change) AS flag_count FROM kyc_customers WHERE (pep_status + sanctions_flag + adverse_media + ownership_complexity + cash_intensity + cross_border + activity_mismatch + txn_spike + profile_change) >= 4 ORDER BY flag_count DESC, name",
    explain:
      "Risk scoring in KYC is arithmetic over flags — the SQL IS the policy. In production these weights live in a rules table a compliance officer can tune without a developer; here the expression is the rule.",
  },
  {
    id: "kyc-incomplete-cdd",
    title: "The remediation queue",
    scenario:
      "Internal audit flagged a gap: high-risk customers whose CDD files are incomplete. Build the remediation list — customers who are either High country-risk or carry 3+ flags, AND have kyc_complete = 0.",
    dataset: "kyc",
    prompt:
      "List customers needing CDD remediation: kyc_complete = 0 AND (country_risk = 'High' OR flag count >= 3). Show id, name, country_risk, monthly_turnover — biggest exposure first.",
    hint: "Combine the flag-sum expression with OR logic against country_risk.",
    referenceSql:
      "SELECT id, name, country_risk, monthly_turnover FROM kyc_customers WHERE kyc_complete = 0 AND (country_risk = 'High' OR (pep_status + sanctions_flag + adverse_media + ownership_complexity + cash_intensity + cross_border + activity_mismatch + txn_spike + profile_change) >= 3) ORDER BY monthly_turnover DESC",
    explain:
      "Incomplete CDD on a risky customer is the worst combination — you can't evidence why you onboarded them. Ordering by turnover prioritises remediation by financial exposure, the standard MI ranking.",
  },
  {
    id: "kyc-pep-geography",
    title: "PEP exposure by geography",
    scenario:
      "The board asks a simple question every year: how many PEPs are on the book, and where? PEP status triggers senior-management approval — this report feeds the annual MLRO return.",
    dataset: "kyc",
    prompt:
      "List every customer flagged as a PEP (pep_status = 1) with their geography, country risk band and customer type.",
    hint: "WHERE pep_status = 1 — then ORDER BY for a clean report.",
    referenceSql:
      "SELECT name, geography, country_risk, customer_type FROM kyc_customers WHERE pep_status = 1 ORDER BY country_risk, name",
    explain:
      "PEP customers need enhanced approval and closer monitoring — the annual return counts them explicitly. Notice the mix: domestic PEPs (e.g., local politicians' businesses) are just as reportable as foreign ones.",
  },
  {
    id: "kyc-sanctions-adverse-priority",
    title: "Hard-stop priority list",
    scenario:
      "Two flags override everything else in the review manual: sanctions_flag and adverse_media. Any customer carrying either goes to the top of the queue regardless of score. Produce that list with turnover for context.",
    dataset: "kyc",
    prompt:
      "List customers with sanctions_flag = 1 OR adverse_media = 1. Show id, name, both flag values and monthly_turnover, highest turnover first.",
    hint: "WHERE sanctions_flag = 1 OR adverse_media = 1 — OR, not AND.",
    referenceSql:
      "SELECT id, name, sanctions_flag, adverse_media, monthly_turnover FROM kyc_customers WHERE sanctions_flag = 1 OR adverse_media = 1 ORDER BY monthly_turnover DESC",
    explain:
      "OR vs AND is the classic boolean trap — AND would return only customers with BOTH flags and silently drop most of the priority list. Sanctions hits especially may require immediate filing consideration, not just review.",
  },
  {
    id: "kyc-risk-band-census",
    title: "Risk-band census for the MI pack",
    scenario:
      "Month-end MI needs the whole book bucketed: Low (0-2 flags), Medium (3-4 flags), High (5+ flags). This is a CASE expression — the same construct used for every banded risk report in compliance.",
    dataset: "kyc",
    prompt:
      "Bucket all customers into risk bands by flag count (<=2 Low, 3-4 Medium, 5+ High) and count customers per band.",
    hint: "CASE WHEN flag_sum <= 2 THEN 'Low' WHEN flag_sum <= 4 THEN 'Medium' ELSE 'High' END, then GROUP BY the alias.",
    referenceSql:
      "SELECT CASE WHEN (pep_status + sanctions_flag + adverse_media + ownership_complexity + cash_intensity + cross_border + activity_mismatch + txn_spike + profile_change) <= 2 THEN 'Low' WHEN (pep_status + sanctions_flag + adverse_media + ownership_complexity + cash_intensity + cross_border + activity_mismatch + txn_spike + profile_change) <= 4 THEN 'Medium' ELSE 'High' END AS band, COUNT(*) AS customers FROM kyc_customers GROUP BY band ORDER BY band",
    explain:
      "CASE WHEN is SQL's if/else — the workhorse of banded reporting. Note the thresholds are a policy choice: this firm's bands differ from the EDD queue cutoff (4+), which is why MI reports and operational queues are built separately.",
  },

  // ---------- IBM HI-Small benchmark ledger ----------
  {
    id: "ibm-pattern-census",
    title: "The typology census",
    scenario:
      "Your team is benchmarking detection logic against the IBM Transactions-for-AML dataset — the standard academic AML corpus. First question: what does the laundering actually look like? Census the labelled patterns.",
    dataset: "ibm",
    prompt:
      "For all laundering transactions (is_laundering = 1), show each pattern's transaction count and total value moved, highest value first.",
    hint: "WHERE is_laundering = 1, GROUP BY pattern, SUM(amount_received).",
    referenceSql:
      "SELECT pattern, COUNT(*) AS txns, SUM(amount_received) AS total_value FROM ibm_trans WHERE is_laundering = 1 GROUP BY pattern ORDER BY total_value DESC",
    explain:
      "IBM's simulator injects five named typologies — Fan-In, Fan-Out, Cycle, Stacking, Scattering — the same vocabulary real TM rules use. This census is your baseline: any detection logic you build should recover these patterns from the unlabeled majority.",
  },
  {
    id: "ibm-laundering-accounts",
    title: "Who originates the dirty money?",
    scenario:
      "The investigator assignment: rank the accounts that originate laundering transactions by total value. This is the 'hot accounts' view every AML analytics team produces first.",
    dataset: "ibm",
    prompt:
      "Find the top 10 sender accounts (account column) by total laundering value sent. Show account, total value and transaction count.",
    hint: "WHERE is_laundering = 1 GROUP BY account ORDER BY SUM(amount_received) DESC LIMIT 10.",
    referenceSql:
      "SELECT account, SUM(amount_received) AS laundering_value, COUNT(*) AS txns FROM ibm_trans WHERE is_laundering = 1 GROUP BY account ORDER BY laundering_value DESC LIMIT 10",
    explain:
      "Sender-side aggregation surfaces the distribution hubs — Fan-Out mules and Cycle nodes dominate this ranking. In a real investigation this list becomes the account-freeze priority order.",
  },
  {
    id: "ibm-fanin-detect",
    title: "Detect fan-in without the label",
    scenario:
      "Labels are a luxury real banks don't have — that's the whole point of the benchmark. Try structural detection: which accounts receive from 6 or more DISTINCT sender accounts? Compare what you find against the Fan-In labels.",
    dataset: "ibm",
    prompt:
      "Find receiver accounts (account_to) fed by at least 6 distinct sender accounts. Show the receiver, number of distinct sources and total amount received.",
    hint: "GROUP BY account_to with COUNT(DISTINCT account) and HAVING >= 6.",
    referenceSql:
      "SELECT account_to AS collector, COUNT(DISTINCT account) AS sources, SUM(amount_received) AS total_in FROM ibm_trans GROUP BY account_to HAVING COUNT(DISTINCT account) >= 6 ORDER BY sources DESC",
    explain:
      "COUNT(DISTINCT ...) is the fan-in detector — and it doesn't need the is_laundering label. Expect overlap with labelled Fan-In collectors plus some legitimate high-fanin accounts: that's the false-positive reality of typology detection, and why analysts review rather than auto-file.",
  },
  {
    id: "ibm-cross-currency",
    title: "Currency-mismatch laundering",
    scenario:
      "A classic layering tell: value moving across currencies inside one payment chain. The IBM schema records both the received and paid currency per transaction — find the laundering rows where they differ.",
    dataset: "ibm",
    prompt:
      "List laundering transactions where receiving_currency differs from payment_currency. Show timestamp, sender account, receiver account, both amounts and both currencies.",
    hint: "WHERE is_laundering = 1 AND receiving_currency <> payment_currency.",
    referenceSql:
      "SELECT timestamp, account, account_to, amount_received, receiving_currency, amount_paid, payment_currency FROM ibm_trans WHERE is_laundering = 1 AND receiving_currency <> payment_currency ORDER BY timestamp",
    explain:
      "Cross-currency movement adds a conversion hop that obscures the trail — structuring schemes deliberately route USD→EUR→USD. The two amount columns exist precisely so analysts can spot when paid and received values diverge.",
  },
  {
    id: "ibm-stacking-window",
    title: "The same-day stacking detector",
    scenario:
      "IBM's 'Stacking' typology: several sub-threshold transfers landing on one account within a day, summing to a suspicious total. Write the generic detector — receiver + day buckets with 4+ wires totaling $20k+ — then see which labelled Stacking victims it catches.",
    dataset: "ibm",
    prompt:
      "Group transactions by receiver account and calendar day; keep buckets with 4 or more transactions AND total received >= 20000. Show account_to, day, wire count and day total.",
    hint: "GROUP BY account_to, date(timestamp) — HAVING COUNT(*) >= 4 AND SUM(amount_received) >= 20000.",
    referenceSql:
      "SELECT account_to, date(timestamp) AS day, COUNT(*) AS wires, SUM(amount_received) AS day_total FROM ibm_trans GROUP BY account_to, day HAVING COUNT(*) >= 4 AND SUM(amount_received) >= 20000 ORDER BY day_total DESC",
    explain:
      "This is a real rule-shaped query: time-bucket + count threshold + value threshold, the same triple every velocity/structuring rule encodes. It catches labelled Stacking victims — and possibly a few legitimate busy accounts, which is exactly why TM thresholds get tuned on precision, not just recall.",
  },

  // ---------- vessel & AIS screening ----------
  {
    id: "vessel-dark-activity",
    title: "Going dark before the port call",
    scenario:
      "OFAC advisories name AIS 'going dark' before sanctioned-port calls as a top evasion indicator. Your port-call feed records days_dark_before for every arrival — find the vessels that disappeared for a week or more.",
    dataset: "vessel",
    prompt:
      "List each vessel's name and its longest AIS-dark gap (days_dark_before) across all port calls. Keep vessels whose maximum gap is 10 days or more.",
    hint: "JOIN port_calls to vessels; GROUP BY vessel; HAVING MAX(days_dark_before) >= 10.",
    referenceSql:
      "SELECT v.name, MAX(c.days_dark_before) AS max_dark_days FROM port_calls c JOIN vessels v ON c.vessel_id = v.vessel_id GROUP BY v.vessel_id HAVING max_dark_days >= 10 ORDER BY max_dark_days DESC",
    explain:
      "Dark gaps cluster on sanctioned and watchlist tonnage — the pattern OFAC describes in its maritime advisories. A week+ of AIS silence followed by a port call is the 'gap-and-appear' signature; legitimate vessels don't lose transponders for days.",
  },
  {
    id: "vessel-flag-hop",
    title: "The flag-hopping register",
    scenario:
      "Flag state is the cheapest evasion lever — a vessel re-flags to a weak registry minutes before a risky port call. Count how many distinct flags each vessel has sailed under across the period.",
    dataset: "vessel",
    prompt:
      "For every vessel, count DISTINCT flag_state values across its port calls. List vessels that have used 3 or more different flags.",
    hint: "GROUP BY vessel_id, HAVING COUNT(DISTINCT flag_state) >= 3.",
    referenceSql:
      "SELECT c.vessel_id, COUNT(DISTINCT c.flag_state) AS flag_count, GROUP_CONCAT(DISTINCT c.flag_state) AS flags FROM port_calls c GROUP BY c.vessel_id HAVING flag_count >= 3 ORDER BY flag_count DESC",
    explain:
      "Watchlist tonnage cycles Panama→Palau→Comoros→Togo — registries with minimal oversight. Real owners don't re-flag four times in nine months; each hop is timed to shed sanctions exposure before a port call.",
  },
  {
    id: "vessel-sanctioned-port",
    title: "Non-designated ships at sanctioned ports",
    scenario:
      "The interesting exposure isn't the SDN-listed vessels — it's the clear-flagged ones still calling sanctioned-adjacent ports. Cross the port-call feed against the sanctions list.",
    dataset: "vessel",
    prompt:
      "List port calls to high-risk countries (Iran, Russia, North Korea, Syria, Myanmar, Cuba) made by vessels NOT marked SANCTIONED. Show date, vessel name, port, country and dark days.",
    hint: "WHERE country IN (...) AND v.sanctions_status <> 'SANCTIONED' — the join to vessels is the point.",
    referenceSql:
      "SELECT c.voyage_date, v.name, c.port, c.country, c.days_dark_before FROM port_calls c JOIN vessels v ON c.vessel_id = v.vessel_id WHERE c.country IN ('Iran','Russia','North Korea','Syria','Myanmar','Cuba') AND v.sanctions_status <> 'SANCTIONED' ORDER BY c.voyage_date",
    explain:
      "Watchlist vessels making sanctioned-port calls is the escalation trigger — 'not on the SDN list' doesn't make the corridor clean. These calls feed the SAR: the vessel isn't designated but the trade is.",
  },
  {
    id: "vessel-sts-dark",
    title: "STS transfers in the dark",
    scenario:
      "Ship-to-ship transfers are how sanctioned oil changes hands mid-ocean — the price-cap and sanctions regimes both treat opaque STS as a red flag, especially after an AIS gap.",
    dataset: "vessel",
    prompt:
      "Find port calls with an STS transfer AND a preceding dark period of 5+ days. Show date, vessel, port, country and dark days.",
    hint: "WHERE sts_transfer = 1 AND days_dark_before >= 5.",
    referenceSql:
      "SELECT c.voyage_date, v.name, c.port, c.country, c.days_dark_before FROM port_calls c JOIN vessels v ON c.vessel_id = v.vessel_id WHERE c.sts_transfer = 1 AND c.days_dark_before >= 5 ORDER BY c.voyage_date",
    explain:
      "Dark-then-STS is the double tell: the vessel hid its position, then exchanged cargo with another ship — breaking the documentation chain the price cap relies on. Both signals together are far stronger than either alone.",
  },

  // ---------- hawala / IVTS ----------
  {
    id: "hawala-unlicensed-volume",
    title: "The unlicensed agent ledger",
    scenario:
      "Two agents in the remittance feed hold no license. Unlicensed money transmission is a primary SAR category — quantify their flow before the MLRO meeting.",
    dataset: "hawala",
    prompt:
      "For each UNLICENSED agent, show transaction count and total USD volume across all its remittances.",
    hint: "JOIN remittances to remit_agents; WHERE license_status = 'UNLICENSED'; GROUP BY agent.",
    referenceSql:
      "SELECT a.name, a.country, COUNT(*) AS txns, ROUND(SUM(r.amount_usd),2) AS total_usd FROM remittances r JOIN remit_agents a ON r.agent_id = a.agent_id WHERE a.license_status = 'UNLICENSED' GROUP BY a.agent_id ORDER BY total_usd DESC",
    explain:
      "Karachi QuickCash and Hargeisa Money House move real volume with no license — that's not a monitoring problem, it's an illegal-money-transmission finding. The SAR cites the agent's unlicensed status, not just the amounts.",
  },
  {
    id: "hawala-subthreshold",
    title: "Under-$10k clustering",
    scenario:
      "Structuring works through remittance channels too — watch for receivers collecting many just-under-$10k transfers.",
    dataset: "hawala",
    prompt:
      "Find receivers with 3 or more remittances each under $10,000. Show receiver, hit count and total received.",
    hint: "WHERE amount_usd < 10000 GROUP BY receiver HAVING COUNT(*) >= 3.",
    referenceSql:
      "SELECT receiver, COUNT(*) AS hits, ROUND(SUM(amount_usd),2) AS total_usd FROM remittances WHERE amount_usd < 10000 GROUP BY receiver HAVING hits >= 3 ORDER BY hits DESC",
    explain:
      "The funnel receivers (Hassan Family, Priya Household, Mohammed Yusuf) collect a dozen sub-$10k wires each — the classic smurfing shape. Legitimate family support clusters too, which is why the settlement speed and channel decide whether it's hawala or remittance.",
  },
  {
    id: "hawala-fast-settle",
    title: "Same-day settlement is the tell",
    scenario:
      "Bank rails settle in 2-4 days; hawala settles same-day because no money actually crosses the border — value moves through trust. Rank agents by average settlement lag.",
    dataset: "hawala",
    prompt:
      "For each agent, compute average settle_lag_days and transaction count. List agents averaging under 1 day.",
    hint: "AVG(settle_lag_days) GROUP BY agent HAVING avg < 1.",
    referenceSql:
      "SELECT a.name, a.license_status, COUNT(*) AS txns, ROUND(AVG(r.settle_lag_days),2) AS avg_lag_days FROM remittances r JOIN remit_agents a ON r.agent_id = a.agent_id GROUP BY a.agent_id HAVING avg_lag_days < 1 ORDER BY avg_lag_days",
    explain:
      "The two unlicensed agents average ~0.4 days — money 'arrives' before it could possibly clear a bank corridor. Same-day settlement across borders is the mechanical signature of value transfer without fund movement.",
  },
  {
    id: "hawala-funnel",
    title: "The collection-node ranking",
    scenario:
      "Hawala collection works like a funnel — many senders feeding few receivers. Rank all receivers by total received volume to find the nodes.",
    dataset: "hawala",
    prompt:
      "Show the top 5 receivers by total USD received, with transaction counts.",
    hint: "GROUP BY receiver ORDER BY SUM(amount_usd) DESC LIMIT 5.",
    referenceSql:
      "SELECT receiver, COUNT(*) AS txns, ROUND(SUM(amount_usd),2) AS total_usd FROM remittances GROUP BY receiver ORDER BY total_usd DESC LIMIT 5",
    explain:
      "Three receivers absorb ~70% of the unlicensed-agent volume — Hassan Family, Priya Household and Mohammed Yusuf are collection nodes, not families. Legitimate remittance receivers spread thin; concentration is the detection signal.",
  },
];
