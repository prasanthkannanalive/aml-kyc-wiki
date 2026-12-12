// Chargeback & Disputes Lab — the disputes desk: card-scheme chargebacks
// (Visa/Mastercard reason codes), representment decisions and deadlines.
// The skill isn't fraud detection — it's evidence judgment under scheme
// rules: when to fight, when to concede, when evidence is too thin.

export type DisputeVerdict = "represent" | "accept" | "evidence";

export interface DisputeCase {
  id: string;
  ref: string;
  merchant: string;
  scheme: string;
  dispute: {
    reasonCode: string;
    reason: string;
    amount: string;
    filedDaysAgo: number;
    deadlineDaysLeft: number;
  };
  evidence: string[];
  context: string[];
  answer: DisputeVerdict;
  explanation: string;
}

export const DISPUTE_OPTIONS: { id: DisputeVerdict; label: string; desc: string }[] = [
  {
    id: "represent",
    label: "Represent — fight it",
    desc: "Evidence beats the reason code — file representment before the deadline",
  },
  {
    id: "accept",
    label: "Accept — concede",
    desc: "Evidence is thin or the rule is against you — take the loss, protect the ratio",
  },
  {
    id: "evidence",
    label: "Gather evidence first",
    desc: "Plausible win but the file is incomplete — pull records before the deadline",
  },
];

