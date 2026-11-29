import { MODULE_QUIZZES, type ModuleQuizQuestion } from "./module-quizzes";
import { getCourse } from "./content";

/**
 * Per-chapter knowledge checks.
 *
 * A chapter has a quiz "ON" simply by having an entry in CHAPTER_QUIZZES
 * keyed `"<course-slug>/<chapter-num>"`. Chapters without an entry behave
 * exactly as before — read and move on.
 *
 * CHAPTER_QUIZ_GATE controls progression gating: when true, a signed-in
 * reader cannot open the chapter that follows a quiz-bearing chapter until
 * they pass that quiz (recorded as `quizpass:<slug>/<num>` in their progress).
 * Set to false to keep quizzes as optional practice with no locking.
 * Guests are never locked — they cannot save progress anyway.
 */
export const CHAPTER_QUIZ_GATE = true;

/** Minimum fraction of questions correct to count as a pass (0.6 = 60%). */
export const CHAPTER_QUIZ_PASS_RATIO = 0.6;

export function chapterQuizKey(slug: string, num: string): string {
  return `${slug}/${num}`;
}

export function getChapterQuiz(
  slug: string,
  num: string
): ModuleQuizQuestion[] | undefined {
  return CHAPTER_QUIZZES[chapterQuizKey(slug, num)];
}

export function hasChapterQuiz(slug: string, num: string): boolean {
  return CHAPTER_QUIZZES[chapterQuizKey(slug, num)] !== undefined;
}

export function quizPassed(
  progress: Record<string, string> | null | undefined,
  slug: string,
  num: string
): boolean {
  return !!progress?.[`quizpass:${chapterQuizKey(slug, num)}`];
}

/**
 * Is this chapter locked for a signed-in reader?
 * Locked when the previous chapter has a quiz that hasn't been passed —
 * unless the reader already opened this chapter before (grandfathered).
 */
export function isChapterLocked(
  progress: Record<string, string> | null | undefined,
  slug: string,
  prevNum: string | null,
  currentNum?: string
): boolean {
  if (!CHAPTER_QUIZ_GATE || !progress || !prevNum) return false;
  if (!hasChapterQuiz(slug, prevNum)) return false;
  if (quizPassed(progress, slug, prevNum)) return false;
  if (currentNum && progress[`chapter:${chapterQuizKey(slug, currentNum)}`]) {
    return false;
  }
  return true;
}

