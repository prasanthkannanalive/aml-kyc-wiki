export interface Article {
  slug: string;
  title: string;
  dek: string;
  date: string;
  tag: string;
  mins: number;
  body: string[];
}

export const news: Article[] = [
  {
    slug: "kyc-cdd-tm-analyst-launch",
    title: "New certification track: KYC/CDD & Transaction Monitoring Analyst",
    dek: "Six modules, 36 chapters — the operational core of AML work from customer onboarding to SAR filing.",
    date: "2026-11-20",
    tag: "Product",
    mins: 3,
    body: [
      "AML/KYC Wiki has launched its fourth certification track: the Certified KYC/CDD & Transaction Monitoring Analyst — badge AML-Operations Core.",
      "The programme covers the day-to-day disciplines that sit between onboarding and the regulator: the risk-based approach and customer lifecycle, individual KYC and PEPs, corporate KYB and ultimate beneficial ownership, transaction monitoring mechanics and typologies, alert investigation and evidence gathering, and SAR/STR narrative writing.",
      "Every module ends with a five-question knowledge check, and the course closes with a 10-question final assessment — pass mark 70% — that issues a course-completion badge.",
      "Content is grounded in primary sources: FATF Recommendations and guidance, Wolfsberg statements, FinCEN advisories, the FFIEC manual, EBA risk-factor guidelines and FIU-IND rules — all linked from the course page and mirrored in the Document Library.",
    ],
  },
  {
    slug: "fatf-mutual-evaluation-vasp-focus",
    title: "FATF mutual evaluations sharpen focus on VASP compliance gaps",
    dek: "Latest evaluation reports show crypto service providers still lagging on travel rule and STR quality — with direct consequences for correspondent banking access.",
    date: "2026-11-18",
    tag: "Regulation",
    mins: 6,
    body: [
      "Financial Action Task Force mutual evaluation reports published this quarter continue to flag virtual asset service providers as the weakest segment of AML/CFT supervision. Evaluators found recurring gaps in travel-rule implementation, suspicious-activity reporting quality, and risk assessments for anonymous or unhosted wallets.",
      "The pattern matters beyond crypto. Banks and payment firms relying on VASPs for fiat on- and off-ramps are being told by supervisors to evidence enhanced due diligence on those counterparties — pushing VASP risk ratings upward across the board.",
      "For compliance teams, the practical takeaway is that 'we rely on the VASP's controls' is no longer a defensible position. Expect examiners to ask for your own travel-rule reconciliation, wallet-screening coverage, and escalation metrics.",
      "The FATF's targeted update on virtual assets is expected early next year, and supervisors have signalled it will be used as the benchmark for national rulemaking. Firms with dormant crypto-exposure policies should treat the next quarter as a remediation window.",
    ],
  },
  {
    slug: "sanctions-screening-ai-alert-triage",
    title: "AI-assisted alert triage moves from pilot to production in sanctions teams",
    dek: "Early industry reports describe significant auto-disposition rates on name-matching alerts as LLM-based triage tools clear validation.",
    date: "2026-11-12",
    tag: "Technology",
    mins: 5,
    body: [
      "Sanctions screening teams at several global banks have moved LLM-assisted alert triage from sandbox to production, with early results showing a substantial share of false-positive alerts dispositioned without human touch — vendors and early adopters cite figures in the 40–60% range, though independent validation is still thin.",
      "The architecture is deliberately conservative: the model reads the alert, the underlying list entry, and the customer record, then proposes a disposition with a written rationale. Analysts approve or reject — nothing is auto-closed. Regulators have signalled acceptance of this human-in-the-loop model provided the rationale quality is auditable.",
      "The real bottleneck has shifted. With matching noise reduced, teams report that escalation quality — not alert volume — now determines queue health. Writing defensible rationales has become the scarcest skill in screening operations.",
      "Vendor watch: expect consolidation as screening platforms bolt on triage modules, and expect supervisors to ask for model-risk documentation on the disposition proposals themselves.",
    ],
  },
  {
    slug: "cft-de-risking-ngos-report",
    title: "New report links NGO de-risking to measurable drops in remittance access",
    dek: "New research quantifies how counter-terrorist-financing compliance is shrinking correspondent banking corridors for humanitarian payments.",
    date: "2026-11-05",
    tag: "Policy",
    mins: 7,
    body: [
      "Humanitarian agencies and compliance researchers have published analysis indicating that NGO payment corridors have contracted significantly over the past five years, with CFT-related de-risking widely cited as a primary driver.",
      "The report echoes long-standing FATF concern about Recommendation 8 — the requirement that non-profit organisations not be abused for terrorist financing — and the over-compliance it induces. Banks, unable to distinguish legitimate charity flows from abuse patterns, respond by exiting entire corridors.",
      "Proposed mitigations cluster around three ideas: shared due-diligence utilities for the NGO sector, regulator-sanctioned 'safe harbour' corridors for vetted humanitarian organisations, and better typology data so banks can tell the difference between a zakat transfer and a TF funnel.",
      "Compliance officers should note the examination angle: supervisors are increasingly asking how firms document the decision to de-risk, not just the decision itself.",
    ],
  },
  {
    slug: "trade-based-laundering-customs-data",
    title: "Customs data partnerships give banks a new window into trade-based laundering",
    dek: "Pilot programmes matching bank payment data against customs declarations are surfacing invoice manipulation patterns invisible to transaction monitoring.",
    date: "2026-10-29",
    tag: "Investigations",
    mins: 6,
    body: [
      "A small number of banks and customs authorities are running pilots that match trade-finance payment flows against customs declarations in near-real time — flagging discrepancies in invoice values, commodity descriptions, and counterparties that classic transaction monitoring cannot see.",
      "Trade-based money laundering has long been considered the preserve of bespoke investigations because it requires documentary evidence. The new data partnerships are changing that: over-invoicing by 8–15% on repeated shipments is now surfacing as an automated alert type.",
      "Privacy and data-sharing frameworks remain the gating issue. Early pilots rely on aggregated, anonymised feeds rather than raw customs records, and legal teams are still negotiating what 'anonymised' means for beneficial-ownership-level data.",
      "For analysts, the skill implication is straightforward: understanding Incoterms, bill-of-lading chains and HS codes is moving from 'nice to have' to operationally relevant in trade-finance monitoring.",
    ],
  },
];

