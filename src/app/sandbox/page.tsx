import type { Metadata } from "next";
import { type SandboxScenario } from "@/components/AlertSandbox";
import SandboxExperience from "@/components/SandboxExperience";
import { isProPlan } from "@/components/ProGate";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Alert Triage Sandbox — AML Alert Disposition Practice",
  description:
    "Hands-on KYC analyst sandbox — mock alerts, onboarding and SAR scenarios with disposition feedback.",
};

const SCENARIOS: SandboxScenario[] = [
  {
    id: "1042",
    title: "Structuring across three branches",
    alert:
      "Rule S-114 fired: 6 cash deposits of $9,400–$9,800 within 4 days at three different branches, all just under the $10,000 CTR threshold.",
    facts: [
      "Customer: 'QuickCash Solutions', registered 11 months ago, claims to run a food truck",
      "Deposits made by three different individuals, each depositing for 'a friend'",
      "No prior cash activity on the account; funds withdrawn same-day via wire to a Nevada LLC",
      "Customer could not explain the business purpose when contacted",
    ],
    txns: [
      { id: "DEP-8801", date: "Mon", detail: "Cash deposit — 'for a friend'", amount: "$9,400", channel: "Branch #12", tm: "S-114: sub-CTR cash, 1st hit", screening: "N/A — cash, no counterparty", osint: "Depositor not on staff list" },
      { id: "DEP-8802", date: "Tue", detail: "Cash deposit — different person", amount: "$9,600", channel: "Branch #04", tm: "S-114: velocity + threshold proximity", screening: "N/A — cash", osint: "No match to any account holder" },
      { id: "DEP-8803", date: "Wed", detail: "Cash deposit — third individual", amount: "$9,800", channel: "Branch #07", tm: "S-114: multi-branch pattern forming", screening: "N/A — cash", osint: "Branch #07 is 40 km from declared business address" },
      { id: "DEP-8804", date: "Thu", detail: "Cash deposit — 'friend of owner'", amount: "$9,450", channel: "Branch #12", tm: "S-114: 4th sub-CTR deposit in 4 days", screening: "N/A — cash", osint: "—" },
      { id: "DEP-8805", date: "Fri", detail: "Cash deposit — new face again", amount: "$9,700", channel: "Branch #04", tm: "S-114: structuring score 87/100", screening: "N/A — cash", osint: "No food-truck permit found in city registry" },
      { id: "WIRE-2201", date: "Sat", detail: "Outbound wire — 94% of balance", amount: "$56,950", channel: "Wire → Nevada LLC", tm: "Pass-through rule P-9 fired", screening: "Silverline Trading LLC — clean, but opaque shell", osint: "LLC formed 6 weeks ago, no website, no employees listed" },
    ],
    options: [
      {
        label: "Close as false positive — amounts are under the reporting threshold",
        feedback:
          "Wrong. The threshold is exactly what the pattern is designed around. Six sub-threshold deposits by different people, same-week, same-day withdrawal — this is textbook structuring. The CTR threshold doesn't make it safe; it makes it suspicious.",
      },
      {
        label: "Escalate to case and prepare SAR/STR",
        correct: true,
        feedback:
          "Correct. Multiple red flags converge: structuring below threshold, third-party depositors, immediate outbound wires to an opaque entity, and an unexplained business profile. This meets the suspicion threshold — investigate and likely file.",
      },
      {
        label: "Request updated KYC documents and close",
        feedback:
          "Partial credit at best. Refreshing KYC is reasonable as a parallel step, but closing the alert without investigation ignores active structuring. KYC refresh doesn't explain why three different people deposited cash for a food-truck account.",
      },
      {
        label: "Flag for fraud team — possible account takeover",
        feedback:
          "Wrong team. The deposits were made in person by different individuals who claimed to act for friends — this is placement-layer laundering behaviour, not unauthorised account access. Route to ML investigation, not fraud.",
      },
    ],
    checks: [
      { area: "TM", q: "Did the rule fire on the pattern or just the amount?", a: "S-114 is an aggregation rule — it fired on velocity + threshold proximity across branches and depositors, which is exactly what per-transaction CTR checks are designed to miss. The alert is well-founded." },
      { area: "Screening", q: "Why is screening 'N/A' on the deposits but still relevant?", a: "Cash deposits have no counterparty to screen — the screening gap is on the *outbound* side. WIRE-2201's beneficiary screened clean, but a 6-week-old Nevada LLC with no footprint is a classic layering endpoint; clean screening ≠ clean entity." },
      { area: "OSINT", q: "What does open-source data add here?", a: "QuickCash Solutions has no registered food-truck permit, no health-department record, no social or review footprint — the claimed business doesn't exist publicly. OSINT turns 'unexplained' into 'unverifiable'." },
      { area: "EDD", q: "What should the RFI ask to break the tie?", a: "Three questions: source of the cash for each deposit, the relationship between the five depositors, and the business purpose of Silverline Trading LLC. Legitimate answers exist; the pattern suggests they won't." },
    ],
  },
  {
    id: "2077",
    title: "Payroll-sized velocity on a dormant account",
    alert:
      "Rule V-208 fired: dormant account (no activity 14 months) received 40 inbound wires totalling $1.9M in 72 hours, then 38 outbound wires to 31 different jurisdictions.",
    facts: [
      "Customer: 'Meridian Trade Holdings', Cyprus entity, opened 3 years ago",
      "Account was dormant since onboarding; no stated expected activity profile",
      "Inbound wires from 9 unrelated companies in 6 countries",
      "Outbound wires went to high-risk corridors incl. sanctioned-region banks",
      "No supporting invoices or contracts produced when asked",
    ],
    txns: [
      { id: "WR-3101", date: "Day 1", detail: "Inbound wire — first in 14 months", amount: "$410,000", channel: "Wire ← Baltic Freight GmbH (DE)", tm: "V-208: dormant-account reactivation", screening: "Clean — but first-time counterparty", osint: "GmbH registry shows 2 employees, €90k turnover" },
      { id: "WR-3102", date: "Day 1", detail: "Inbound wire — unrelated sender", amount: "$380,000", channel: "Wire ← Caspian Agro SA (KZ)", tm: "V-208: multi-source inflow", screening: "Clean", osint: "No shared directors/addresses with customer" },
      { id: "WR-3103", date: "Day 2", detail: "Inbound wire — 3rd unrelated source", amount: "$290,000", channel: "Wire ← Andes Minerals (CL)", tm: "V-208: velocity 9 wires/24h", screening: "Fuzzy match on 'Andes' — cleared", osint: "Minerals co. has no trade-finance history with Cyprus" },
      { id: "OUT-5501", date: "Day 2", detail: "Outbound wire — pass-through begins", amount: "$500,000", channel: "Wire → Gulf Star Trading (AE)", tm: "P-9: >80% same-day pass-through", screening: "Beneficiary clean; corridor high-risk", osint: "AE free-zone entity, no website" },
      { id: "OUT-5502", date: "Day 3", detail: "Outbound fan-out — jurisdiction #12", amount: "$450,000", channel: "Wire → Orion Metals FZE (AE)", tm: "V-208: 31 unique beneficiaries", screening: "Clean", osint: "—" },
      { id: "OUT-5503", date: "Day 3", detail: "Outbound — sanctioned-region bank corridor", amount: "$410,000", channel: "Wire → Nile Commodities (EG)", tm: "Corridor rule C-12 fired", screening: "Bank on enhanced-monitoring list", osint: "EG entity 8 months old" },
    ],
    options: [
      {
        label: "Escalate to case — possible TBML / layering",
        correct: true,
        feedback:
          "Correct. Dormant account + sudden high-velocity multi-source inflows + fan-out to many jurisdictions + sanctioned-corridor exposure + no commercial justification = classic layering. This needs a full investigation and almost certainly a SAR/STR.",
      },
      {
        label: "Close — large trade companies move money quickly",
        feedback:
          "Dangerous assumption. Trade companies move money, but not like this: 9 unrelated senders, 31 unrelated recipients, no documentation, dormant profile. Velocity without an economic story is the definition of a red flag.",
      },
      {
        label: "Sanctions screen the counterparties and close if clean",
        feedback:
          "Screening is necessary but not sufficient. Even if no counterparty is listed, the pattern itself — unexplained pass-through — warrants escalation. Clean screening ≠ clean activity.",
      },
      {
        label: "Ask the customer to explain, then close either way",
        feedback:
          "Customer outreach is a valid step but not a disposition. If the explanation is unsatisfactory — and here none was produced — the alert escalates. You can't outsource the decision to the subject of the alert.",
      },
    ],
    checks: [
      { area: "TM", q: "Why did V-208 fire — what pattern does it encode?", a: "Dormancy + sudden multi-source inflow + same-day fan-out to many beneficiaries. Each element alone is normal for trade; the *combination* within 72 hours is the layering signature the rule is built to catch." },
      { area: "Screening", q: "Counterparties screened clean — does that change the call?", a: "No. Screening answers 'is this entity listed?', not 'is this flow explained?'. Nine unrelated senders, 31 unrelated recipients and no documentation is unexplained pass-through regardless of list status — clean screening is necessary, never sufficient." },
      { area: "OSINT", q: "What did open-source checks reveal?", a: "Baltic Freight's registry shows €90k turnover — it cannot plausibly be sending $410k wires. The mismatch between observed entity scale and transaction size is exactly what OSINT is for." },
      { area: "EDD", q: "What would resolve this case legitimately?", a: "Trade contracts, bills of lading and invoices tying each inbound wire to a real shipment — the customer produced none. Absence of documentation on a dormant account reactivating at this velocity is itself the finding." },
    ],
  },
  {
    id: "3315",
    title: "Charity donation pattern",
    alert:
      "Rule C-77 fired: registered charity received 15 donations of $4,500–$4,900 in one week, each from a different donor, all cash deposits at branches.",
    facts: [
      "Customer: 'Helpline Foundation', registered NGO, 6-year relationship",
      "Donations consistent with their published fundraising campaigns",
      "Donors gave names and contact details; several are repeat donors",
      "Funds mostly retained in account; small disbursements to known programme vendors",
      "Charity is on your institution's PEP-adjacent watchlist for founder's political role",
    ],
    txns: [
      { id: "DON-2201", date: "Mon", detail: "Cash donation — named donor, contact given", amount: "$4,500", channel: "Branch #03", tm: "C-77: cluster of sub-$5k cash", screening: "Donor clean; repeat donor on file", osint: "Matches published Ramadan campaign" },
      { id: "DON-2202", date: "Tue", detail: "Cash donation — different donor", amount: "$4,900", channel: "Branch #07", tm: "C-77: 3rd sub-threshold cash in 48h", screening: "Donor clean", osint: "Donor name appears in charity's public donor list" },
      { id: "DON-2203", date: "Wed", detail: "Cash donation — repeat of known supporter", amount: "$4,700", channel: "Branch #03", tm: "C-77: pattern continues", screening: "Clean — flagged PEP-adjacent org", osint: "Amount consistent with their average gift" },
      { id: "PAY-881", date: "Thu", detail: "Disbursement — programme vendor payment", amount: "$12,300", channel: "Wire → field partner", tm: "No alert — expected disbursement", screening: "Vendor vetted, clean", osint: "Vendor matches annual report line item" },
    ],
    options: [
      {
        label: "Escalate immediately — PEP-linked charity is high risk",
        feedback:
          "Over-triage. The PEP connection raises the risk rating but doesn't convert legitimate fundraising into suspicion. The activity is consistent with the charity's stated purpose, donors are identifiable, and disbursements match known vendors. Apply EDD (enhanced monitoring, senior sign-off) — don't treat presence of risk as presence of suspicion.",
      },
      {
        label: "Close as false positive — pattern matches legitimate fundraising",
        correct: true,
        feedback:
          "Correct disposition — with a caveat. The activity is explained by the charity's campaigns, but because the founder is politically exposed, the right action is: document the rationale, apply enhanced ongoing monitoring, and ensure the PEP link is reflected in the risk rating. 'False positive' here means 'explained', not 'ignored'.",
      },
      {
        label: "SAR/STR — donations just under $5,000 look like structuring",
        feedback:
          "Wrong. There's no $5,000 CTR-style threshold for charity donations in most regimes, and the pattern (many small donors) is the *expected* shape of charitable giving — the opposite of structuring (one actor splitting money). Reporting legitimate donations wastes FIU resources and can damage a real NGO.",
      },
      {
        label: "Freeze the account pending review",
        feedback:
          "Disproportionate. Freezing a registered charity's account disrupts legitimate humanitarian work — the exact de-risking harm the FATF warns about. Enhanced monitoring and documentation are proportionate; account freezing requires specific legal grounds you don't have here.",
      },
    ],
    checks: [
      { area: "TM", q: "Why is C-77 a weak signal here?", a: "The rule sees 'many small cash deposits' — but for a charity, many small donors IS the expected shape of giving. Structuring is one actor splitting money; this is many actors giving small amounts. Inverse pattern." },
      { area: "Screening", q: "The founder is a PEP — why not escalate?", a: "PEP status raises inherent risk, it doesn't create suspicion. The right response is EDD: enhanced monitoring, senior sign-off, source-of-wealth on the founder — not treating legitimate fundraising as illicit." },
      { area: "OSINT", q: "What corroborated legitimacy?", a: "The charity is registered, campaigns are published, donors appear on their public donor list, and the disbursement matches an annual-report vendor. OSINT confirmed the story the transactions told." },
      { area: "EDD", q: "What does 'false positive with caveats' actually mean?", a: "Disposition = explained, not ignored: document the rationale, apply ongoing EDD because of the PEP link, and reflect it in the risk rating. A clean close without that paper trail is the real failure." },
    ],
  },
  {
    id: "4091",
    title: "Crypto off-ramp then immediate cash-out",
    alert:
      "Rule X-19 fired: personal account received 22 crypto exchange payouts (converted to fiat) totalling $340k over 10 days, then withdrew 95% in cash across 4 branches within 48 hours of each credit.",
    facts: [
      "Customer: 'Daniel O.', declared occupation: unemployed student",
      "Crypto sources included two unregistered exchanges and one mixing-service-adjacent platform",
      "Cash withdrawals made in denominations consistent with darknet-market purchase patterns",
      "No prior banking history; account opened 6 weeks ago",
      "Customer became evasive when asked about crypto source",
    ],
    txns: [
      { id: "CR-771", date: "Day 1", detail: "Fiat credit — exchange payout #1", amount: "$48,000", channel: "Wire ← Unregistered exchange 'CoinGate-X'", tm: "X-19: crypto-fiat conversion cluster", screening: "Exchange not on any register — unregulated", osint: "Domain registered 3 months ago, no company info" },
      { id: "CR-772", date: "Day 4", detail: "Fiat credit — payout #2", amount: "$52,000", channel: "Wire ← same unregistered exchange", tm: "X-19: repeated conversion pattern", screening: "Same — unregulated VASP", osint: "—" },
      { id: "CR-773", date: "Day 7", detail: "Fiat credit — mixing-adjacent platform", amount: "$61,000", channel: "Wire ← 'PrivacySwap' service", tm: "X-19 + mixer-adjacency flag", screening: "Service flagged in chain-analytics feeds", osint: "PrivacySwap appears on several VASP warning lists" },
      { id: "CASH-31", date: "Day 8", detail: "Cash withdrawal — 95% of credits", amount: "$41,000", channel: "Branch #05 + 3 others", tm: "Pass-through P-9: same-week extraction", screening: "N/A — cash", osint: "Withdrawals in $100s — darknet-market denomination pattern" },
      { id: "CASH-32", date: "Day 9", detail: "Cash withdrawal — final sweep", amount: "$38,500", channel: "Branch #09", tm: "Account drained to <$500", screening: "N/A — cash", osint: "Customer stopped responding to source-of-funds RFI" },
    ],
    options: [
      {
        label: "Close — crypto trading is legal in our jurisdiction",
        feedback:
          "Legality of crypto isn't the issue — the *pattern* is. Unregistered/mixing-adjacent sources + rapid full cash-out + implausible income profile + evasion = classic layering through VASPs. 'It's legal' answers the wrong question.",
      },
      {
        label: "Escalate to case and prepare SAR/STR",
        correct: true,
        feedback:
          "Correct. The convergence is strong: anonymous crypto sources (mixers are a primary TBML/ML typology), immediate cash extraction defeating the trace, income inconsistency, and customer evasion. This is a textbook VASP-layering case for investigation and likely reporting.",
      },
      {
        label: "Close — cash withdrawals are the customer's right",
        feedback:
          "Customers can withdraw cash, but the *combination* here — source, speed, amount, profile — is what makes it suspicious. Rights don't neutralise suspicious-activity analysis; they just mean you document carefully before acting.",
      },
      {
        label: "Refer to fraud team — possible scam victim",
        feedback:
          "Consider it, but the evidence points away from victimhood: the account holder is converting and extracting, not being defrauded. Scam-victim patterns show inbound scam proceeds, not outbound crypto-to-cash layering. If anything, this profile fits money-mule or laundering behaviour.",
      },
    ],
    checks: [
      { area: "TM", q: "What does X-19 actually measure?", a: "Crypto-to-fiat conversion velocity + cash extraction ratio. It fired because the pattern — repeated VASP payouts followed by near-total cash-out — matches the layering-through-VASPs typology, not because crypto itself is risky." },
      { area: "Screening", q: "The sources aren't on sanctions lists — why escalate?", a: "Sanctions screening is one check; VASP due diligence is another. Unregistered exchanges and mixer-adjacent services fail the *source-quality* test — you can't establish where the crypto came from, which is the core of crypto AML." },
      { area: "OSINT", q: "What did the denomination analysis show?", a: "Cash withdrawals clustered in small bills consistent with darknet-market purchase patterns — open-source typology research makes 'random cash-outs' look deliberate. Combined with evasion, the inference strengthens." },
      { area: "EDD", q: "Could this ever be legitimate?", a: "Only with a crypto source trail: exchange records, wallet addresses, transaction hashes tying the fiat to lawful trading. The customer couldn't or wouldn't provide them — on a 6-week-old account with an implausible income profile, that's dispositive." },
    ],
  },
  {
    id: "5120",
    title: "Invoice-backed trade payment",
    alert:
      "Rule T-31 fired: $480k wire to a first-time beneficiary in Vietnam, flagged because invoice amount is 3.2x the historical average for this product line.",
    facts: [
      "Customer: 'Apex Textiles Ltd', 8-year customer, documented import business",
      "Beneficiary: 'Saigon Fabrics Co', new payee, verified Vietnamese company registry",
      "Invoice provided: 40,000 units cotton fabric @ $12/unit = $480,000 — matches wire exactly",
      "Apex's declared annual import volume historically ~$1.5M; this single payment is 32% of annual",
      "Product (raw cotton) is a known TBML-adjacent commodity but the invoice is internally consistent",
      "Shipment docs show goods departed port 3 weeks before payment",
    ],
    txns: [
      { id: "WR-9901", date: "Historical avg", detail: "Monthly supplier payments — same product line", amount: "~$150,000", channel: "Wire → various", tm: "Baseline — no alerts", screening: "Clean", osint: "Matches declared import volumes" },
      { id: "WR-9902", date: "This case", detail: "Single wire — new beneficiary, first-time payee", amount: "$480,000", channel: "Wire → Saigon Fabrics Co (VN)", tm: "T-31: 3.2× historical product-line average", screening: "Beneficiary verified — VN company registry, clean lists", osint: "New supplier relationship; invoice INV-4471 internally consistent" },
      { id: "DOC-77", date: "Supporting", detail: "Bill of lading — goods departed 3 weeks pre-payment", amount: "40,000 units cotton", channel: "Document check", tm: "N/A — documentary control", screening: "N/A", osint: "Unit price $12 within cotton market range" },
    ],
    options: [
      {
        label: "Close as explained — invoice, registry and shipping docs all reconcile",
        correct: true,
        feedback:
          "Correct — this is the healthy outcome of a good alert. Everything reconciles: real beneficiary, matching invoice, real shipment, consistent commodity. The 3.2x deviation is explained by a new supplier relationship. Document the rationale (invoice #, BL reference, registry check) so the next reviewer sees the work — 'explained' dispositions still need evidence.",
      },
      {
        label: "Escalate — first-time beneficiary to Vietnam is inherently high risk",
        feedback:
          "Geography raises inherent risk but doesn't create suspicion. Vietnamese textile suppliers are ordinary business for a textile importer. When the commercial documentation is complete and consistent, escalating burns investigation capacity that real cases need.",
      },
      {
        label: "SAR/STR — possible TBML over-invoicing",
        feedback:
          "The classic TBML check is whether the *invoice value* matches the *goods' real value* — and nothing here suggests over-invoicing: quantity, unit price, and product are internally consistent for cotton fabric. Reporting a fully documented legitimate trade payment is exactly the false-positive noise SAR regimes are designed to filter out.",
      },
      {
        label: "Request source of funds documentation before releasing payment",
        feedback:
          "SoF verification applies to the *customer's* funding of the payment — and an 8-year trading company paying its own supplier invoice from operating revenue doesn't trigger enhanced SoF. This is disproportionate friction on a documented transaction.",
      },
    ],
    checks: [
      { area: "TM", q: "T-31 fired on a 3.2× deviation — is that a false positive?", a: "No — it's a *well-calibrated* alert. Deviation-from-baseline rules exist to surface exactly this: a payment 3× the norm deserves a look. The look happened, documentation reconciled, and the disposition is 'explained'. That's the system working." },
      { area: "Screening", q: "What did screening actually verify here?", a: "The beneficiary is a real Vietnamese company on clean lists — but screening only clears list status. The TBML check is documentary: invoice vs market price vs shipment. Unit price $12 for cotton is within range; nothing suggests over-invoicing." },
      { area: "OSINT", q: "Why does pre-payment shipment matter?", a: "Goods departing before payment is normal trade finance — it shows the transaction has economic substance, not just paperwork. OSINT on the supplier (real registry, real goods) corroborated the commercial story." },
      { area: "EDD", q: "When WOULD this become a SAR?", a: "If the invoice value exceeded market price (over-invoicing), the 'cotton' was never shipped, or the beneficiary was a shell — the classic TBML trio. Here all three checks passed, which is why 'explained' is the correct disposition." },
    ],
  },
  {
    id: "kyc-01",
    title: "KYC onboarding — the polished application",
    alert:
      "New business onboarding: 'Meridian Trade Holdings Ltd' applies for a corporate account. Documents are impeccable — certified registry extract, MOA, board resolution, lease. But the application form lists a sole director who is also the sole shareholder of the parent company two layers up.",
    facts: [
      "Registry shows parent 'Atlas Holdings' incorporated 3 weeks before Meridian",
      "Atlas's registered address is a virtual office shared by 400+ companies",
      "Declared annual turnover: $12M; the parent's website shows no trading activity",
      "Requested products: multi-currency accounts + trade finance lines",
    ],
    options: [
      {
        label: "Approve — all required documents are certified and match the registry",
        feedback:
          "Documents can be perfect and the customer still be a shell. Certified paperwork proves the entity exists, not that it's real. A parent incorporated weeks earlier, a mailbox address, $12M claimed turnover with no visible activity — the risk is in the structure, not the paperwork.",
      },
      {
        label: "Decline outright — virtual office address is an automatic reject",
        feedback:
          "Too blunt. Virtual offices are legitimate for many real businesses. The answer isn't rejection on one factor — it's escalation: the mismatch between claimed scale and observable activity needs investigation, not a blanket rule.",
      },
      {
        label: "Apply EDD: unwrap ownership to the natural person, corroborate source of wealth, verify trading activity",
        correct: true,
        feedback:
          "Correct. This is KYB done properly — look through the layers to the UBO, corroborate the $12M turnover claim against observable evidence, and treat the freshly-incorporated parent at a mailbox address as a risk signal requiring explanation. EDD either resolves it or gives you a defensible decline.",
      },
      {
        label: "Approve with standard monitoring — onboarding checks are complete",
        feedback:
          "Standard monitoring won't catch this early enough. The risk profile here (opaque ownership, claimed scale, trade finance appetite) puts it outside standard onboarding regardless of document completeness.",
      },
    ],
    checks: [
      { area: "KYB", q: "Why do perfect documents not equal a clean file?", a: "Certified paperwork proves the entity *exists* — registry extract, MOA, resolution. It says nothing about whether the business is *real*. A parent incorporated 3 weeks before the applicant, at a virtual office hosting 400+ companies, is a structural red flag the documents can't explain." },
      { area: "OSINT", q: "What did external checks show?", a: "The parent's website shows no trading activity, no employees, no footprint — directly contradicting the declared $12M turnover. When claimed scale and observable reality diverge by orders of magnitude, EDD is mandatory." },
      { area: "EDD", q: "What does proper unwrapping look like?", a: "Look through to the natural person behind Atlas Holdings, corroborate the $12M turnover against bank statements, tax filings or trade records, and require a credible explanation for the mailbox address. EDD either resolves the file or produces a defensible decline." },
      { area: "SAR", q: "Is this a reportable situation yet?", a: "Not yet — onboarding-stage suspicion calls for EDD and possible decline, not a SAR. SARs need attempted transactions or established suspicion; a refused/declined application with documented concerns is the proportionate outcome." },
    ],
  },
  {
    id: "ubo-01",
    title: "UBO unwrapping — who actually owns this?",
    alert:
      "KYB file review: customer 'Pacific Crest Trading' is owned 100% by 'Silverline Holdings BVI'. Silverline is owned 60% by 'Delta Trust' (a Jersey trust) and 40% by 'R. Okafor'. Delta Trust's deed names settlor 'J. Marchetti' and two discretionary beneficiaries.",
    facts: [
      "No individual appears on Pacific Crest's shareholder register",
      "Trust deed is confidential — beneficiaries take no fixed entitlement",
      "R. Okafor is a PEP (foreign, former minister)",
      "Expected activity: high-value commodity trading, USD/EUR flows",
    ],
    options: [
      {
        label: "UBO is R. Okafor — he owns 40% of the intermediate holder",
        feedback:
          "Wrong arithmetic and wrong logic. Okafor's 40% of Silverline doesn't pass through Delta Trust's 60% — his effective stake in Pacific Crest is 40%, not a clean UBO finding. More importantly, the trust layer means ownership isn't the only route: the settlor and beneficiaries may exercise control without owning anything.",
      },
      {
        label: "No UBO can be identified — file as unresolved and proceed",
        feedback:
          "You can't proceed on 'unresolved.' FATF expects you to look through trusts to settlors, trustees, protectors and beneficiaries with control. An unresolved structure with a foreign PEP in the chain and confidential trust paperwork is an EDD case at minimum — and possibly a decline.",
      },
      {
        label: "Escalate to EDD: identify trust settlor/beneficiaries, treat Okafor as PEP-linked, require source of wealth for all natural persons behind the structure",
        correct: true,
        feedback:
          "Correct. UBO analysis covers control, not just percentages: the settlor J. Marchetti and discretionary beneficiaries are in scope even without fixed entitlements. Okafor's PEP status taints the whole chain. Every natural person behind the structure needs source-of-wealth corroboration before this account should open.",
      },
      {
        label: "The trustee is the UBO — it legally owns the shares",
        feedback:
          "Legal ownership ≠ beneficial ownership. That's the entire point of UBO rules — the trustee holds title, but the beneficial owners are the natural persons behind the trust. Stopping at the trustee defeats the exercise.",
      },
    ],
    checks: [
      { area: "KYB", q: "Why doesn't the 40% calculation work?", a: "Okafor's 40% applies to Silverline Holdings, not Pacific Crest — and Silverline is itself only one layer. Effective ownership requires multiplying through the chain, and the trust layer (60%) breaks clean percentage math entirely. Control matters more than arithmetic." },
      { area: "EDD", q: "Who must be identified behind the trust?", a: "FATF look-through: settlor J. Marchetti, the trustee, any protector, and beneficiaries — including discretionary ones who may exercise control without fixed entitlements. A confidential Jersey trust with a foreign PEP in the chain is maximum-scrutiny territory." },
      { area: "Screening", q: "Where does the PEP status land?", a: "R. Okafor's foreign-PEP status doesn't make him the UBO — it taints the whole structure. Every natural person behind Pacific Crest needs PEP/sanctions screening AND source-of-wealth corroboration before onboarding completes." },
      { area: "SAR", q: "Decline or report?", a: "If EDD can't resolve the structure — unidentified beneficiaries, unverifiable SoW, PEP entanglement — decline with a documented rationale. SAR only if there's suspicion of actual illicit activity; an opaque-but-possibly-legitimate structure is a decline, not a filing." },
    ],
  },
  {
    id: "sar-01",
    title: "SAR narrative — which draft would survive review?",
    alert:
      "You must write the SAR narrative for the Meridian Trade Holdings investigation: 14 structuring-pattern cash deposits, rapid pass-through to three jurisdictions, and a customer who became evasive when asked about source of funds.",
    facts: [
      "Deposits: 14 × ~$9,600–$9,900 over 9 days, all under the $10k CTR line",
      "Funds wired out within 24h to entities in three countries",
      "Customer initially claimed 'consulting revenue', then stopped responding",
      "No legitimate explanation found after RFI and OSINT checks",
    ],
    options: [
      {
        label: "'Customer is laundering money. File SAR immediately.'",
        feedback:
          "Too conclusory — and 'laundering money' asserts guilt. SARs report suspicion, not proof. A reviewer can't test a one-line assertion against the evidence; the narrative must show the facts that generated the suspicion.",
      },
      {
        label: "Chronological facts with exact figures — dates, amounts, counterparties, the CTR-threshold pattern, the pass-through timing, and what the customer said when asked",
        correct: true,
        feedback:
          "Correct. The FinCEN 'complete and sufficient' standard wants the who-what-when-where-why-how: exact amounts, dates, the pattern relative to thresholds, timing of outflows, and the customer's shifting explanations. Let the facts carry the suspicion — that's what makes the SAR actionable for investigators.",
      },
      {
        label: "Focus only on the customer's unresponsiveness — that's the strongest evidence",
        feedback:
          "Evasion is corroborating colour, not the core. The core is the transaction pattern: sub-threshold structuring plus same-day pass-through to opaque entities. A narrative that omits the money trail buries the lead.",
      },
      {
        label: "Include speculation about what the funds might be for — drugs, terrorism — to emphasise severity",
        feedback:
          "Speculation without evidence weakens the filing and can misdirect investigators. Report what the transactions show; typology speculation belongs in the analysis section clearly labelled as such, not asserted as fact.",
      },
    ],
    checks: [
      { area: "TM", q: "What facts carry the suspicion in this case?", a: "The money trail: 14 deposits engineered just under the $10k line across 9 days, same-day pass-through to three jurisdictions, and funds leaving within 24 hours. That pattern — not the customer's mood — is what the SAR must document." },
      { area: "EDD", q: "How does 'evasive when asked' fit the narrative?", a: "As corroboration, not foundation. The customer first claimed 'consulting revenue' then stopped responding — include both facts chronologically. Evasion supports the suspicion the transactions already established; it can't substitute for them." },
      { area: "OSINT", q: "Where does the 'no legitimate explanation' finding come from?", a: "The RFI got no answer and OSINT found no business matching 'consulting revenue' at that scale — the narrative should cite both: what was asked, what was found, what was absent." },
      { area: "SAR", q: "What makes a narrative 'complete and sufficient'?", a: "FinCEN's standard: who (customer + counterparties), what (exact amounts/dates), when (the 9-day window), where (three jurisdictions), why (the suspicious pattern), how (pass-through mechanics). Facts first, analysis labelled, no assertions of guilt — investigators test the filing against evidence." },
    ],
  },
  {
    id: "news-01",
    title: "Crypto in, chips out — the casino conversion",
    alert:
      "Rule G-44 fired: account received three fiat credits converted from stablecoin payouts within 10 days, then the customer purchased casino chips totalling 92% of the credits and cashed out unused chips the same evening.",
    facts: [
      "Customer: 'R. Tan', declared occupation: tourism consultant, account 4 months old",
      "Fiat credits arrived from an unlicensed crypto-fiat conversion service",
      "Chip purchases made in three visits; ~60% of chips never played — bought and cashed same night",
      "A casino host suggested 'premium chip' settlement to a third-party wallet",
      "OSINT: the conversion service appears in a regional money-laundering probe",
    ],
    txns: [
      { id: "CR-901", date: "Day 2", detail: "Fiat credit — stablecoin conversion payout", amount: "$38,000", channel: "Wire ← unlicensed MSB", tm: "G-44: crypto-origin fiat + gaming spend", screening: "MSB unlicensed in jurisdiction", osint: "Service named in Dec 2026 enforcement operation" },
      { id: "CHIP-11", date: "Day 3", detail: "Chip purchase — 'premium' denomination", amount: "$22,000", channel: "Casino cage", tm: "G-44: chip buy 58% of credit", screening: "N/A", osint: "Host offered third-party settlement — declined on record" },
      { id: "CHIP-12", date: "Day 5", detail: "Chip purchase + same-night cash-out", amount: "$15,000", channel: "Casino cage", tm: "Unused-chip redemption flagged", screening: "N/A", osint: "Buy-and-cash pattern = value conversion, not gambling" },
      { id: "CR-902", date: "Day 8", detail: "Second conversion credit", amount: "$29,500", channel: "Wire ← same unlicensed MSB", tm: "G-44: repeat conversion→chip cycle", screening: "Same unlicensed counterparty", osint: "—" },
    ],
    options: [
      {
        label: "Close — gambling winnings are the customer's business",
        feedback:
          "The chips were barely played — this isn't gambling, it's conversion. Stablecoin → fiat → chips → cash is a layering chain using the casino as an integration point. 'Gambling is legal' doesn't answer why the value took that route.",
      },
      {
        label: "Escalate to case and prepare SAR/STR",
        correct: true,
        feedback:
          "Correct. Unlicensed crypto-fiat conversion + minimal actual play + same-night chip redemption + a host offering informal settlement = textbook integration-layer laundering. The pattern converts traceable crypto into spendable cash while generating a plausible 'gambling' cover story.",
      },
      {
        label: "Ban the customer from the casino — problem solved",
        feedback:
          "Exclusion is a casino decision, not a compliance disposition. It neither investigates the source of the funds nor addresses the unlicensed conversion counterparty — and it can look like tipping-off by another route.",
      },
      {
        label: "Ask the casino host what happened and close",
        feedback:
          "The host is part of the risk picture, not the investigator. Relying on staff who may be complicit — or simply out of their depth — isn't a control. The transaction pattern needs formal escalation.",
      },
    ],
    checks: [
      { area: "TM", q: "Why is 'unused chips cashed same night' the key tell?", a: "Real gamblers play chips; launderers buy value and redeem it. Buy-and-cash within hours converts crypto-linked funds into clean cash — the casino becomes a currency exchange wearing a gaming licence." },
      { area: "Screening", q: "The MSB isn't on sanctions lists — does that matter?", a: "Sanctions screening is one lens. Licensing status is another: an unlicensed money-changer handling stablecoin conversions is itself an offence in most regimes — dealing with it is a risk decision, not a list-match question." },
      { area: "OSINT", q: "What did external checks add?", a: "The conversion service appeared in a regional ML probe — corroborating what the transaction pattern suggested. OSINT turns 'unusual' into 'associated with an active investigation'." },
      { area: "EDD", q: "What would the customer need to produce?", a: "Source of the stablecoins: wallet addresses, exchange records, trading history proving lawful acquisition. Absent that, the crypto→chips→cash route is unexplained value movement." },
    ],
  },
  {
    id: "news-02",
    title: "The VIP who was already on the list",
    alert:
      "Rule H-12 fired: 'whale' customer — rated high-risk 14 months ago — has deposited $4.2M across the platform this quarter, triggered a negative-news hit, and requested three same-day withdrawals totalling $610k to a new beneficiary.",
    facts: [
      "Customer: 'D. Marchetti', PEP-adjacent (former regional official's associate)",
      "Risk rating: HIGH — set at onboarding, never actioned",
      "Negative media: named in a fraud investigation report 6 weeks ago",
      "Withdrawals requested to a newly added wallet/payment route",
      "Lifetime turnover ~$9M; the platform earned ~$410k in revenue from them",
    ],
    txns: [
      { id: "DEP-441", date: "This week", detail: "Deposit — third this week", amount: "$1,400,000", channel: "Wire ← offshore entity", tm: "H-12: high-risk customer + negative media + velocity", screening: "PEP-adjacent match open", osint: "Named in fraud probe report (Oct 2026)" },
      { id: "DEP-442", date: "This week", detail: "Deposit — same offshore source", amount: "$1,600,000", channel: "Wire ← same entity", tm: "H-12: cumulative $3M this month", screening: "Unchanged — no re-screen on event", osint: "Counterparty linked to shell network" },
      { id: "WD-901", date: "Today", detail: "Withdrawal request #1 — new beneficiary", amount: "$240,000", channel: "Wire → new route", tm: "H-12: new payee + high-risk + negative news", screening: "New beneficiary not yet screened", osint: "Beneficiary incorporated 3 weeks ago" },
      { id: "WD-902", date: "Today", detail: "Withdrawal requests #2–3 pending", amount: "$370,000", channel: "Two additional routes", tm: "Aggregate $610k pending", screening: "Pending screening queue", osint: "—" },
    ],
    options: [
      {
        label: "Process the withdrawals — deposits already cleared KYC",
        feedback:
          "Onboarding KYC is stale by 14 months and the risk picture changed completely: negative media, new beneficiaries, withdrawal surge. 'Already cleared' is exactly the fallacy the Entain penalty punished — risk rating must drive controls continuously.",
      },
      {
        label: "Hold withdrawals, complete EDD: re-screen on the news event, verify source of funds, scrutinise new beneficiaries",
        correct: true,
        feedback:
          "Correct. The customer was rated high-risk at onboarding — the failure is that nothing happened since. Event-driven EDD now: adverse-media re-screen, SoF on the $4.2M, beneficiary verification, and senior sign-off before releasing $610k.",
      },
      {
        label: "Close the account immediately and confiscate funds",
        feedback:
          "Disproportionate and legally risky. You have suspicion signals, not proof — the correct move is hold + EDD + possible SAR. Confiscation without the legal process exposes the firm, and closure without investigation destroys evidence.",
      },
      {
        label: "Just monitor more closely and let it ride",
        feedback:
          "'Monitor' on a customer with active negative media and pending large withdrawals to fresh entities is monitoring as a substitute for action. The window to intervene is before settlement — that's what the hold is for.",
      },
    ],
    checks: [
      { area: "TM", q: "What makes H-12 different from a normal alert?", a: "It correlates customer master data (risk rating, PEP flag) with transaction behaviour (velocity, new payees) AND external events (negative media). Single-transaction rules can't see this — entity-level analytics can." },
      { area: "Screening", q: "Why does 'PEP-adjacent match open' matter for a withdrawal?", a: "PEP status doesn't prohibit the customer — it mandates EDD on source of wealth and ongoing monitoring. A PEP-linked customer moving $610k to new routes after negative press is precisely the profile EDD exists for." },
      { area: "OSINT", q: "What did the news check change?", a: "Everything. 'Named in a fraud investigation' is an event trigger — it should have fired a rescreen and EDD review automatically. Waiting for the customer to trip another rule wastes the warning." },
      { area: "EDD", q: "What must be verified before any release?", a: "Source of the $4.2M deposits, legitimacy of the new beneficiaries, and consistency with the customer's profile. Until then the withdrawals stay held and the file documents every step." },
    ],
  },
  {
    id: "news-03",
    title: "The invoice that didn't match the goods",
    alert:
      "Rule TB-09 fired: corporate client 'TransGlobal Merchants' — $12M annual trade flows — paid $890k against invoice INV-2291 for 'industrial equipment', but the bill of lading shows a different commodity, quantity and consignee than declared.",
    facts: [
      "Customer: 'TransGlobal Merchants Ltd', 5-year relationship, trade finance customer",
      "Invoice: $890k for 'industrial equipment' from 'Nordic Parts AB' (Sweden)",
      "Bill of lading: actually shows 40 tonnes of copper cathode, different consignee entity",
      "Market check: copper cathode trades ~$9,500/tonne — invoice value implies $22,250/tonne",
      "Second discrepancy: remittance advice names a different beneficiary than the invoice",
      "Customer response: 'our freight forwarder must have mixed up the documents'",
    ],
    txns: [
      { id: "LC-778", date: "This week", detail: "Payment under LC — docs presented", amount: "$890,000", channel: "Trade finance settlement", tm: "TB-09: invoice↔BL commodity mismatch", screening: "Beneficiary clean lists", osint: "Nordic Parts AB — real company, no equipment trading history" },
      { id: "HIST-31", date: "Baseline", detail: "Prior-year trade — same corridors", amount: "~$1M/month", channel: "Various LCs", tm: "Baseline — clean", screening: "Clean", osint: "Historical flows matched declared goods" },
      { id: "DOC-12", date: "Review", detail: "Market benchmark — copper cathode", amount: "$9,500/t", channel: "Pricing check", tm: "N/A — documentary control", screening: "N/A", osint: "Invoice implies 2.3× market value = over-invoicing signature" },
      { id: "DOC-13", date: "Review", detail: "Remittance advice vs invoice beneficiary", amount: "Mismatch", channel: "Payment instruction", tm: "TB-09: payee divergence", screening: "New beneficiary unscreened until now", osint: "New payee = shell in secrecy jurisdiction" },
    ],
    options: [
      {
        label: "Pay under the LC — documents were presented, LC terms are met",
        feedback:
          "An LC pays against documents — but when the documents themselves contradict each other (invoice says equipment, BL says copper, values don't match market), paying is paying for fiction. Documentary compliance isn't economic reality; TBML lives exactly in that gap.",
      },
      {
        label: "Escalate: freeze settlement, verify the actual goods, reconcile the beneficiary mismatch, evaluate SAR",
        correct: true,
        feedback:
          "Correct — this is TBML textbook: commodity substitution + over-invoicing (2.3× market) + beneficiary divergence + a convenience explanation. The $890k isn't paying for equipment; it's moving value. Hold the payment and investigate before release.",
      },
      {
        label: "Ask the customer to fix the paperwork and resubmit",
        feedback:
          "'Freight forwarder mixed up documents' doesn't explain a commodity change, a 2.3× price discrepancy AND a different beneficiary — three independent mismatches. Corrected paperwork after the fact is how TBML schemes launder the trail; treat the explanation as a red flag, not a fix.",
      },
      {
        label: "File SAR immediately without investigating",
        feedback:
          "The suspicion is strong but the file isn't complete — you haven't verified what was actually shipped or who the real beneficiary is. SAR quality depends on documented facts; a half-investigated narrative wastes the filing. Investigate first, then file with the full picture.",
      },
    ],
    checks: [
      { area: "TM", q: "Why did TB-09 catch what payment screening missed?", a: "Sanctions screening cleared everyone — the risk wasn't WHO, it was WHAT and HOW MUCH. TBML detection needs document-level analytics: invoice vs BL vs market price vs payment route. Payment rails alone can't see it." },
      { area: "Screening", q: "The beneficiary screened clean — why escalate?", a: "Clean lists don't verify trade reality. The new remittance beneficiary — a shell in a secrecy jurisdiction — was only caught by checking the payment instruction against the invoice. Counterparty verification must cover every payment route, not just the contracted one." },
      { area: "OSINT", q: "What did market data reveal?", a: "Copper cathode at ~$9,500/tonne vs the invoice's implied $22,250/tonne — a 2.3× over-invoicing signature. Benchmark pricing is the single most effective TBML check; this is exactly what AmEx's $13B miss lacked." },
      { area: "EDD", q: "What evidence resolves this case?", a: "Independent verification of the shipment (real copper? real weight?), the true beneficiary's identity and role, and the customer's explanation for three simultaneous mismatches. Until then: hold, document, and prepare the SAR draft." },
    ],
  },
];