export const CHAPTER_QUIZZES: Record<string, ModuleQuizQuestion[]> = {
  "fraud-prevention/1.5": [
    {
      q: "In the fraud lifecycle, the stage where stolen credentials or funds are first obtained is called:",
      options: [
        "Placement",
        "Initial access / harvesting",
        "Layering",
        "Integration",
      ],
      answer: 1,
      explain: [
        "Wrong — placement is the money-laundering term for introducing illicit funds into the system.",
        "Correct — fraud typically starts with harvesting: phishing, credential theft, social engineering or malware to gain access.",
        "Wrong — layering is moving and disguising funds through multiple transactions to break the audit trail.",
        "Wrong — integration is the final stage where 'clean' funds re-enter the legitimate economy.",
      ],
    },
    {
      q: "'First-party fraud' differs from 'third-party fraud' because the perpetrator:",
      options: [
        "Uses someone else's identity documents",
        "Misuses their own genuine identity or account",
        "Always operates through a mule network",
        "Only commits fraud against banks, never customers",
      ],
      answer: 1,
      explain: [
        "Wrong — using someone else's identity is third-party fraud.",
        "Correct — first-party fraud means the account holder themselves abuses their own genuine identity (e.g., false claims, bust-out).",
        "Wrong — mule networks are a delivery mechanism, not the definition of first-party fraud.",
        "Wrong — first-party fraud is usually customer-against-institution but can target merchants too.",
      ],
    },
    {
      q: "Why does the industry distinguish 'attempted' from 'actual' fraud loss?",
      options: [
        "Attempted fraud is always more damaging than actual loss",
        "It separates control failures from control successes and prevents loss statistics being inflated",
        "Regulators only require reporting of attempted fraud",
        "There is no practical difference — the terms are interchangeable",
      ],
      answer: 1,
      explain: [
        "Wrong — attempted fraud that is blocked typically causes no loss; actual loss is the realised cost.",
        "Correct — the distinction measures control effectiveness: blocked attempts show controls working; realised losses show gaps.",
        "Wrong — SAR regimes generally require reporting suspicious activity regardless of whether loss occurred.",
        "Wrong — conflating the two corrupts loss metrics and hides whether controls are working.",
      ],
    },
  ],
  "sanctions-screening/1.5": [
    {
      q: "Sanctions cost financial institutions mainly through:",
      options: [
        "Fines only — there are no other costs",
        "Fines, remediation programmes, lost business, frozen assets and reputational damage",
        "Higher IT costs for screening software alone",
        "Increased staffing requirements with no financial impact",
      ],
      answer: 1,
      explain: [
        "Wrong — fines are the headline but typically the smallest component of total cost.",
        "Correct — the true cost is multi-dimensional: penalties, multi-year remediation, customer attrition, frozen balances and brand damage.",
        "Wrong — software spend is minor compared to remediation and business loss.",
        "Wrong — staffing is one cost among many; the claim that there is 'no financial impact' is false.",
      ],
    },
    {
      q: "A 'strict liability' sanctions regime means the institution:",
      options: [
        "Is liable only if it intended to breach sanctions",
        "Can be penalised for violations even without proven intent or knowledge",
        "Cannot be fined if it had a screening programme in place",
        "Is automatically exempt if the counterparty is in a low-risk country",
      ],
      answer: 1,
      explain: [
        "Wrong — strict liability removes the need to prove intent; negligence or process failure suffices.",
        "Correct — OFAC-style regimes hold institutions responsible for violations even when unintentional, which is why robust screening matters.",
        "Wrong — having a programme helps demonstrate good faith but does not grant immunity from strict liability.",
        "Wrong — counterparty geography does not exempt an institution from strict liability.",
      ],
    },
    {
      q: "Which is a typical indirect cost of a sanctions enforcement action?",
      options: [
        "Only the fine amount appears in the annual report",
        "Deferred business expansion, enhanced due diligence costs and customer de-risking",
        "No indirect costs exist once the fine is paid",
        "Sanctions actions never affect share price or funding costs",
      ],
      answer: 1,
      explain: [
        "Wrong — enforcement actions have wide ripple effects far beyond the headline fine.",
        "Correct — banks defer growth, spend heavily on remediation, and de-risk entire customer segments after an action.",
        "Wrong — indirect costs often exceed the fine over the following years.",
        "Wrong — markets routinely price enforcement risk into valuation and funding.",
      ],
    },
  ],
  "counter-terrorist-financing/1.4": [
    {
      q: "Why do standard AML transaction-monitoring rules often miss terrorist financing?",
      options: [
        "Terrorist financing always involves amounts too large to monitor",
        "TF typically uses small, frequent, seemingly legitimate transfers that look like normal activity",
        "Terrorist funds never pass through regulated institutions",
        "Monitoring systems are only designed for fraud detection",
      ],
      answer: 1,
      explain: [
        "Wrong — TF often involves many small amounts precisely to stay under thresholds.",
        "Correct — structuring below reporting thresholds and commingling with legitimate funds makes TF patterns resemble ordinary activity.",
        "Wrong — TF does flow through banks, MSBs and increasingly virtual assets; 'never' is false.",
        "Wrong — AML monitoring covers money laundering typologies too, but its thresholds and patterns are tuned to ML, not TF.",
      ],
    },
    {
      q: "The key difference between ML and TF risk profiles is that TF:",
      options: [
        "Always involves huge sums moved quickly",
        "Can be motivated by ideology rather than profit, so amounts may be modest and patience is unlimited",
        "Only occurs through informal value transfer systems",
        "Is easier to detect because it always uses shell companies",
      ],
      answer: 1,
      explain: [
        "Wrong — many TF operations run on small donations and stipends collected over years.",
        "Correct — the non-profit motive means there is no 'too small' threshold logic; even modest funds sustain operations indefinitely.",
        "Wrong — banks and digital payment channels are heavily used for TF collection.",
        "Wrong — shell companies are an ML typology; TF more often uses charities, MVTS and social media fundraising.",
      ],
    },
    {
      q: "A customer gives regular small cash deposits that are immediately wired abroad to a conflict-zone NGO. The strongest TF indicator is:",
      options: [
        "The deposits are too small to matter",
        "Repeated sub-threshold cash deposits funnelled to a high-risk jurisdiction endpoint",
        "NGOs are always legitimate so there is no risk",
        "Wire transfers are inherently suspicious regardless of beneficiary",
      ],
      answer: 1,
      explain: [
        "Wrong — aggregated sub-threshold deposits are a classic structuring pattern; individually small but collectively significant.",
        "Correct — the combination of smurfed cash in and wires to a high-risk endpoint is the textbook TF flow.",
        "Wrong — legitimate status must be verified; 'always legitimate' is exactly the assumption TF exploits.",
        "Wrong — wires themselves are normal; the pattern of origin and destination creates the risk.",
      ],
    },
  ],
  "financial-intelligence-trafficking/1.6": [
    {
      q: "Financial intelligence in trafficking investigations primarily means:",
      options: [
        "Guessing where the money is hidden",
        "Systematically analysing financial flows, records and transaction patterns to expose the criminal enterprise",
        "Only reviewing the victim's bank statements",
        "Relying on informant tips without documentary evidence",
      ],
      answer: 1,
      explain: [
        "Wrong — intelligence work is evidence-driven analysis, not guesswork.",
        "Correct — FI converts financial records into evidence: mapping flows, identifying network nodes, quantifying proceeds.",
        "Wrong — victim statements matter, but the enterprise's financial infrastructure is the analytical target.",
        "Wrong — tips are leads; financial intelligence builds the documented case.",
      ],
    },
    {
      q: "In trafficking network analysis, a 'hub' account is typically:",
      options: [
        "The trafficker's personal savings account",
        "A collection or consolidation point where many small flows merge before onward movement",
        "An account belonging to a victim",
        "Any account with a large balance",
      ],
      answer: 1,
      explain: [
        "Wrong — personal accounts are endpoints; hubs aggregate across many sources.",
        "Correct — hubs are consolidation nodes: many small in-flows (from victims, cells, platforms) funnel to one out-flow point.",
        "Wrong — victims are usually sources of small remittances or targets of control, not hubs.",
        "Wrong — balance size is irrelevant; the topology of flows defines a hub.",
      ],
    },
    {
      q: "Why is layering especially common in trafficking proceeds compared to other crimes?",
      options: [
        "Traffickers prefer complex schemes for their own sake",
        "Proceeds are generated continuously in small amounts across many jurisdictions, requiring constant movement and disguise",
        "Layering is legally required for all cross-border payments",
        "It is not — trafficking proceeds are always integrated immediately",
      ],
      answer: 1,
      explain: [
        "Wrong — complexity serves obfuscation, not aesthetics.",
        "Correct — continuous, geographically dispersed, small-value revenue makes ongoing layering necessary to avoid detection.",
        "Wrong — layering is a concealment technique, not a legal requirement.",
        "Wrong — immediate integration is rare; the dispersed revenue model demands layering.",
      ],
    },
  ],
  "kyc-cdd-tm-analyst/1.6": [
    {
      q: "A customer risk rating should primarily drive:",
      options: [
        "The interest rate charged on their account",
        "The depth of CDD/EDD applied and the intensity of ongoing monitoring",
        "How often they receive marketing emails",
        "Whether they are allowed to use mobile banking",
      ],
      answer: 1,
      explain: [
        "Wrong — pricing is a commercial decision, not a risk control.",
        "Correct — risk rating determines control intensity: low risk gets simplified CDD, high risk gets EDD and enhanced monitoring.",
        "Wrong — marketing frequency has nothing to do with ML/TF risk controls.",
        "Wrong — channel access is a product decision; monitoring depth is the risk-driven control.",
      ],
    },
    {
      q: "A 'trigger event' in a risk rating model typically causes:",
      options: [
        "Immediate account closure without review",
        "Re-assessment of the customer's risk rating and possible tier change",
        "Automatic SAR filing regardless of context",
        "No action — ratings are fixed at onboarding",
      ],
      answer: 1,
      explain: [
        "Wrong — closure is a last resort after review, not an automatic trigger response.",
        "Correct — triggers (PEP status, adverse media, unusual activity, sanctions match) force re-scoring and possible tier migration.",
        "Wrong — triggers prompt review; SAR filing requires its own suspicion threshold.",
        "Wrong — pKYC models exist precisely because ratings must change over the relationship.",
      ],
    },
    {
      q: "Manual risk-rating overrides require which control set?",
      options: [
        "None — analysts can adjust ratings freely",
        "Documented rationale, approval authority and audit trail",
        "Only a verbal explanation to the customer",
        "A second analyst's signature with no record",
      ],
      answer: 1,
      explain: [
        "Wrong — unregulated overrides are a classic examination finding.",
        "Correct — overrides need written justification, defined approval thresholds and a complete audit trail.",
        "Wrong — customer communication is not a control on the rating itself.",
        "Wrong — the signature without documentation still fails the audit-trail requirement.",
      ],
    },
  ],
  "virtual-asset-compliance/1.4": [
    {
      q: "Under the FATF 'Travel Rule', virtual asset transfers above the threshold must include:",
      options: [
        "Only the transaction hash",
        "Originator and beneficiary information (name and account/wallet identifier)",
        "The sender's passport copy",
        "No information — crypto transfers are exempt",
      ],
      answer: 1,
      explain: [
        "Wrong — the hash alone does not identify the parties; originator/beneficiary data is the requirement.",
        "Correct — the Travel Rule extends wire-message standards to VASPs: sender and receiver information must travel with the transfer.",
        "Wrong — passport copies are not required; name plus wallet/account identifier suffices.",
        "Wrong — VASP-to-VASP transfers are explicitly covered; exemption would defeat the rule.",
      ],
    },
    {
      q: "MiCA primarily regulates virtual asset service providers by:",
      options: [
        "Banning all crypto services in the EU",
        "Creating a single EU licensing regime with conduct, prudential and transparency requirements",
        "Only taxing crypto gains",
        "Delegating all oversight to individual member states with no harmonisation",
      ],
      answer: 1,
      explain: [
        "Wrong — MiCA is a licensing framework, not a ban.",
        "Correct — MiCA provides passportable EU authorisation covering custody, trading platforms, exchange and advice activities.",
        "Wrong — taxation is outside MiCA's scope.",
        "Wrong — MiCA's core purpose is harmonisation: one licence valid across the EU.",
      ],
    },
    {
      q: "The 'unhosted wallet' problem in Travel Rule compliance is that:",
      options: [
        "Self-custody wallets are illegal everywhere",
        "Transfers to wallets with no VASP cannot exchange originator information because there is no counterparty institution",
        "Unhosted wallets always indicate sanctions evasion",
        "VASPs are forbidden from serving unhosted wallets by FATF",
      ],
      answer: 1,
      explain: [
        "Wrong — self-custody is legal in most jurisdictions; the issue is information exchange, not legality.",
        "Correct — with no VASP on the receiving end, there is no institution to supply or verify beneficiary information — a structural gap.",
        "Wrong — unhosted wallets are common and legitimate; they are a data-gap problem, not a red flag per se.",
        "Wrong — FATF requires controls around unhosted wallets but does not ban serving them.",
      ],
    },
  ],
  "financial-intelligence-trafficking/2.6": [
    {
      q: "Public-private information sharing against trafficking typically occurs through:",
      options: [
        "Informal WhatsApp groups between banks",
        "Formal PPPs, FIU-facilitated exchanges and industry typology bodies",
        "Publishing customer data on open websites",
        "Avoiding all sharing to protect privacy",
      ],
      answer: 1,
      explain: [
        "Wrong — informal channels leak data and create liability; sharing must be lawful and structured.",
        "Correct — PPPs and FIU mechanisms share typologies and alerts within legal guardrails.",
        "Wrong — publishing customer data is a data-protection violation.",
        "Wrong — lawful sharing channels exist precisely because siloed data hides networks.",
      ],
    },
    {
      q: "Why do traffickers' financial methods differ from typical money launderers?",
      options: [
        "They always use more sophisticated techniques",
        "Proceeds are continuous, dispersed and tied to an ongoing criminal enterprise rather than a one-off pool",
        "They never use banks or payment systems",
        "Their methods are identical — no meaningful difference",
      ],
      answer: 1,
      explain: [
        "Wrong — sophistication varies; the structural difference is the revenue model, not technique.",
        "Correct — continuous small-value revenue across jurisdictions produces different flow signatures than lump-sum laundering.",
        "Wrong — traffickers use banks, MVTS, crypto and platform payments heavily.",
        "Wrong — the ongoing-enterprise revenue model creates distinct, detectable patterns.",
      ],
    },
    {
      q: "Industry typology sharing (e.g. FATF typologies, Egmont materials) helps detection by:",
      options: [
        "Revealing which specific customers are criminals",
        "Describing common methods and indicators so institutions can tune detection rules",
        "Replacing the need for transaction monitoring",
        "Only benefiting law enforcement, not banks",
      ],
      answer: 1,
      explain: [
        "Wrong — typologies describe methods, never named individuals.",
        "Correct — shared typologies translate criminal methods into detection logic institutions can implement.",
        "Wrong — typologies inform monitoring; they don't replace it.",
        "Wrong — institutions benefit directly by improving their own detection.",
      ],
    },
  ],
  "financial-intelligence-trafficking/3.6": [
    {
      q: "RegTech tools most useful for trafficking detection typically provide:",
      options: [
        "Automatic SAR filing without human review",
        "Network analytics, entity resolution and alert prioritisation across transaction data",
        "Guaranteed identification of every trafficker",
        "Replacement of KYC documentation",
      ],
      answer: 1,
      explain: [
        "Wrong — tools surface candidates; filing decisions remain with analysts and compliance.",
        "Correct — graph analytics, entity resolution and scoring help analysts find networks in noise.",
        "Wrong — no tool guarantees identification; they raise detection probability.",
        "Wrong — KYC evidence requirements are unchanged by analytics tools.",
      ],
    },
    {
      q: "Entity resolution in anti-trafficking analytics solves the problem of:",
      options: [
        "Slow internet speeds in branch offices",
        "The same person or entity appearing under different names, accounts or identifiers across the data",
        "Translating alerts into local languages",
        "Storing data securely",
      ],
      answer: 1,
      explain: [
        "Wrong — infrastructure performance is unrelated to entity resolution.",
        "Correct — traffickers fragment identities; resolution links aliases, mule accounts and shell entities into one node.",
        "Wrong — language is a reporting issue, not an analytics one.",
        "Wrong — security is a control requirement, not what entity resolution does.",
      ],
    },
    {
      q: "A key limitation of automated trafficking-detection models is:",
      options: [
        "They always produce false positives",
        "They detect patterns, not intent — novel methods and low-and-slow flows can evade until typologies are updated",
        "They cannot process more than 100 transactions",
        "They are illegal to use for AML purposes",
      ],
      answer: 1,
      explain: [
        "Wrong — false positives are a tuning problem, not a universal outcome.",
        "Correct — models encode known patterns; adaptive criminals and unseen typologies require ongoing model refresh.",
        "Wrong — modern systems process millions of transactions.",
        "Wrong — analytics is standard, lawful AML practice.",
      ],
    },
  ],
  "financial-intelligence-trafficking/4.6": [
    {
      q: "The core metrics for evaluating trafficking-detection programmes are:",
      options: [
        "Number of SARs filed regardless of quality",
        "Alert quality, true-positive rate, SAR acceptance and network disruption outcomes",
        "Total transaction volume screened",
        "Staff satisfaction scores",
      ],
      answer: 1,
      explain: [
        "Wrong — raw SAR count rewards noise; quality and downstream outcomes matter.",
        "Correct — good metrics connect detection to outcomes: precision, FIU acceptance, investigative use, disruptions.",
        "Wrong — volume screened measures activity, not effectiveness.",
        "Wrong — satisfaction is an HR metric, not a detection metric.",
      ],
    },
    {
      q: "Model risk management for detection analytics requires:",
      options: [
        "Never changing the model once deployed",
        "Validation, ongoing monitoring, documented limitations and change control",
        "Letting vendors self-certify their models",
        "Removing human review to reduce cost",
      ],
      answer: 1,
      explain: [
        "Wrong — static models decay as typologies evolve.",
        "Correct — models need validation, drift monitoring, documentation and governed updates like any critical system.",
        "Wrong — vendor claims don't substitute for independent validation.",
        "Wrong — human review is a control, not a cost to eliminate.",
      ],
    },
    {
      q: "Continuous improvement in trafficking detection means:",
      options: [
        "Running the same rules forever",
        "Feeding investigation outcomes and new typologies back into detection logic and thresholds",
        "Only increasing alert volumes",
        "Waiting for annual regulator exams to change anything",
      ],
      answer: 1,
      explain: [
        "Wrong — unchanged rules guarantee declining effectiveness as methods adapt.",
        "Correct — closed-loop feedback: outcomes, FIU feedback and typology updates recalibrate detection.",
        "Wrong — more alerts without better precision just adds workload.",
        "Wrong — improvement is continuous, not exam-driven.",
      ],
    },
  ],
  "virtual-asset-compliance/2.4": [
    {
      q: "Chain-hopping as a laundering technique works by:",
      options: [
        "Moving funds across multiple blockchains to break the on-chain trail",
        "Physically transporting hardware wallets across borders",
        "Hiding funds in a single wallet's private keys",
        "Converting crypto to cash at a bank",
      ],
      answer: 0,
      explain: [
        "Correct — each chain hop requires a bridge or exchange conversion, fragmenting the traceable path.",
        "Wrong — physical transport is a different smuggling method, not chain-hopping.",
        "Wrong — key custody doesn't move funds; hopping does.",
        "Wrong — cash-out is integration, not the hopping technique itself.",
      ],
    },
    {
      q: "Mixers (tumbling services) complicate investigation primarily because they:",
      options: [
        "Are always illegal in every jurisdiction",
        "Pool and redistribute funds so individual deposits can't be reliably linked to withdrawals",
        "Encrypt wallet addresses permanently",
        "Only work with Bitcoin",
      ],
      answer: 1,
      explain: [
        "Wrong — mixer legality varies; the investigative problem is the broken linkability, not per-se illegality.",
        "Correct — pooled outputs sever the deterministic input-output link that tracing relies on.",
        "Wrong — addresses aren't encrypted; the association is obscured probabilistically.",
        "Wrong — mixers exist across many chains and assets.",
      ],
    },
    {
      q: "Privacy coins like Monero differ from mixers because they:",
      options: [
        "Use the same pooling mechanism",
        "Obscure transaction details at the protocol level — amounts, addresses and timing are hidden by default",
        "Are easier to trace than Bitcoin",
        "Require KYC at every transaction",
      ],
      answer: 1,
      explain: [
        "Wrong — protocol-level privacy is inherent; no external service needed.",
        "Correct — ring signatures/stealth addresses make the ledger itself opaque, unlike mixers which obscure linkage off-chain.",
        "Wrong — they are significantly harder to trace than transparent chains.",
        "Wrong — privacy coins are designed for pseudonymity without KYC touchpoints.",
      ],
    },
  ],
  "virtual-asset-compliance/3.4": [
    {
      q: "Reconstructing a virtual-asset case end-to-end typically starts with:",
      options: [
        "The exchange's marketing materials",
        "A trigger (alert, LE request, typology hit) anchored to a specific wallet or VASP account",
        "Random wallet sampling",
        "The suspect's social media activity",
      ],
      answer: 1,
      explain: [
        "Wrong — marketing materials are irrelevant to a financial investigation.",
        "Correct — cases begin from a concrete trigger tied to identifiable on-chain entities.",
        "Wrong — random sampling isn't investigative methodology.",
        "Wrong — OSINT can support but never anchors a financial case.",
      ],
    },
    {
      q: "In a chain-of-custody for on-chain evidence, the critical requirement is:",
      options: [
        "Downloading the entire blockchain",
        "Documented, reproducible extraction with timestamps, tool versions and hash verification",
        "Screenshots of wallet balances only",
        "Verbal confirmation from the exchange",
      ],
      answer: 1,
      explain: [
        "Wrong — full-chain downloads are impractical and unnecessary.",
        "Correct — forensic defensibility requires reproducible queries, timestamps, tool versions and data hashes.",
        "Wrong — screenshots lack the metadata needed for evidentiary weight.",
        "Wrong — verbal claims are not evidence; documented extraction is.",
      ],
    },
    {
      q: "When a trace hits a mixer or privacy protocol, the appropriate analytical response is:",
      options: [
        "Declare the trail dead and close the case",
        "Document the gap, apply probabilistic clustering and complementary evidence (fiat on-ramps, KYC'd VASPs, timing)",
        "Assume every downstream wallet belongs to the suspect",
        "Ignore the segment entirely",
      ],
      answer: 1,
      explain: [
        "Wrong — a broken on-chain link doesn't end the investigation; off-chain evidence continues it.",
        "Correct — combine clustering heuristics, timing analysis and fiat-side records to bridge the gap probabilistically.",
        "Wrong — that assumption is analytically indefensible and would poison the case.",
        "Wrong — ignoring evidence segments is investigative malpractice.",
      ],
    },
  ],
  "virtual-asset-compliance/4.4": [
    {
      q: "SAR/STR filing for virtual-asset activity follows the same rules as traditional finance because:",
      options: [
        "Crypto is exempt from reporting",
        "The obligation attaches to the suspicious activity and the reporting entity, not the asset type",
        "VASPs file to a different FIU",
        "Only on-chain analysts can file",
      ],
      answer: 1,
      explain: [
        "Wrong — VASPs are reporting entities under FATF-aligned regimes.",
        "Correct — suspicion + entity jurisdiction determine filing duty; the asset class is irrelevant to the obligation.",
        "Wrong — VASPs report to the same national FIU as banks.",
        "Wrong — compliance officers file; chain analysts support the analysis.",
      ],
    },
    {
      q: "A well-formed virtual-asset SAR narrative should include:",
      options: [
        "Wallet addresses only, no context",
        "The trigger, actor/VASP relationships, fund flows with timestamps, typology indicators and the basis for suspicion",
        "Speculation about the owner's politics",
        "Only the transaction hash",
      ],
      answer: 1,
      explain: [
        "Wrong — addresses without narrative context are unusable to an FIU.",
        "Correct — FIUs need the who/what/when/where/why: flows, timing, indicators and why it meets the suspicion threshold.",
        "Wrong — irrelevant personal detail must never enter a filing.",
        "Wrong — hashes are identifiers, not narrative.",
      ],
    },
    {
      q: "'Tipping off' in the VASP context means:",
      options: [
        "Warning a customer their account will be closed",
        "Disclosing to the subject that a report has been or may be filed — a criminal offence in most regimes",
        "Sharing typologies with other VASPs",
        "Notifying law enforcement before filing",
      ],
      answer: 1,
      explain: [
        "Wrong — account closure notices can themselves constitute tipping off if they reveal the report.",
        "Correct — tipping-off prohibitions protect investigations; even hints that 'authorities were contacted' can be offences.",
        "Wrong — lawful typology sharing isn't tipping off; disclosure to the subject is.",
        "Wrong — LE notification happens through proper channels after filing, not as tipping off.",
      ],
    },
  ],
  "virtual-asset-compliance/5.4": [
    {
      q: "DeFi protocols create compliance challenges mainly because:",
      options: [
        "They are always scams",
        "Many have no legal entity to license, no KYC touchpoints and distributed control — yet move real value",
        "They only handle tiny amounts",
        "They are banned in all FATF countries",
      ],
      answer: 1,
      explain: [
        "Wrong — DeFi includes legitimate projects; the issue is governance structure, not legitimacy.",
        "Correct — the 'who do you regulate' problem: no accountable entity, no onboarding, but real financial flows.",
        "Wrong — DeFi protocols move billions; size isn't the issue.",
        "Wrong — FATF expects members to assess and mitigate DeFi risks, not ban the technology.",
      ],
    },
    {
      q: "The regulatory frontier for unhosted/self-custody wallets is moving toward:",
      options: [
        "Banning all self-custody",
        "Requiring VASPs to collect and verify counterparty information even when the other side has no institution",
        "Ignoring them completely",
        "Taxing every wallet address",
      ],
      answer: 1,
      explain: [
        "Wrong — FATF stops short of banning self-custody; it pushes information collection.",
        "Correct — the trend is 'travel rule for unhosted': VASPs must obtain beneficiary info directly from the customer.",
        "Wrong — the gap is being actively addressed, not ignored.",
        "Wrong — taxation is fiscal policy, not the AML frontier.",
      ],
    },
    {
      q: "Stablecoins' specific AML concern versus volatile crypto is:",
      options: [
        "They can't be tracked on-chain",
        "Their dollar peg makes them a near-cash substitute for laundering and sanctions evasion at scale",
        "They have no transaction history",
        "They are only used by governments",
      ],
      answer: 1,
      explain: [
        "Wrong — stablecoin transfers are on-chain and traceable like other tokens.",
        "Correct — price stability removes volatility friction, making them ideal value-transfer instruments for illicit finance.",
        "Wrong — they have full on-chain histories.",
        "Wrong — private stablecoins dominate illicit usage; official CBDCs are a different category.",
      ],
    },
  ],
  "trade-based-laundering/1.4": [
    {
      q: "The fundamental reason trade finance is vulnerable to laundering is that:",
      options: [
        "Banks inspect every container",
        "Value moves through documents representing goods — and documents can claim value that was never real",
        "Letters of credit are illegal",
        "Customs verifies every invoice price",
      ],
      answer: 1,
      explain: [
        "Wrong — physical inspection is rare and sampled at best.",
        "Correct — the documentary chain is the weakness: inflated invoices, phantom shipments and transfer pricing launder value without moving real goods.",
        "Wrong — LCs are standard, lawful trade instruments.",
        "Wrong — customs checks classification and origin, not commercial fairness of price.",
      ],
    },
    {
      q: "In a typical TBML over/under-invoicing scheme, the launderer profits because:",
      options: [
        "The importer pays less tax automatically",
        "The invoice value differs from the true transaction value, moving the difference offshore as 'payment' for goods",
        "Banks refund the difference",
        "Customs duties are always evaded",
      ],
      answer: 1,
      explain: [
        "Wrong — tax effects are secondary; the mechanism is value transfer via mispriced invoices.",
        "Correct — over-invoicing sends excess payment abroad; under-invoicing leaves value with the exporter — both move illicit funds.",
        "Wrong — no refund mechanism exists; the 'profit' is the parked offshore value.",
        "Wrong — duty evasion is a possible side-effect, not the core mechanism.",
      ],
    },
    {
      q: "Which party in a documentary credit chain has the LEAST ability to detect TBML?",
      options: [
        "The issuing bank",
        "The beneficiary presenting documents",
      ],
      answer: 0,
      explain: [
        "Wrong — the beneficiary often IS the scheme participant; they have every incentive to present conforming but false documents.",
        "Correct — the issuing bank pays against conforming documents and typically never sees the goods or verifies commercial substance.",
      ],
    },
  ],
  "trade-based-laundering/2.4": [
    {
      q: "Commodities like gold and diamonds are favoured for TBML because they:",
      options: [
        "Are worthless and easy to fake",
        "Are high-value, dense and easy to misprice or smuggle relative to their bulk",
        "Cannot be sold legally anywhere",
        "Are only traded between banks",
      ],
      answer: 1,
      explain: [
        "Wrong — they're valuable and often genuine; the issue is valuation opacity, not fakeness.",
        "Correct — high value-to-weight plus subjective pricing makes them ideal vehicles for moving disguised value.",
        "Wrong — they're legally traded globally.",
        "Wrong — they're physical commodities traded by merchants, not banks.",
      ],
    },
    {
      q: "Free-trade zones contribute to TBML risk because they often offer:",
      options: [
        "Stricter customs inspection than ports",
        "Reduced documentation, bonded storage and re-export with limited visibility into true ownership or destination",
        "Mandatory real-time cargo tracking",
        "Automatic SAR filing by zone operators",
      ],
      answer: 1,
      explain: [
        "Wrong — FTZs typically have lighter oversight, not stricter.",
        "Correct — bonded goods can change ownership and destination with minimal documentation — a classic TBML and proliferation-finance vector.",
        "Wrong — tracking requirements are generally weaker inside zones.",
        "Wrong — zone operators have no SAR obligation to national FIUs.",
      ],
    },
    {
      q: "Transfer pricing between related companies is a TBML vector because:",
      options: [
        "Related parties always commit fraud",
        "Non-arm's-length prices between affiliates can shift profit and value across borders under the guise of trade",
        "Tax authorities set all internal prices",
        "It only applies to technology companies",
      ],
      answer: 1,
      explain: [
        "Wrong — related-party trade is legitimate; the risk is manipulated pricing, not the relationship itself.",
        "Correct — affiliates can invoice at artificial prices to move value offshore while appearing to trade normally.",
        "Wrong — companies set their own transfer prices; authorities review for arm's-length compliance.",
        "Wrong — any multinational trading goods can use this vector.",
      ],
    },
  ],
  "trade-based-laundering/3.4": [
    {
      q: "Effective TBML monitoring rules typically combine:",
      options: [
        "Only transaction amounts above $1M",
        "Price benchmarking against market data, shipment frequency, counterparty geography and documentation consistency",
        "Customer age and account tenure only",
        "Random sampling with no pattern logic",
      ],
      answer: 1,
      explain: [
        "Wrong — TBML works at ordinary invoice values; amount-only thresholds miss it.",
        "Correct — detection needs multi-signal rules: price-vs-market deviation, repetitive flows, high-risk corridors, document anomalies.",
        "Wrong — tenure says nothing about trade substance.",
        "Wrong — random sampling can't detect systematic typologies.",
      ],
    },
    {
      q: "The single most powerful TBML detection data source is:",
      options: [
        "The customer's website",
        "External trade data — customs records, market price benchmarks and shipping/manifest data",
        "The customer's LinkedIn profile",
        "Internal account balances alone",
      ],
      answer: 1,
      explain: [
        "Wrong — websites are marketing, not trade evidence.",
        "Correct — you can't detect mispriced or phantom trade from internal data; external benchmarks and customs records are essential.",
        "Wrong — professional profiles don't evidence trade flows.",
        "Wrong — balances show money movement, not whether the underlying trade was real or fairly priced.",
      ],
    },
    {
      q: "A well-designed TBML rule should flag shipments where:",
      options: [
        "The importer is a well-known brand",
        "Unit price deviates sharply from market benchmarks OR identical goods move repeatedly at implausible values",
        "Insurance is purchased",
        "Both parties are in the same country",
      ],
      answer: 1,
      explain: [
        "Wrong — brand recognition doesn't validate invoice pricing.",
        "Correct — price anomaly vs market data plus repetitive implausible flows are the core detectable signatures.",
        "Wrong — insurance is normal and positive, not a flag.",
        "Wrong — domestic trade can still be TBML but geography alone isn't the indicator.",
      ],
    },
  ],
  "trade-based-laundering/4.4": [
    {
      q: "A complete TBML control programme requires all of the following EXCEPT:",
      options: [
        "Trade-finance specific risk assessment at onboarding",
        "Transaction monitoring tuned to invoice-level anomalies",
        "Guaranteed profit on every trade transaction",
        "Staff training on TBML typologies and escalation",
      ],
      answer: 2,
      explain: [
        "Wrong — onboarding risk assessment of trade businesses is foundational.",
        "Wrong — invoice-level monitoring is the core detective control.",
        "Correct — no control programme can or should guarantee profits; controls manage risk, not returns.",
        "Wrong — typology-aware training is a required programme element.",
      ],
    },
    {
      q: "The correspondent banking angle on TBML means:",
      options: [
        "Only local banks face TBML risk",
        "Banks processing trade finance for other banks inherit exposure to jurisdictions and clients they can't fully see",
        "Correspondent banks are exempt from AML",
        "TBML only happens between affiliated banks",
      ],
      answer: 1,
      explain: [
        "Wrong — TBML exposure travels through correspondent chains.",
        "Correct — nested trade finance means your bank may process another bank's client with limited visibility — a key exam and supervisory focus.",
        "Wrong — correspondents have full AML obligations, often stricter.",
        "Wrong — TBML involves any trading parties, not just banks.",
      ],
    },
    {
      q: "Senior management's role in a TBML programme is to:",
      options: [
        "Approve every individual transaction",
        "Own the risk appetite, ensure resourcing and receive reporting on TBML exposures and control effectiveness",
        "Conduct day-to-day alert reviews",
        "Set invoice prices for customers",
      ],
      answer: 1,
      explain: [
        "Wrong — transaction approval is operational, not governance.",
        "Correct — governance sets risk appetite, funds the programme and receives MI; analysts do the review work.",
        "Wrong — alert review is an analyst function.",
        "Wrong — pricing is commercial, not a compliance role.",
      ],
    },
  ],
  "kyc-cdd-tm-analyst/2.6": [
    {
      q: "Enhanced due diligence for a PEP customer typically requires all EXCEPT:",
      options: [
        "Senior management approval",
        "Source of wealth and source of funds documentation",
        "Enhanced ongoing monitoring",
        "Automatically closing the account after one year",
      ],
      answer: 3,
      explain: [
        "Wrong — senior approval is a standard PEP EDD control.",
        "Wrong — SoW/SoF evidence is the core of PEP due diligence.",
        "Wrong — PEPs require intensified monitoring for the relationship's life (and often after).",
        "Correct — automatic closure isn't an EDD requirement; the obligation is ongoing scrutiny, not a time limit.",
      ],
    },
    {
      q: "RCAs (relatives and close associates) must be identified because:",
      options: [
        "They are always sanctioned",
        "They can serve as nominees or conduits for the PEP's funds and influence",
        "They receive automatic EDD regardless of role",
        "Only for the KYC form, not for monitoring",
      ],
      answer: 1,
      explain: [
        "Wrong — RCAs aren't presumed sanctioned; they're risk channels.",
        "Correct — family and associates may hold or move the PEP's assets, making them key risk nodes.",
        "Wrong — RCA status informs risk assessment; not everyone related gets identical EDD.",
        "Wrong — RCA identification feeds both onboarding AND ongoing monitoring.",
      ],
    },
    {
      q: "Ongoing PEP monitoring differs from standard monitoring by:",
      options: [
        "Requiring no periodic review",
        "Continuous screening for status changes plus more frequent file refreshes and transaction scrutiny",
        "Only checking sanctions lists once at onboarding",
        "Applying only to foreign PEPs",
      ],
      answer: 1,
      explain: [
        "Wrong — PEP status is dynamic; monitoring must be continuous, not absent.",
        "Correct — PEPs get perpetual screening, shorter refresh cycles and tighter transaction review than standard customers.",
        "Wrong — onboarding screening is the start, not the whole regime.",
        "Wrong — domestic PEPs and their RCAs are covered too in most regimes.",
      ],
    },
  ],
  "kyc-cdd-tm-analyst/3.6": [
    {
      q: "An 'unresolved structure' in entity onboarding means:",
      options: [
        "The company has too many employees",
        "The beneficial ownership chain cannot be fully identified despite reasonable efforts",
        "The registered address is in a city",
        "The company files too many documents",
      ],
      answer: 1,
      explain: [
        "Wrong — headcount is irrelevant to ownership resolution.",
        "Correct — unresolved structures (trusts, foundations, nominee layers) where UBOs can't be determined trigger escalation.",
        "Wrong — location doesn't define an unresolved structure.",
        "Wrong — documentation volume isn't the issue; inability to identify owners is.",
      ],
    },
    {
      q: "When a UBO cannot be identified, the correct escalation is:",
      options: [
        "Approve anyway — most customers are legitimate",
        "Senior review, documented rationale, possibly declining or restricting the relationship per risk policy",
        "Delete the account immediately",
        "Ask the customer to guess their own UBO",
      ],
      answer: 1,
      explain: [
        "Wrong — approving an unresolved high-risk structure defeats the CDD regime.",
        "Correct — escalation to senior/compliance with documentation; decline or restrict where risk can't be managed.",
        "Wrong — deletion without process is arbitrary; there's a governed escalation path.",
        "Wrong — customers can't self-certify unknown ownership; that's the problem.",
      ],
    },
    {
      q: "Trusts and foundations require special CDD because:",
      options: [
        "They are always illegal",
        "Beneficial ownership sits with trustees/protector/settlor roles rather than shareholders, requiring role-by-role analysis",
        "They cannot hold bank accounts",
        "They are exempt from all regulation",
      ],
      answer: 1,
      explain: [
        "Wrong — trusts are lawful and common; the CDD complexity is structural, not legal status.",
        "Correct — ownership is distributed across roles (settlor, trustee, protector, beneficiaries) needing bespoke analysis.",
        "Wrong — trusts commonly hold accounts; that's why banks must handle them.",
        "Wrong — many regimes apply enhanced or specific CDD to trusts precisely because of opacity risk.",
      ],
    },
  ],
  "kyc-cdd-tm-analyst/4.6": [
    {
      q: "Alert coverage testing verifies that:",
      options: [
        "The system generates as many alerts as possible",
        "Detection scenarios actually fire — rules aren't silently broken by data or config drift",
        "Analysts work faster",
        "The database is backed up",
      ],
      answer: 1,
      explain: [
        "Wrong — volume isn't the goal; correct firing is.",
        "Correct — coverage tests inject known scenarios to prove each rule still detects what it should.",
        "Wrong — productivity is an HR metric, not a control test.",
        "Wrong — backups are IT resilience, unrelated to detection coverage.",
      ],
    },
    {
      q: "A rule that never fires in production most likely indicates:",
      options: [
        "Perfect detection — nothing suspicious exists",
        "A broken threshold, stale reference data or a logic error silently suppressing alerts",
        "Customers have become completely honest",
        "The monitoring team is overstaffed",
      ],
      answer: 1,
      explain: [
        "Wrong — zero alerts is statistically implausible across a real portfolio.",
        "Correct — dead rules usually mean misconfiguration; coverage testing exists to catch exactly this.",
        "Wrong — behaviour doesn't change overnight to zero risk.",
        "Wrong — staffing doesn't determine rule firing.",
      ],
    },
    {
      q: "System assurance for AML monitoring includes:",
      options: [
        "Only annual penetration tests",
        "Coverage testing, threshold validation, data-quality checks and independent model validation",
        "Trusting the vendor's marketing claims",
        "Disabling alerts during peak periods",
      ],
      answer: 1,
      explain: [
        "Wrong — security testing ≠ detection assurance.",
        "Correct — assurance is ongoing evidence that rules, data and models actually work as designed.",
        "Wrong — vendor claims are marketing, not validation.",
        "Wrong — disabling alerts creates uncontrolled gaps.",
      ],
    },
  ],
  "kyc-cdd-tm-analyst/5.6": [
    {
      q: "Case documentation standards require records that are:",
      options: [
        "Brief notes written from memory after closing",
        "Contemporaneous, complete and sufficient for a third party to reconstruct the decision",
        "Stored only in the analyst's email",
        "Optional for low-risk cases",
      ],
      answer: 1,
      explain: [
        "Wrong — memory-based notes are unreliable and often inadmissible in quality reviews.",
        "Correct — documentation must let an examiner or court reconstruct who decided what, when, and why.",
        "Wrong — email isn't a controlled record system.",
        "Wrong — even low-risk cases need defensible documentation.",
      ],
    },
    {
      q: "The key elements of a SAR/investigation narrative are:",
      options: [
        "Only the alert rule that fired",
        "Who, what, when, where, why — facts first, analysis second, no speculation or opinion",
        "The analyst's personal suspicions",
        "Legal conclusions about guilt",
      ],
      answer: 1,
      explain: [
        "Wrong — the rule is context, not the narrative.",
        "Correct — FIU-quality narratives document observable facts and the analytical basis for suspicion.",
        "Wrong — suspicions without facts aren't reportable.",
        "Wrong — analysts document suspicion indicators, not legal guilt.",
      ],
    },
    {
      q: "Evidence gathering for a case should prioritise:",
      options: [
        "The most dramatic transaction first",
        "Completeness and chain of custody — every document sourced, dated and linked to the case file",
        "Only evidence that supports the initial hypothesis",
        "Verbal summaries from colleagues",
      ],
      answer: 1,
      explain: [
        "Wrong — drama isn't relevance; systematic coverage is.",
        "Correct — cases are won or lost on complete, sourced, custody-tracked evidence.",
        "Wrong — confirmation bias corrupts investigations; gather disconfirming evidence too.",
        "Wrong — secondhand summaries lack evidentiary weight.",
      ],
    },
  ],
  "kyc-cdd-tm-analyst/6.6": [
    {
      q: "A lawful LE request for customer information generally requires:",
      options: [
        "Any officer's verbal request",
        "Valid legal process — subpoena, court order or statutory authority — before disclosure",
        "A phone call from the FIU",
        "The customer's consent only",
      ],
      answer: 1,
      explain: [
        "Wrong — verbal requests carry no legal compulsion.",
        "Correct — disclosure requires formal legal process; responding to informal requests breaches privacy law.",
        "Wrong — FIU contact alone isn't disclosure authority for account data.",
        "Wrong — consent may be needed for voluntary disclosure but LE requests operate via legal process.",
      ],
    },
    {
      q: "A production order differs from a search warrant because it:",
      options: [
        "Allows seizing physical premises",
        "Compels the production of documents or data — typically served on the institution holding the records",
        "Requires arresting the suspect first",
        "Only applies to cryptocurrency",
      ],
      answer: 1,
      explain: [
        "Wrong — premises seizure is a search warrant's function.",
        "Correct — production orders target records held by third parties (banks, VASPs) — exactly what compliance teams respond to.",
        "Wrong — production doesn't require prior arrest.",
        "Wrong — it applies to all record-holding entities.",
      ],
    },
    {
      q: "When responding to an LE request, the compliance team should:",
      options: [
        "Share everything they have immediately",
        "Verify authority and scope, produce only what's legally required, log the disclosure and avoid tipping off",
        "Ignore requests that seem suspicious",
        "Forward the request to the customer",
      ],
      answer: 1,
      explain: [
        "Wrong — over-disclosure breaches privacy and data-protection law.",
        "Correct — verify process, scope narrowly, document disclosure, and never alert the subject.",
        "Wrong — valid requests must be honoured; 'suspicious' isn't a basis to refuse.",
        "Wrong — forwarding to the customer is tipping off.",
      ],
    },
  ],
  "counter-terrorist-financing/2.4": [
    {
      q: "FATF Recommendation 8 requires countries to ensure that:",
      options: [
        "All charities are banned",
        "Non-profit organisations cannot be used for TF — via risk assessment, supervision and targeted measures",
        "NPOs file SARs like banks",
        "Charities are exempt from all oversight",
      ],
      answer: 1,
      explain: [
        "Wrong — Rec 8 protects legitimate NPOs while addressing abuse risk.",
        "Correct — Rec 8 takes a proportionate approach: identify TF-abuse risk in the NPO sector and apply targeted measures.",
        "Wrong — NPOs aren't standard SAR filers; the regime is risk-based supervision.",
        "Wrong — the opposite: Rec 8 exists because NPOs need oversight, not exemption.",
      ],
    },
    {
      q: "The 'non-profit problem' in CTF refers to:",
      options: [
        "NPOs being too profitable",
        "Terrorist groups exploiting charity structures — donations, zakat and humanitarian cover — for funding",
        "Charities refusing to accept donations",
        "NPOs having too much regulation",
      ],
      answer: 1,
      explain: [
        "Wrong — the problem is abuse, not profitability.",
        "Correct — charities offer legitimacy, cash handling and cross-border reach that TF actors exploit.",
        "Wrong — donation refusal isn't the issue.",
        "Wrong — regulation is the response, not the problem.",
      ],
    },
    {
      q: "Proportionate CTF measures for NPOs should avoid:",
      options: [
        "Blanket de-risking of all charities",
        "Targeted measures focused on actual TF-abuse risk",
        "Risk assessment of the sector",
        "Outreach to legitimate NPOs",
      ],
      answer: 0,
      explain: [
        "Correct — FATF explicitly warns that disproportionate measures harm legitimate humanitarian work; de-risking all NPOs is the failure mode.",
        "Wrong — targeted, risk-based measures are exactly what Rec 8 requires.",
        "Wrong — risk assessment is a core requirement.",
        "Wrong — engagement with legitimate NPOs is encouraged.",
      ],
    },
  ],
  "counter-terrorist-financing/3.4": [
    {
      q: "TBML as a TF vector works because trade invoices can:",
      options: [
        "Only move physical cash",
        "Move value across borders disguised as legitimate commercial payments — ideal for sanctions evasion and terror finance",
        "Bypass all customs documentation",
        "Only involve government buyers",
      ],
      answer: 1,
      explain: [
        "Wrong — TBML moves value via documents, not physical cash.",
        "Correct — mispriced trade moves funds internationally under commercial cover — doubly useful for TF and sanctions evasion.",
        "Wrong — TBML uses the documentary system, not bypasses it.",
        "Wrong — any trading parties can be used.",
      ],
    },
    {
      q: "Virtual assets in TF are attractive to actors because they:",
      options: [
        "Are always anonymous and untraceable",
        "Enable fast cross-border value transfer with varying KYC depending on the VASP",
        "Cannot be frozen by any authority",
        "Are only usable by criminals",
      ],
      answer: 1,
      explain: [
        "Wrong — on-chain analysis makes many flows traceable; 'untraceable' overstates it.",
        "Correct — speed, borderlessness and uneven VASP controls make crypto a TF channel; traceability varies by platform and technique.",
        "Wrong — lawful freezing and seizure mechanisms exist.",
        "Wrong — crypto is widely legitimate; risk depends on the service and behaviour.",
      ],
    },
    {
      q: "Crowdfunding and social-media fundraising for TF typically shows:",
      options: [
        "Large single donations from known donors",
        "Many small donations through payment apps, crypto addresses and informal collectors",
        "Only bank wire transfers",
        "No financial trail at all",
      ],
      answer: 1,
      explain: [
        "Wrong — TF fundraising is deliberately fragmented to avoid detection.",
        "Correct — micro-donations via apps, wallets and collectors create diffuse, hard-to-aggregate flows — the signature pattern.",
        "Wrong — informal channels dominate precisely to avoid the banking trail.",
        "Wrong — there IS a trail; it's just fragmented across many small transactions.",
      ],
    },
  ],
  "counter-terrorist-financing/4.4": [
    {
      q: "A key limitation of TF indicators is that they:",
      options: [
        "Are always accurate",
        "Identify risk, not guilt — legitimate activity can match indicators, so they must trigger review not automatic action",
        "Only work for banks",
        "Cannot be documented",
      ],
      answer: 1,
      explain: [
        "Wrong — indicators are probabilistic signals, not proof.",
        "Correct — indicators raise suspicion for investigation; acting on them without review punishes legitimate customers.",
        "Wrong — they apply across sectors and institutions.",
        "Wrong — indicators must be documented to be defensible.",
      ],
    },
    {
      q: "The difference between an indicator and a typology is that a typology:",
      options: [
        "Is always a single red flag",
        "Describes a complete method or scheme, while indicators are the individual observable signals within it",
        "Is legally binding",
        "Only applies to convicted terrorists",
      ],
      answer: 1,
      explain: [
        "Wrong — typologies are broader patterns; indicators are components.",
        "Correct — typology = the method; indicators = observable features that may suggest it.",
        "Wrong — typologies are analytical frameworks, not law.",
        "Wrong — they apply to suspected activity, not just convictions.",
      ],
    },
    {
      q: "Why can't indicators alone prove terrorist financing?",
      options: [
        "They are always wrong",
        "They show patterns consistent with TF but cannot establish intent, destination control or the terrorist nexus without investigation",
        "They only measure transaction size",
        "They are classified information",
      ],
      answer: 1,
      explain: [
        "Wrong — indicators can be accurate signals; they just can't prove the full predicate.",
        "Correct — proving TF requires establishing the nexus to a terrorist actor/purpose — beyond what flow patterns alone show.",
        "Wrong — indicators capture behavioural patterns, not just amounts.",
        "Wrong — indicators are analytical tools, not secrets.",
      ],
    },
  ],
  "counter-terrorist-financing/5.4": [
    {
      q: "De-risking in the CTF context means:",
      options: [
        "Banks refusing all customers in high-risk regions",
        "Financial institutions exiting or restricting services for entire customer categories to avoid CTF risk",
        "Reducing transaction limits for everyone",
        "Sharing more data with regulators",
      ],
      answer: 1,
      explain: [
        "Wrong — de-risking is about category-level exit, not individual limits.",
        "Correct — banks drop whole segments (charities, MSBs, regions) rather than manage risk — a documented harm FATF warns against.",
        "Wrong — limits are risk management, not de-risking.",
        "Wrong — data sharing is cooperation, not withdrawal.",
      ],
    },
    {
      q: "The cost of excessive de-risking is that it:",
      options: [
        "Always reduces crime",
        "Pushes legitimate flows into informal channels where they're invisible — potentially worsening TF risk",
        "Improves financial inclusion",
        "Has no downside for banks",
      ],
      answer: 1,
      explain: [
        "Wrong — pushing activity underground reduces visibility, often worsening risk.",
        "Correct — excluded legitimate users migrate to unregulated channels, creating the very opacity CTF tries to prevent.",
        "Wrong — de-risking harms inclusion, not helps it.",
        "Wrong — banks bear costs too: lost revenue and regulatory criticism.",
      ],
    },
    {
      q: "FATF's guidance on de-risking advises institutions to:",
      options: [
        "Exit all high-risk jurisdictions immediately",
        "Apply proportionate, risk-based controls instead of blanket category exclusion",
        "Stop serving charities entirely",
        "Only serve customers with no risk factors",
      ],
      answer: 1,
      explain: [
        "Wrong — blanket exits are the problem FATF criticises.",
        "Correct — manage risk through proportionate controls (EDD, monitoring) rather than refusing whole categories.",
        "Wrong — charities are Rec-8 protected; blanket exclusion is explicitly warned against.",
        "Wrong — zero-risk customers don't exist; the point is proportionate response.",
      ],
    },
  ],
  "fraud-prevention/2.6": [
    {
      q: "Organisational liability for fraud typically arises when the institution:",
      options: [
        "Has strong internal controls",
        "Failed to maintain reasonable security, oversight or response measures that enabled the fraud",
        "Is the victim of the fraud",
        "Reported the fraud to police",
      ],
      answer: 1,
      explain: [
        "Wrong — strong controls are the defence, not the liability.",
        "Correct — liability attaches to unreasonable security practices, weak oversight, or ignoring known warnings — not to being defrauded.",
        "Wrong — victimhood alone doesn't create liability.",
        "Wrong — reporting is a mitigation step.",
      ],
    },
    {
      q: "The 'reasonable security' standard in fraud liability means courts look at:",
      options: [
        "Whether the bank guaranteed zero fraud",
        "Whether the institution's controls were proportionate to the foreseeable risks",
        "Whether the customer read the terms",
        "Whether fraud was technically possible",
      ],
      answer: 1,
      explain: [
        "Wrong — no standard requires impossibility of fraud.",
        "Correct — liability hinges on whether controls matched the foreseeable risk, not perfection.",
        "Wrong — terms don't excuse unreasonable security.",
        "Wrong — possibility isn't the test; reasonableness is.",
      ],
    },
    {
      q: "A bank's biggest liability exposure in fraud cases usually comes from:",
      options: [
        "The fraudster's sentence length",
        "Regulatory enforcement, customer restitution and litigation over control failures",
        "The cost of the fraudster's defence lawyer",
        "Media coverage alone",
      ],
      answer: 1,
      explain: [
        "Wrong — criminal sentencing isn't the bank's liability.",
        "Correct — the bank's exposure is restitution, regulatory penalties and class litigation driven by control failures.",
        "Wrong — that's the fraudster's cost, not the institution's.",
        "Wrong — media amplifies but doesn't create liability.",
      ],
    },
  ],
  "fraud-prevention/3.7": [
    {
      q: "Cheque fraud schemes like 'fake cheque overpayment' work by:",
      options: [
        "Stealing the cheque book",
        "Convincing the victim to deposit a fraudulent cheque and wire back the 'excess' before it bounces",
        "Counterfeiting bank logos only",
        "Pushing victims to withdraw cash",
      ],
      answer: 1,
      explain: [
        "Wrong — the scheme exploits the clearing float, not physical theft.",
        "Correct — funds appear then vanish when the cheque bounces; the victim has already wired real money.",
        "Wrong — logo counterfeiting is one method, but the mechanism is the overpayment timing.",
        "Wrong — the scheme ends with an outbound wire, not a withdrawal.",
      ],
    },
    {
      q: "Deposit fraud (e.g., mobile deposit capture) is dangerous because:",
      options: [
        "Deposits are always instant",
        "The same physical cheque can be deposited multiple times before the first clears",
        "Banks never verify deposits",
        "It only works on business accounts",
      ],
      answer: 1,
      explain: [
        "Wrong — availability ≠ finality; float is the exploit window.",
        "Correct — double-presentment during the clearing window lets fraudsters extract value repeatedly.",
        "Wrong — banks verify, but verification can't see parallel presentments in real time.",
        "Wrong — consumer accounts are the main target.",
      ],
    },
    {
      q: "The common thread across payment fraud types is that they exploit:",
      options: [
        "Strong customer authentication",
        "Asymmetries in timing, information or trust between parties",
        "Bank insolvency",
        "Currency exchange rates",
      ],
      answer: 1,
      explain: [
        "Wrong — strong auth defeats most of these schemes.",
        "Correct — every scheme exploits a gap: clearing float, verification lag, or misplaced trust.",
        "Wrong — fraud doesn't require bank failure.",
        "Wrong — FX is unrelated to these mechanisms.",
      ],
    },
  ],
  "fraud-prevention/4.5": [
    {
      q: "An effective fraud hotline's key design feature is:",
      options: [
        "Publishing the whistleblower's name",
        "Anonymous or confidential reporting with clear anti-retaliation protections",
        "Routing all reports to the CEO",
        "Requiring written complaints only",
      ],
      answer: 1,
      explain: [
        "Wrong — anonymity protects the reporter; naming them deters reporting.",
        "Correct — confidentiality plus anti-retaliation is what makes people actually report.",
        "Wrong — routing to the top isn't the key; protection is.",
        "Wrong — many reports start as tips; requiring writing suppresses them.",
      ],
    },
    {
      q: "Whistleblower protections matter for fraud programmes because:",
      options: [
        "They increase executive bonuses",
        "Fear of retaliation is the main reason employees don't report suspected fraud",
        "They reduce the need for audits",
        "They only apply to government employees",
      ],
      answer: 1,
      explain: [
        "Wrong — compensation is unrelated.",
        "Correct — without protection, the people closest to the fraud stay silent; that's why legal safeguards exist.",
        "Wrong — audits complement, not replace, reporting channels.",
        "Wrong — private-sector whistleblower protections exist in most jurisdictions.",
      ],
    },
    {
      q: "A 'tip' in fraud investigation is best treated as:",
      options: [
        "Proof of fraud",
        "A lead requiring corroboration — tips are unverified allegations, not evidence",
        " grounds for immediate termination",
        "Something to ignore",
      ],
      answer: 1,
      explain: [
        "Wrong — tips are allegations, not proof.",
        "Correct — investigate and corroborate; acting on unverified tips creates legal and HR risk.",
        "Wrong — premature action on a tip is a classic wrongful-termination claim.",
        "Wrong — ignoring credible tips misses early warning signals.",
      ],
    },
  ],
  "fraud-prevention/5.6": [
    {
      q: "Model risk in fraud detection arises when:",
      options: [
        "The fraud model is too accurate",
        "Detection models are deployed without validation, drift unnoticed, or their limitations undocumented",
        "Analysts use too many rules",
        "The institution has no fraud",
      ],
      answer: 1,
      explain: [
        "Wrong — accuracy isn't the risk; unvalidated assumptions are.",
        "Correct — models decay as fraud evolves; governance requires validation, monitoring and documented limits.",
        "Wrong — rule count isn't model risk; validation is.",
        "Wrong — zero fraud is implausible and not a governance state.",
      ],
    },
    {
      q: "Data quality's role in fraud detection is that poor data:",
      options: [
        "Makes detection easier",
        "Creates false negatives (missed fraud) and false positives (wasted reviews) simultaneously",
        "Only affects marketing",
        "Has no impact on controls",
      ],
      answer: 1,
      explain: [
        "Wrong — dirty data degrades detection, not improves it.",
        "Correct — missing fields cause misses; inconsistent formats cause false hits — data governance is a control.",
        "Wrong — data quality directly affects control effectiveness.",
        "Wrong — it's foundational, not incidental.",
      ],
    },
    {
      q: "Fraud programme governance requires which structure?",
      options: [
        "Fraud team reporting to marketing",
        "Board/audit-committee oversight, defined risk appetite, independent validation and MI reporting",
        "No oversight — fraud is an operational detail",
        "Only IT involvement",
      ],
      answer: 1,
      explain: [
        "Wrong — marketing has no fraud oversight role.",
        "Correct — governance = senior ownership, risk appetite, independent challenge and regular MI to the board.",
        "Wrong — fraud is an enterprise risk requiring board-level attention.",
        "Wrong — IT implements; governance spans business, risk and audit.",
      ],
    },
  ],
  "fraud-prevention/6.6": [
    {
      q: "'Learning from cases' in fraud programmes means:",
      options: [
        "Punishing the analysts involved",
        "Systematically extracting lessons — control gaps, detection misses, process failures — into programme improvements",
        "Archiving cases and forgetting them",
        "Only reporting losses to insurance",
      ],
      answer: 1,
      explain: [
        "Wrong — blame culture suppresses reporting; learning requires psychological safety.",
        "Correct — each case is data: what failed, what worked, what to change — fed back into controls.",
        "Wrong — archived cases teach nothing.",
        "Wrong — insurers want data too, but organisational learning is broader.",
      ],
    },
    {
      q: "Fraud loss data should be analysed by:",
      options: [
        "Total amount only",
        "Typology, vector, detection stage, time-to-detect and control failure point",
        "Customer age only",
        "Whether the fraudster was caught",
      ],
      answer: 1,
      explain: [
        "Wrong — totals hide patterns.",
        "Correct — multidimensional analysis reveals which vectors and control gaps actually cost money.",
        "Wrong — demographics are context, not the analytical frame.",
        "Wrong — apprehension isn't the programme metric; loss prevention is.",
      ],
    },
    {
      q: "A fraud case review that finds 'controls worked as designed' should still ask:",
      options: [
        "Nothing — move on",
        "Whether the design itself is adequate — working controls can still be the wrong controls",
        "Only who to blame",
        "Whether to fire the fraudster",
      ],
      answer: 1,
      explain: [
        "Wrong — 'worked as designed' can mean the design is flawed.",
        "Correct — effectiveness review questions the design itself, not just execution.",
        "Wrong — blame isn't the review's purpose.",
        "Wrong — prosecution is separate from control improvement.",
      ],
    },
  ],
  "fraud-prevention/7.7": [
    {
      q: "A mature fraud programme integrates which functions?",
      options: [
        "Only the fraud team",
        "Prevention, detection, investigation, response, learning and governance across all business lines",
        "Only customer service",
        "Only law enforcement liaison",
      ],
      answer: 1,
      explain: [
        "Wrong — fraud is enterprise-wide, not a silo.",
        "Correct — mature programmes span the full lifecycle: prevent → detect → investigate → respond → learn → govern.",
        "Wrong — CS is one touchpoint among many.",
        "Wrong — LE liaison is one component, not the programme.",
      ],
    },
    {
      q: "The 'three lines of defence' model for fraud assigns:",
      options: [
        "All fraud work to auditors",
        "Business ownership of risk, risk/compliance oversight, and independent audit assurance",
        "Fraud only to the fraud team",
        "Detection only to IT",
      ],
      answer: 1,
      explain: [
        "Wrong — audit is the third line, not the whole model.",
        "Correct — 1st line owns the risk, 2nd line oversees, 3rd line assures — shared accountability.",
        "Wrong — fraud isn't one team's job.",
        "Wrong — detection spans business rules, data science and operations.",
      ],
    },
    {
      q: "A fraud programme's ultimate success metric is:",
      options: [
        "Number of fraud cases opened",
        "Net fraud loss reduction and customer trust — balanced against control costs and friction",
        "Alerts generated per month",
        "Staff hired in the fraud team",
      ],
      answer: 1,
      explain: [
        "Wrong — case volume can rise with better detection, not less fraud.",
        "Correct — the goal is net loss reduction weighed against control cost and customer friction — a balanced scorecard.",
        "Wrong — alert volume measures activity, not outcomes.",
        "Wrong — headcount is input, not outcome.",
      ],
    },
  ],
  "sanctions-screening/2.6": [
    {
      q: "Conflicts of law in sanctions arise when:",
      options: [
        "Two countries ban the same thing",
        "One jurisdiction mandates a transaction while another prohibits it — e.g., US sanctions vs EU rules",
        "A customer holds two passports",
        "Banks operate in only one country",
      ],
      answer: 1,
      explain: [
        "Wrong — identical bans don't conflict.",
        "Correct — extraterritorial regimes (US secondary sanctions) can prohibit what another jurisdiction requires — a real compliance dilemma.",
        "Wrong — passport count doesn't create legal conflict.",
        "Wrong — multi-jurisdiction banks face this daily.",
      ],
    },
    {
      q: "When sanctions regimes conflict, institutions typically resolve by:",
      options: [
        "Ignoring all sanctions",
        "Legal analysis, jurisdictional priority rules and sometimes regulator guidance or blocking statutes",
        "Always following the strictest rule regardless of legality",
        "Flipping a coin",
      ],
      answer: 1,
      explain: [
        "Wrong — ignoring sanctions is a violation.",
        "Correct — conflicts require legal analysis, applicable-law determination and sometimes government licences or blocking-statute protections.",
        "Wrong — 'strictest' isn't always lawful where you operate.",
        "Wrong — decisions need documented legal reasoning, not chance.",
      ],
    },
    {
      q: "Blocking statutes (e.g., EU/Iran blocking regulation) exist to:",
      options: [
        "Help sanctioned entities evade detection",
        "Prohibit compliance with certain foreign sanctions, protecting EU operators from extraterritorial measures",
        "Ban all US banks from Europe",
        "Replace national sanctions law",
      ],
      answer: 1,
      explain: [
        "Wrong — they protect legitimate operators, not evasion.",
        "Correct — blocking statutes nullify specified foreign sanctions within the bloc, creating direct conflict with US measures.",
        "Wrong — they don't ban anyone; they regulate compliance behaviour.",
        "Wrong — they coexist with, not replace, domestic regimes.",
      ],
    },
  ],
  "sanctions-screening/3.6": [
    {
      q: "In correspondent banking, sanctions risk concentrates because:",
      options: [
        "Correspondents only serve domestic clients",
        "The correspondent processes another bank's customers with limited visibility into underlying parties",
        "SWIFT messages contain no names",
        "Correspondent relationships are unregulated",
      ],
      answer: 1,
      explain: [
        "Wrong — correspondents serve foreign banks' clients, not just domestic.",
        "Correct — nested exposure: you may clear transactions for parties several banks removed, relying on downstream controls.",
        "Wrong — messages carry names/identifiers; the issue is limited context.",
        "Wrong — correspondents are heavily regulated, often with enhanced obligations.",
      ],
    },
    {
      q: "Financial messaging systems (SWIFT etc.) matter for sanctions because:",
      options: [
        "They are untraceable",
        "They carry payment data that screening must intercept — disconnection is itself a sanctions tool",
        "They only handle cash",
        "They are exempt from all regulation",
      ],
      answer: 1,
      explain: [
        "Wrong — messages are logged and auditable.",
        "Correct — payment instructions flow through messaging networks; screening at the messaging/payment layer is a key control, and disconnection is an enforcement lever.",
        "Wrong — they transmit electronic payment data.",
        "Wrong — messaging providers face their own obligations.",
      ],
    },
    {
      q: "Nested correspondent chains increase sanctions risk primarily through:",
      options: [
        "Faster payment speeds",
        "Opacity — each intermediary sees less of the underlying customer and transaction purpose",
        "Lower fees",
        "Better documentation",
      ],
      answer: 1,
      explain: [
        "Wrong — speed is irrelevant to the risk mechanism.",
        "Correct — each hop strips context; by the time a payment reaches you, the beneficial parties may be invisible.",
        "Wrong — cost isn't the risk factor.",
        "Wrong — chains typically degrade, not improve, documentation.",
      ],
    },
  ],
  "sanctions-screening/4.7": [
    {
      q: "What screening CANNOT see is best described as:",
      options: [
        "Names on sanctions lists",
        "Sanctioned parties using unlisted aliases, front companies, intermediaries or non-obvious ownership structures",
        "Exact date of birth matches",
        "Country of incorporation",
      ],
      answer: 1,
      explain: [
        "Wrong — listed names are exactly what screening catches.",
        "Correct — screening matches data against lists; it cannot detect actors who deliberately hide behind unlisted entities.",
        "Wrong — DOB is a standard matching attribute.",
        "Wrong — jurisdiction is visible data.",
      ],
    },
    {
      q: "The 'denominator problem' in sanctions screening refers to:",
      options: [
        "Too few names on lists",
        "The vast number of false positives generated when fuzzy matching a large customer base against lists",
        "Missing birth dates",
        "Slow screening software",
      ],
      answer: 1,
      explain: [
        "Wrong — lists aren't the problem; match volume is.",
        "Correct — fuzzy name matching at scale produces overwhelming false-positive volumes that bury real hits.",
        "Wrong — missing attributes reduce matches, not create them.",
        "Wrong — speed isn't the conceptual issue.",
      ],
    },
    {
      q: "Screening's blind spot around ownership means institutions must supplement with:",
      options: [
        "Nothing — lists cover everything",
        "Beneficial ownership data, adverse media, PEP screening and ongoing monitoring",
        "Only credit checks",
        "Customer questionnaires alone",
      ],
      answer: 1,
      explain: [
        "Wrong — lists alone miss structured evasion.",
        "Correct — ownership resolution plus media/PEP monitoring catches what name-matching can't.",
        "Wrong — creditworthiness says nothing about sanctions exposure.",
        "Wrong — self-declared questionnaires are weak evidence for sanctioned ownership.",
      ],
    },
  ],
  "sanctions-screening/5.6": [
    {
      q: "The most common reason screening misses real sanctions exposure is:",
      options: [
        "Sanctioned parties always use their real names",
        "Data quality gaps — missing identifiers, transliteration variants, incomplete customer records",
        "Screening runs too frequently",
        "Lists are updated too often",
      ],
      answer: 1,
      explain: [
        "Wrong — sanctioned actors routinely obscure identifiers.",
        "Correct — misses usually come from poor input data: name variants, missing DOB/nationality, stale records.",
        "Wrong — frequency isn't the issue; data quality is.",
        "Wrong — frequent updates help; they don't cause misses.",
      ],
    },
    {
      q: "Payment-screening misses happen most often at:",
      options: [
        "The onboarding stage only",
        "The transaction stage — where counterparty details are incomplete or payments route through intermediaries",
        "The marketing stage",
        "Annual audit time",
      ],
      answer: 1,
      explain: [
        "Wrong — onboarding screening is just the start.",
        "Correct — real-time payment screening faces incomplete counterparty data and intermediary opacity — the hardest point to catch.",
        "Wrong — marketing is irrelevant.",
        "Wrong — audits review controls, not intercept payments.",
      ],
    },
    {
      q: "Reducing screening misses requires investment in:",
      options: [
        "More customer-facing staff",
        "Data quality, list coverage (all relevant regimes), fuzzy-match tuning and retrospective screening",
        "Longer customer forms",
        "Fewer alerts",
      ],
      answer: 1,
      explain: [
        "Wrong — headcount doesn't fix data gaps.",
        "Correct — misses shrink via better data, comprehensive lists, calibrated matching and retroactive re-screening.",
        "Wrong — form length isn't the lever.",
        "Wrong — fewer alerts usually means more misses, not fewer.",
      ],
    },
  ],
  "sanctions-screening/6.6": [
    {
      q: "When a sanctions match is confirmed as real, the required response is:",
      options: [
        "Continue the relationship normally",
        "Freeze/block per the applicable regime, prohibit dealings and report to the authority",
        "Ask the customer to explain themselves",
        "Wait for a court order before acting",
      ],
      answer: 1,
      explain: [
        "Wrong — confirmed matches require immediate restrictive action.",
        "Correct — freeze/block, cease dealings, and report within the regime's timelines — strict liability applies.",
        "Wrong — customer explanation doesn't cure a true match.",
        "Wrong — blocking obligations are immediate; court orders follow investigation.",
      ],
    },
    {
      q: "A 'true positive' sanctions match must be distinguished from a false positive by:",
      options: [
        "Guessing based on the name",
        "Documented due diligence — verifying identity against authoritative data before deciding",
        "Asking the counterparty politely",
        "Ignoring minor differences",
      ],
      answer: 1,
      explain: [
        "Wrong — name similarity alone doesn't confirm identity.",
        "Correct — true/false determination requires documented verification: DOB, nationality, addresses, corporate structure.",
        "Wrong — self-reporting isn't verification.",
        "Wrong — 'minor differences' is exactly where false positives hide.",
      ],
    },
    {
      q: "The escalation path for a confirmed match typically ends with:",
      options: [
        "A warning letter to the customer",
        "Blocking, reporting to the FIU/OFAC-equivalent, and potentially law-enforcement referral",
        "Closing the file quietly",
        "Transferring to another bank",
      ],
      answer: 1,
      explain: [
        "Wrong — warnings don't satisfy blocking/reporting duties.",
        "Correct — confirmed matches trigger freeze, mandatory reporting and possible LE involvement.",
        "Wrong — quiet closure violates reporting obligations.",
        "Wrong — transferring exposure isn't a compliance response.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module-check sequencing — a module's chapters stay locked until    */
/* every earlier module check has been passed, in order.              */
/* ------------------------------------------------------------------ */

export function moduleQuizPassed(
  progress: Record<string, string> | null | undefined,
  slug: string,
  moduleNum: number
): boolean {
  return !!progress?.[`mquizpass:${slug}/${moduleNum}`];
}

function hasModuleQuiz(slug: string, moduleNum: number): boolean {
  return (MODULE_QUIZZES[slug]?.[moduleNum]?.length ?? 0) > 0;
}

/**
 * Have all quiz-bearing modules before `moduleNum` been passed?
 * Guests (no progress) are never gated.
 */
export function earlierModuleQuizzesPassed(
  progress: Record<string, string> | null | undefined,
  slug: string,
  moduleNum: number | undefined
): boolean {
  if (!progress || moduleNum == null) return true;
  const course = getCourse(slug);
  if (!course) return true;
  const idx = course.modules.findIndex((m) => m.num === moduleNum);
  if (idx <= 0) return true;
  for (let i = 0; i < idx; i++) {
    const mn = course.modules[i].num;
    if (hasModuleQuiz(slug, mn) && !moduleQuizPassed(progress, slug, mn)) {
      return false;
    }
  }
  return true;
}

/**
 * Is this chapter locked because an earlier module check wasn't passed?
 * Same grandfathering rule as chapter locks: chapters already opened stay open.
 */
export function isModuleGateLocked(
  progress: Record<string, string> | null | undefined,
  slug: string,
  moduleNum: number | undefined,
  currentNum?: string
): boolean {
  if (!CHAPTER_QUIZ_GATE || !progress || moduleNum == null) return false;
  if (earlierModuleQuizzesPassed(progress, slug, moduleNum)) return false;
  if (currentNum && progress[`chapter:${slug}/${currentNum}`]) return false;
  return true;
}