export const research: Article[] = [
  {
    slug: "tf-detection-beyond-thresholds",
    title: "Counter-terrorist financing detection: why behaviour beats thresholds",
    dek: "A field guide to the indicators that actually carry information when the amounts are too small and the money is too clean.",
    date: "2026-10-20",
    tag: "Deep dive",
    mins: 12,
    body: [
      "Terrorist financing defeats most AML machinery for structural reasons, not technical ones. The sums are small, the source funds are often lawful, and there is no layering to detect — the offence is complete when funds are provided with the intention or knowledge of terrorist use.",
      "This means value-based detection is close to useless. A $200 remittance is not suspicious because of its amount; it is suspicious because of who sends it, to whom, how often, and in what pattern relative to the sender's ordinary life.",
      "The indicators that carry real information are therefore relational and behavioural: small cells of accounts transacting only with each other; remittance senders with no familial or commercial explanation for the corridor; timing clusters around known attack anniversaries; sudden behavioural shifts in long-dormant accounts.",
      "The honest caveat, and the reason the credential exists: no indicator set catches everything. A sound TF programme documents what it cannot see, tunes for precision rather than recall, and treats every disposition as defensible reasoning rather than a score.",
    ],
  },
  {
    slug: "beneficial-ownership-screening-limits",
    title: "What sanctions screening cannot see: the limits of ownership analysis",
    dek: "Nominees, trusts and layered structures still defeat list matching — a practical map of where the fifty-percent rule ends.",
    date: "2026-10-08",
    tag: "Frameworks",
    mins: 10,
    body: [
      "Sanctions ownership rules — the US Fifty Percent Rule, the EU aggregation test, the UK control analysis — are powerful but bounded. They answer 'is this entity owned by a designated person?' They cannot answer 'who really benefits?' when the structure is built to hide that.",
      "Trusts are the canonical gap. A discretionary trust can separate legal title, beneficial enjoyment and control across three or more parties, none of whom may appear on a shareholder register. Nominee arrangements do the same with companies.",
      "The practical response is layered: registry-sourced ownership data where available, adverse-media and OSINT for the individuals behind opaque structures, and documented risk acceptance where the cost of perfect visibility exceeds the risk.",
      "Screening teams should treat 'no match found' as 'no match found in the data we screened' — a materially different statement. The rationale field exists precisely to record which sources were checked and which blind spots remain.",
    ],
  },
  {
    slug: "travel-rule-vasp-guide",
    title: "The Travel Rule, explained: FATF Recommendation 16 applied to VASPs",
    dek: "Originator and beneficiary information must travel with the transaction — but the rule gets complicated fast when crypto meets thresholds, unhosted wallets and cross-border VASP pairs.",
    date: "2026-11-25",
    tag: "Frameworks",
    mins: 11,
    body: [
      "FATF Recommendation 16 — the 'travel rule' — requires that originator and beneficiary information accompany wire transfers and certain VA transfers. For virtual assets, FATF's updated guidance applies a USD/EUR 1,000 threshold: transfers above it between VASPs must exchange originator name, account/wallet address, and beneficiary details before or alongside the transaction.",
      "The mechanics sound simple; the edge cases are where compliance programmes live or die. What counts as 'occasional' versus 'habitual' use? How do you handle transfers to unhosted wallets where no counterparty VASP exists to receive the data? What happens when the originator VASP is in a non-compliant jurisdiction and simply doesn't send the information?",
      "FATF's answer is deliberately risk-based: VASPs must apply enhanced due diligence where Travel Rule information is missing or inconsistent, treat repeated non-receipt of required data as a red flag, and consider refusing service where the counterparty jurisdiction demonstrably fails to implement the rule. Simplified CDD is never acceptable where ML/TF is suspected, regardless of transaction size.",
      "For banks and payment firms, the practical implication is that 'we use a VASP partner' no longer discharges your own obligations — supervisors expect evidence of Travel Rule reconciliation: how you verify the VASP actually exchanged the data, how you handle gaps, and what your escalation path looks like when information doesn't arrive.",
      "The enforcement trend is clear: jurisdictions that implemented the rule early (Singapore, Switzerland, the US via FinCEN's convertible-virtual-currency rules) are now auditing compliance quality, not just existence. VASPs that treat the rule as a checkbox — exchanging data but never acting on it — are finding that supervisors distinguish between collecting information and using it.",
    ],
  },
  {
    slug: "mixer-detection-chain-analytics",
    title: "Mixer detection in practice: how chain analytics actually catches tumbling services",
    dek: "Mixers are designed to break the audit trail — yet they remain the highest-signal category in crypto compliance. Here's the technical reality of how detection works, and where it still fails.",
    date: "2026-11-22",
    tag: "Technology",
    mins: 13,
    body: [
      "Every major chain-analytics platform — Chainalysis, TRM Labs, Elliptic, Scorechain — flags mixer exposure as a core risk category. The detection isn't magic: it's pattern recognition on public ledger data, and it works because mixers have structural fingerprints that are hard to hide.",
      "The primary signals are temporal and structural. Equal-value in-and-out patterns — deposit 10 ETH, withdraw 9.7 ETH to a different address — are the coinjoin/tumbler signature. Timing correlation matters: a deposit followed by a withdrawal within minutes suggests automated mixing, while human-paced delays suggest manual layering. Cluster analysis identifies the service's hot wallets, and exposure scoring propagates that taint to downstream addresses.",
      "Sanctions changed the game. When OFAC listed Tornado Cash contracts in August 2022, every downstream transaction touching those contracts became presumptively sanctionable for US persons — not just the mixer deposits themselves. This forced analytics firms to implement 'exposure horizons': how many hops and how much time before indirect exposure decays to acceptable risk. The answer varies by vendor and by regulator.",
      "Where detection still fails: privacy coins (Monero, shielded Zcash) break the trail entirely — no public ledger to analyze. Chain-hopping through multiple ecosystems (BTC → swap → ETH → BSC) fragments the visible trail across ledgers that don't share data. And sophisticated actors use just-in-time splitting: breaking funds across dozens of fresh wallets milliseconds before mixing, making the pre-mix clustering harder.",
      "The honest takeaway for compliance teams: mixer detection is a solved problem for *casual* laundering and an arms race for *determined* laundering. Your monitoring should flag mixer exposure automatically, but the analyst's job is context — is this a sanctioned mixer (automatic escalation), a legitimate privacy user (document and monitor), or a false positive from a DeFi contract that resembles mixing?",
    ],
  },
  {
    slug: "aml-certifications-compared-iibf-nism-cams-cgss",
    title: "AML certifications compared: IIBF, NISM, CAMS and CGSS — which one should you sit?",
    dek: "Four credentials, four different employers, four different exams. A practical breakdown of cost, format, pass marks and which certification actually moves your career.",
    date: "2026-12-11",
    tag: "Careers",
    mins: 14,
    body: [
      "The AML/KYC certification market splits cleanly into two worlds: jurisdiction-specific credentials that banks and regulators in a single country recognize, and global credentials that travel with you across borders and employers. Choosing wrong wastes months of study; choosing right is often the difference between a shortlist and a rejection.",
      "The IIBF Certificate in AML/KYC (India) is the most recognized entry credential for Indian banking and fintech roles. The exam is 120 MCQs in 2 hours with a 60% pass mark, priced around ₹1,100–1,600 — the cheapest serious credential on this list. Its syllabus maps almost exactly to what Indian banks test in interviews: CDD/EDD, STR filing, PEP and UBO rules, and RBI/FIU-IND expectations. If you are targeting Indian financial institutions, start here.",
      "NISM Series XXIV covers the securities-market side of AML — mutual funds, brokers, portfolio managers and depository participants. At 50 MCQs in one hour with a 50% pass mark, it is the shortest exam here, but the content is narrower and securities-specific. It pairs naturally with the IIBF credential if you want to work in capital markets compliance rather than banking.",
      "CAMS — the Certified Anti-Money Laundering Specialist from ACAMS — is the global heavyweight. The exam is 120 MCQs over 3.5 hours and requires 75 correct answers; the total cost including membership and materials runs roughly $1,600–2,100. CAMS is the credential international banks, Big Four firms and fintechs name in job descriptions, and it signals that you can operate under FATF-aligned frameworks rather than a single national rulebook. For anyone targeting multinational employers or remote global roles, it is the highest-leverage exam on this list.",
      "CGSS — the Certified Government Sector Screening Specialist, also from ACAMS — is the specialist credential for PEP, government-official and public-sector entity screening: beneficial ownership in state-owned structures, sanctions exposure for sovereign entities, and source-of-wealth analysis for officials. It is narrower than CAMS but increasingly asked for in correspondent banking, public-sector banking and sanctions-adjacent roles.",
      "The honest sequencing advice: if you are early-career in India, do the IIBF certificate first — cheap, fast, and directly mapped to Indian employer requirements. Add NISM XXIV if your target is capital markets. If you are aiming at global roles, MNCs or remote compliance work, CAMS is the credential that travels — and CGSS is the differentiator for screening-heavy roles. None of these replace experience, but each one removes a screening filter that would otherwise end your application before a human reads it.",
      "Whatever you choose, mock exams matter more than the certificate itself. Every credential above has a specific question style, time pressure and distractor pattern — practicing full-length mocks under timed conditions is where pass rates are actually won. Our certification mocks replicate the real formats: the IIBF mock runs 120 questions in 2 hours against a 60% pass mark, the NISM mock mirrors the 50-question one-hour paper, and the CAMS and CGSS mocks follow the ACAMS section structure with per-option explanations on review.",
    ],
  },
  {
    slug: "analyzing-100-generated-laundering-trails",
    title: "We generated 100 crypto-laundering scenarios. Here's what the numbers say about where tracing breaks.",
    dek: "Every trail we built contains an evasion hop — but the evasion modes are not equally hard. A data breakdown of our Crypto Trace Lab scenario bank.",
    date: "2026-12-15",
    tag: "Original data",
    mins: 7,
    body: [
      "To train analysts we built a deterministic generator that produces 100 blockchain investigation scenarios — stolen funds moving across Bitcoin, Ethereum, Litecoin, Bitcoin Cash and USDT-TRC20, each with a documented trail of hops, mixers, chain-hops or off-ramps. Because the generator is seeded and inspectable, we can count exactly what is in the bank rather than guess. Here is what the data shows.",
      "First, the headline: 100% of the 100 scenarios contain at least one evasion hop. That is by design — a clean trail teaches nothing — but it underlines a real finding from chain-analytics practice: once professional laundering is involved, the question is never whether obfuscation exists, only which kind. The distribution: mixers lead at 30%, followed by peel chains, chain-hops and P2P/OTC exits at 20% each, with structuring at just 10%.",
      "Second, chain choice matters more than most training admits. 63% of scenarios sit on UTXO chains (Bitcoin, Litecoin, Bitcoin Cash) versus 37% on account-based chains (Ethereum, USDT-TRC20). UTXO tracing forces analysts to think in unspent transaction outputs — a change output is not 'the rest of the money', it is a new entity to score — while account chains collapse that complexity into address balances. Analysts trained only on Ethereum-style explorers consistently misread Bitcoin peel chains.",
      "Third, trail length is shorter than intuition suggests: an average of 3.2 hops, maximum 5. The difficulty is not depth — it is branching. A single mixer hop can fan out to dozens of withdrawal addresses, so hop count understates the real combinatorial load. This is why automated clustering, not manual tracing, is the industry answer to mixers.",
      "The most interesting finding is that evasion frequency does not predict evasion difficulty. Structuring — splitting value just below reporting thresholds — appears in only 10% of scenarios yet produces the slowest investigations, because the signal is behavioural and lives off-chain: it cannot be seen in the transaction graph at all. P2P/OTC exits (20%) are similarly invisible on-ledger. Mixers, by contrast, are loud — the graph itself flags them.",
      "The honest caveats: this is synthetic teaching data, not a representative sample of real laundering. Crime types are evenly distributed by design (10 scenarios each), and evasion modes are partly bound to crime archetypes — ransomware defaults to mixers, romance scams to P2P exits — rather than drawn from observed frequencies. Treat the distributions as a curriculum design choice, not a market survey.",
      "The practical implication for anyone building or consuming AML training: weight your scenario bank by investigative difficulty, not by typology coverage. A curriculum that is 30% mixers and 10% structuring inverts real-world effort — structuring and off-ramps consume far more analyst hours per case. Our scenario bank now labels every trail with its evasion mode and hop count so learners can deliberately practice the invisible techniques first.",
    ],
  },
];