export default async function SandboxPage() {
  const user = await getSessionUser();
  const pro = isProPlan(user?.plan);
  const progress = user ? await getProgress(user.id) : {};
  const passedModuleCheck = Object.keys(progress).some((k) =>
    k.startsWith("mquizpass:")
  );
  // Free users get the first scenario as a taste; Pro unlocks the full set.
  const scenarios = pro ? SCENARIOS : SCENARIOS.slice(0, 1);
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Alert Sandbox</h1>
      <p className="mt-3 text-muted">
        {pro
          ? `${SCENARIOS.length} mock scenarios`
          : `First scenario free — ${SCENARIOS.length} mock scenarios`}{" "}
        across the KYC analyst lifecycle — onboarding, UBO unwrapping, alert
        triage and SAR writing. Each scenario shows the transaction feed —
        what TM rules, screening and OSINT actually saw — then asks for your
        disposition, followed by a desk review of what a good analyst
        verifies. Read the facts, choose your action, and see why.{" "}
        <Link href="/resources" className="text-emerald-400 hover:text-emerald-300">
          Need the disposition framework? →
        </Link>
      </p>
      <div className="mt-8">
        <SandboxExperience
          scenarios={scenarios}
          pro={pro}
          showWall={passedModuleCheck}
          wallTool={`All ${SCENARIOS.length} sandbox scenarios`}
          wallBlurb="Onboarding refreshes, UBO unwrapping, alert triage and SAR writing — every disposition scored with the reasoning a senior analyst would give."
        />
      </div>
      <p className="mt-8 text-sm text-faint">
        Simulated scenarios for training only — no real customer data.
      </p>
    </div>
  );
}
