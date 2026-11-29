import type { ModuleQuizQuestion } from "./module-quizzes";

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
  "trade-based-laundering/1.4": [
    {
      q: "In trade finance, the point where documents (invoice, bill of lading) are presented for payment is called:",
      options: [
        "The settlement window",
        "Presentation under the documentary credit",
        "The audit trail",
        "Final integration",
      ],
      answer: 1,
      explain: [
        "Wrong — settlement window is vague; presentation is the defined documentary-credit event.",
        "Correct — under a letter of credit, the beneficiary presents documents claiming compliance; the bank pays against conforming documents, not verified goods.",
        "Wrong — the audit trail is the records created, not the payment trigger.",
        "Wrong — integration is a laundering stage, not a trade-finance mechanism.",
      ],
    },
    {
      q: "Why is documentary trade finance especially vulnerable to TBML?",
      options: [
        "Banks verify the physical goods on every shipment",
        "Payment is made against documents, not against verification that goods match their declared value or even exist",
        "Letters of credit require real-time cargo tracking by law",
        "TBML only works through cash transactions, never trade",
      ],
      answer: 1,
      explain: [
        "Wrong — banks almost never inspect cargo; that assumption is the vulnerability.",
        "Correct — the bank's obligation is documentary compliance; inflated invoices or phantom shipments pass if paperwork is conforming.",
        "Wrong — no jurisdiction requires banks to physically track cargo as a payment condition.",
        "Wrong — TBML is defined by the use of trade instruments; 'never trade' is false.",
      ],
    },
    {
      q: "A classic TBML red flag at the trade-finance stage is:",
      options: [
        "A well-known importer using an established correspondent bank",
        "Unit prices that diverge sharply from market benchmarks, or repeated shipments of the same commodity at implausible values",
        "A single large shipment with full insurance documentation",
        "Trade between two FATF-member countries with standard documentation",
      ],
      answer: 1,
      explain: [
        "Wrong — known parties and established corridors are baseline, not red flags.",
        "Correct — price anomalies versus market data and repetitive implausible flows are core TBML indicators detectable at onboarding and transaction review.",
        "Wrong — insured, documented shipments are normal trade finance.",
        "Wrong — FATF-to-FATF trade with standard docs is lower risk, not a flag.",
      ],
    },
  ],
};