export const DISPUTE_CASES: DisputeCase[] = [
  {
    id: "dp-01",
    ref: "DSP-1042",
    merchant: "Northwind Electronics",
    scheme: "Visa · Reason 13.1 — Merchandise/Services Not Received",
    dispute: {
      reasonCode: "13.1",
      reason: "Cardholder claims laptop never arrived",
      amount: "$1,899.00",
      filedDaysAgo: 12,
      deadlineDaysLeft: 8,
    },
    evidence: [
      "Carrier tracking: delivered to cardholder's billing address, signed 'J. Alvarez'",
      "Delivery photo on file showing package at the residence",
      "Cardholder's name matches the signature",
      "Purchase IP and billing address match 2-year account history",
    ],
    context: [
      "Merchant ships electronics — 'not received' claims are common in this category",
      "This cardholder has filed 1 prior chargeback (different merchant, 14 months ago)",
      "Representment cost is a flat fee — win rate on delivered+signed cases runs ~80%",
    ],
    answer: "represent",
    explanation:
      "Signed delivery to the billing address is the strongest evidence card networks accept for 'not received' claims. The signature matching the cardholder's name removes ambiguity. File representment — this is close to a guaranteed win, and accepting would train the cardholder that chargebacks work.",
  },
  {
    id: "dp-02",
    ref: "DSP-1057",
    merchant: "StreamFlix Subscriptions",
    scheme: "Mastercard · Reason 4853 — Cardholder Dispute",
    dispute: {
      reasonCode: "4853",
      reason: "Cardholder claims they never authorised the $14.99 subscription",
      amount: "$14.99",
      filedDaysAgo: 20,
      deadlineDaysLeft: 10,
    },
    evidence: [
      "Transaction was 3-D Secure authenticated — liability shifted to issuer",
      "Account email matches cardholder's registered email",
      "Streaming usage logs show 31 hours of viewing this billing period",
      "Cardholder upgraded the plan voluntarily 3 months ago — same card",
    ],
    context: [
      "Small amount — representment fee may exceed recovery value",
      "But the pattern matters: serial small-dispute filers get flagged",
      "3DS authentication means the issuer carries the liability, not you",
    ],
    answer: "represent",
    explanation:
      "3-D Secure authentication shifts fraud liability to the issuer — you literally cannot lose this dispute on the fraud claim. Add the usage logs (31 hours of viewing) and it's conclusive. The amount is small, but the fee-vs-recovery math isn't the point: contesting protects your dispute ratio, which schemes monitor. Always represent 3DS-authenticated fraud claims.",
  },
  {
    id: "dp-03",
    ref: "DSP-1063",
    merchant: "Urban Threads Apparel",
    scheme: "Visa · Reason 13.3 — Not as Described or Defective",
    dispute: {
      reasonCode: "13.3",
      reason: "Cardholder says jacket arrived damaged — wants refund",
      amount: "$240.00",
      filedDaysAgo: 15,
      deadlineDaysLeft: 13,
    },
    evidence: [
      "Return tracking shows the jacket was shipped back to merchant 9 days ago",
      "Return package received and inspected — damage confirmed in photos",
      "Cardholder's return reason: 'stitching came undone' — matches inspection",
      "Merchant already issued a refund to the original card 5 days ago",
    ],
    context: [
      "Merchant's return policy allows refunds on damaged goods",
      "The refund was processed but cardholder says they 'never got it'",
      "Bank statement shows the refund credit pending — timing issue",
    ],
    answer: "accept",
    explanation:
      "The merchant did everything right — the item was genuinely damaged, returned, inspected, and refunded. The cardholder's 'never got it' claim is contradicted by the pending credit on their own statement. But scheme rules on 13.3 give the cardholder the benefit of the doubt on defect claims, and fighting a documented legitimate return burns goodwill for a $240 loss. Accept, then let customer service resolve the refund-timing confusion directly.",
  },
  {
    id: "dp-04",
    ref: "DSP-1071",
    merchant: "PixelForge Games",
    scheme: "Mastercard · Reason 4853 — Cardholder Dispute",
    dispute: {
      reasonCode: "4853",
      reason: "Cardholder claims game purchase was unauthorised",
      amount: "$59.99",
      filedDaysAgo: 31,
      deadlineDaysLeft: 0,
    },
    evidence: [
      "Game downloaded and played 22 hours across 4 sessions",
      "In-game purchases made after the initial buy — requires account login",
      "Card security code verified at purchase",
      "IP address matches cardholder's home ISP",
    ],
    context: [
      "Evidence is strong — but the representment deadline passed 3 days ago",
      "Merchant's dispute team was on holiday leave; no auto-escalation was set",
      "Card scheme rules are absolute on deadlines — no exceptions for staffing",
    ],
    answer: "accept",
    explanation:
      "The evidence is a slam dunk — 22 hours of gameplay, in-game purchases, matching IP. But chargeback deadlines are hard scheme rules with zero discretion. This dispute is already lost procedurally regardless of merit. Accept the write-off and fix the process: calendar alerts at 50% and 80% of every deadline, backup coverage on leave. The lesson isn't the $60 — it's that deadline management is a control, not an admin task.",
  },
  {
    id: "dp-05",
    ref: "DSP-1089",
    merchant: "CloudDesk SaaS",
    scheme: "Visa · Reason 13.2 — Cancelled Recurring Transaction",
    dispute: {
      reasonCode: "13.2",
      reason: "Cardholder says they cancelled the subscription 3 months ago",
      amount: "$29.99",
      filedDaysAgo: 9,
      deadlineDaysLeft: 21,
    },
    evidence: [
      "No cancellation request in the system — cardholder's account shows active subscription",
      "Login logs show cardholder accessed the service weekly until last week",
      "Terms of service accepted at signup include auto-renewal clause",
      "Cardholder upgraded plan 2 months ago — requires active account access",
    ],
    context: [
      "SaaS chargebacks on 'cancelled recurring' are the most winnable category",
      "The cardholder may have confused this with a different subscription they did cancel",
      "Three identical monthly charges appear on the statement — only one disputed",
    ],
    answer: "represent",
    explanation:
      "Recurring-transaction disputes are highly winnable when you can prove continued use: weekly logins, an upgrade 2 months ago, and no cancellation request anywhere. The 'I thought I cancelled' defence fails when the service logs show active usage. Represent with the login timestamps — this is close to automatic.",
  },
  {
    id: "dp-06",
    ref: "DSP-1094",
    merchant: "FitFuel Nutrition",
    scheme: "Visa · Reason 13.1 — Merchandise/Services Not Received",
    dispute: {
      reasonCode: "13.1",
      reason: "Cardholder claims protein powder order never arrived",
      amount: "$89.00",
      filedDaysAgo: 18,
      deadlineDaysLeft: 12,
    },
    evidence: [
      "Tracking shows 'out for delivery' for 6 days — never marked delivered",
      "Shipping address is an apartment building with known delivery-access issues",
      "Cardholder's building has a doorman who signs for packages — signature field blank",
      "Merchant's carrier contract requires signature on orders over $75 — not obtained",
    ],
    context: [
      "Carrier's delivery photo shows package at building entrance, not in unit",
      "Cardholder's neighbour confirms seeing the package but not receiving it",
      "Merchant could not obtain proof of delivery per their own shipping standard",
    ],
    answer: "accept",
    explanation:
      "The tracking never shows delivery — it shows 'out for delivery' indefinitely. The package is likely sitting in a mailroom or was stolen from the lobby. Without proof of delivery, representment fails: card networks require evidence the goods reached the cardholder, not just that they left your warehouse. Accept the loss, then fix the shipping standard — require signature confirmation on orders over $75 as your own contract already states.",
  },
  {
    id: "dp-07",
    ref: "DSP-1108",
    merchant: "QuickTap POS Systems",
    scheme: "Mastercard · Reason 4837 — No Cardholder Authorisation",
    dispute: {
      reasonCode: "4837",
      reason: "Cardholder claims the $3,200 POS terminal purchase was fraud",
      amount: "$3,200.00",
      filedDaysAgo: 22,
      deadlineDaysLeft: 9,
    },
    evidence: [
      "Transaction was chip-read + PIN verified — card-present, not CNP",
      "Terminal location matches merchant's registered business address",
      "Purchase occurred during business hours; staff witnessed the transaction",
      "Cardholder's card was reported lost 2 days AFTER this transaction",
    ],
    context: [
      "Chip+PIN transactions carry the strongest fraud protection — liability sits with cardholder",
      "Cardholder reported the card lost AFTER buying the terminal — timeline suggests buyer's remorse",
      "Merchant has 3 years of clean chargeback history with this card scheme",
    ],
    answer: "represent",
    explanation:
      "Chip+PIN verification is the gold standard of card security — if the PIN was entered correctly, the cardholder (or someone they gave the PIN to) authorised the transaction. Fraud claims on chip+PIN transactions almost never succeed. The timeline — card reported lost two days after a $3,200 purchase — supports the 'buyer's remorse dressed as fraud' theory. Represent with the terminal receipt and PIN-verified transaction record.",
  },
  {
    id: "dp-08",
    ref: "DSP-1115",
    merchant: "LearnHub Academy",
    scheme: "Visa · Reason 13.5 — Misrepresentation",
    dispute: {
      reasonCode: "13.5",
      reason: "Cardholder claims course was 'not as described' — wants refund",
      amount: "$450.00",
      filedDaysAgo: 14,
      deadlineDaysLeft: 16,
    },
    evidence: [
      "Course description on website at time of purchase matches what was delivered",
      "Cardholder completed 8 of 12 modules — engagement contradicts 'not as described'",
      "Course reviews at time of purchase averaged 4.6/5 from 200+ students",
      "Refund policy clearly states 'digital courses are non-refundable after 20% consumption'",
    ],
    context: [
      "Cardholder consumed 67% of the course before disputing — past the refund threshold",
      "'Misrepresentation' claims require proof the product differed from description",
      "Merchant has screenshots of the sales page as it appeared on purchase date",
    ],
    answer: "evidence",
    explanation:
      "The case is winnable — usage logs (8 of 12 modules) directly contradict 'not as described' — but the file needs strengthening before representment. Gather: timestamped screenshots of the sales page on the purchase date (proving description accuracy), the course completion log, and the refund-policy acceptance record. With those three added, represent. Without them, a 13.5 claim is subjective and card networks often side with the cardholder.",
  },
  {
    id: "dp-09",
    ref: "DSP-1129",
    merchant: "MetroMart Groceries",
    scheme: "Visa · Reason 12.6 — Duplicate Processing",
    dispute: {
      reasonCode: "12.6",
      reason: "Cardholder claims they were charged twice for one grocery order",
      amount: "$156.40",
      filedDaysAgo: 7,
      deadlineDaysLeft: 25,
    },
    evidence: [
      "Two charges appear on statement — but they are for two separate orders",
      "Order #4471: groceries, $89.20, delivered Monday",
      "Order #4489: household items, $67.20, delivered Wednesday",
      "Both orders have distinct order confirmations sent to cardholder's email",
    ],
    context: [
      "Cardholder shops weekly at this store — likely confused two receipts",
      "Duplicate-processing claims are winnable when you can prove two distinct orders",
      "The amounts differ by $22 — cardholder may have only noticed one charge",
    ],
    answer: "represent",
    explanation:
      "Two distinct orders with separate confirmations, different amounts, different delivery dates — this isn't duplicate processing, it's two legitimate transactions the cardholder forgot. Represent with both order records and delivery confirmations. Duplicate claims are among the easiest to win when the orders are genuinely separate — the evidence is unambiguous.",
  },
  {
    id: "dp-10",
    ref: "DSP-1136",
    merchant: "Apex Legal Services",
    scheme: "Mastercard · Reason 4853 — Cardholder Dispute",
    dispute: {
      reasonCode: "4853",
      reason: "Cardholder claims legal consultation 'never happened'",
      amount: "$350.00",
      filedDaysAgo: 25,
      deadlineDaysLeft: 5,
    },
    evidence: [
      "Consultation was in-person at the firm's office — appointment confirmed by email",
      "Client signed an engagement letter before the consultation",
      "Consultation notes exist in the firm's case management system",
      "Follow-up email sent to client summarising the consultation — no bounce",
    ],
    context: [
      "Services-not-received claims on professional services are hard to prove",
      "Card networks require 'proof of service delivery' — harder for intangibles",
      "The engagement letter + signed notes + follow-up email form a reasonable evidence chain",
      "Deadline is tight — 5 days left",
    ],
    answer: "evidence",
    explanation:
      "Professional-services disputes are the hardest category — there's no tracking number or delivery photo. Your evidence chain (engagement letter + case notes + follow-up email) is decent but needs one more piece: the signed consultation summary or a client-acknowledgement email reply. With 5 days left, pull the file today. If the client never replied to the summary, strengthen with the firm's appointment calendar export. Represent only if you can document service delivery beyond the engagement letter.",
  },
];
