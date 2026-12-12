// Fraud Alert Disposition Lab — the fraud-ops queue: card fraud, account
// takeover, APP scams and money mules. Distinct from AML transaction
// monitoring — here the question isn't "is this money dirty" but "is this
// customer being defrauded right now, or is this customer the fraud."

export type FraudVerdict = "block" | "allow" | "verify";

export interface FraudCase {
  id: string;
  ref: string;
  customer: string;
  channel: string;
  alert: { type: string; detail: string };
  signals: string[];
  context: string[];
  answer: FraudVerdict;
  explanation: string;
}

export const FRAUD_OPTIONS: { id: FraudVerdict; label: string; desc: string }[] = [
  {
    id: "block",
    label: "Block — freeze & escalate",
    desc: "Stop the transaction or account, preserve evidence, SAR/investigate if needed",
  },
  {
    id: "allow",
    label: "Allow — legitimate",
    desc: "Activity matches the customer's profile — release the hold, document why",
  },
  {
    id: "verify",
    label: "Step-up verify & monitor",
    desc: "Ambiguous — trigger strong authentication, watch the account, revisit in 24–48h",
  },
];

export const FRAUD_CASES: FraudCase[] = [
  {
    id: "fr-01",
    ref: "FRD-2210",
    customer: "Priya Sharma",
    channel: "UPI / mobile banking",
    alert: {
      type: "APP scam pattern — authorised push payment",
      detail: "₹4,80,000 transferred to a new payee 'Ramesh Kumar' 6 minutes after a 22-minute customer service call",
    },
    signals: [
      "Payee account created 11 days ago, first transaction",
      "Customer called the 'bank helpline' — number was a scam clone",
      "Payment initiated from a device that passed device-binding checks",
      "Similar complaints filed by 3 other customers to the same payee this week",
    ],
    context: [
      "Customer insists she authorised the payment for 'KYC update charges'",
      "Call recording shows a scripted social-engineering script",
      "Bank's APP-scam liability rules apply if not flagged in time",
    ],
    answer: "block",
    explanation:
      "Classic authorised-push-payment scam: the customer genuinely authorised it, which is exactly why fraud controls exist — the mule payee, the timing after the scam call, and the cluster of identical complaints are conclusive. Block the payee, freeze outgoing transfers, recall if rails allow, file SAR. Telling the customer 'you authorised it' is how banks lose both the money and the customer.",
  },
  {
    id: "fr-02",
    ref: "FRD-2233",
    customer: "Daniel Okafor",
    channel: "Card-not-present / e-commerce",
    alert: {
      type: "ATO — account takeover attempt",
      detail: "Card added to a food-delivery app in a new country; shipping address changed 2 hours before a $2,400 electronics order",
    },
    signals: [
      "Login from a device never seen on the account",
      "Password reset 40 minutes before the order",
      "Delivery address changed to a freight-forwarding warehouse",
      "Customer's last 12 months: grocery and transit only, max transaction $90",
    ],
    context: [
      "Customer is on a 14-hour flight — phone unreachable",
      "The merchant is a known carding target category (high-value electronics)",
      "Chargeback window is closing — decision needed within the hour",
    ],
    answer: "block",
    explanation:
      "Textbook account takeover: new device + password reset + address change to a reship point + order-of-magnitude profile break, all inside an hour. Every signal independently would be odd; together they're conclusive. Block the transaction, freeze the card, flag the account for takeover review. A false block here costs a delayed delivery; a false allow costs $2,400 plus chargeback fees.",
  },
  {
    id: "fr-03",
    ref: "FRD-2241",
    customer: "Mei Lin",
    channel: "Wire transfer",
    alert: {
      type: "Unusual high-value outgoing wire",
      detail: "$18,000 wire to a first-time beneficiary in Singapore",
    },
    signals: [
      "Customer is a freight-forwarding business owner — wires to Asia are routine",
      "Same beneficiary used twice before, both completed cleanly",
      "Amount is 2.1× her largest prior wire but within seasonal pattern (Q4 inventory)",
      "Wire reference matches her supplier's invoice number",
    ],
    context: [
      "Customer has been with the bank 6 years, 340 transactions",
      "Beneficiary verified via callback 3 months ago",
      "No adverse media, no PEP, clean KYC",
    ],
    answer: "allow",
    explanation:
      "The alert fired on amount alone, but the context resolves it: repeat beneficiary, invoice-matched reference, seasonal business pattern, verified payee. Blocking legitimate business wires destroys customer trust and, in trade finance, can breach contracts. Document the commercial rationale and release — this is what 'alert disposition' actually means.",
  },
  {
    id: "fr-04",
    ref: "FRD-2258",
    customer: "Rajesh Kumar",
    channel: "P2P / wallet top-up",
    alert: {
      type: "Money mule — incoming pattern",
      detail: "Account received 14 transfers totalling ₹3.2L in 48 hours, then forwarded 91% onward within hours",
    },
    signals: [
      "All incoming transfers from 9 different accounts, none known to customer",
      "Outgoing transfers go to a single aggregator account",
      "Customer's stated occupation: unemployed student",
      "Account opened 3 weeks ago with minimal KYC documentation",
    ],
    context: [
      "Customer claims the transfers are 'gifts from relatives'",
      "Relatives cannot be identified — no names match his family declaration",
      "The aggregator account appears in 4 other flagged mule cases",
    ],
    answer: "block",
    explanation:
      "Classic mule profile: fresh account, many-to-one-in, rapid pass-through, no plausible source of funds. The 'family gifts' explanation fails because mule accounts exist precisely to launder — the money isn't his to gift. Freeze, preserve transaction records, SAR to FIU-IND. Closing the account without a SAR is the failure mode examiners cite.",
  },
  {
    id: "fr-05",
    ref: "FRD-2270",
    customer: "Sarah Chen",
    channel: "Online banking",
    alert: {
      type: "Impossible-travel login",
      detail: "Login from Mumbai at 09:14 IST, then London at 09:52 GMT — 52 minutes apart",
    },
    signals: [
      "Customer is a consultant who flies Mumbai–London monthly",
      "Both logins passed MFA via her authenticator app",
      "Session activity is read-only — no changes, no transactions",
      "Flight time Mumbai→London is ~9 hours; same-day round trip impossible",
    ],
    context: [
      "Customer's calendar shows a London client meeting this week",
      "IP geolocation for 'London' login resolves to a known VPN exit node",
      "No credential-change or device-enrollment events",
    ],
    answer: "verify",
    explanation:
      "Impossible travel is a strong signal but not proof — the VPN exit node explains the London 'location' while her real session stayed in Mumbai, and MFA held throughout. Blocking would lock out a legitimate customer mid-trip. Step-up verify (push to her registered device), monitor for 48h, and check whether the VPN usage matches her known privacy-tool habits. If she confirms VPN use, clear with documentation.",
  },
  {
    id: "fr-06",
    ref: "FRD-2288",
    customer: "Viktor Petrov",
    channel: "Card / ATM",
    alert: {
      type: "Card-not-present fraud — carding burst",
      detail: "12 declined attempts across 5 merchants in 40 minutes on a card last used 3 months ago",
    },
    signals: [
      "Card data matches a dump found on a carding forum (dark-web hit)",
      "All attempts are small amounts ($1–$5 authorisation probes)",
      "Card's CVV was correct on attempts — suggests physical card clone or full dump",
      "No matching customer travel or shopping pattern",
    ],
    context: [
      "Customer is travelling — card legitimately used in another country yesterday",
      "Probe transactions are the standard carding validation pattern",
      "Reissue takes 5–7 days; customer has a backup card on file",
    ],
    answer: "block",
    explanation:
      "The dark-web hit is the decisive signal — the card data is already compromised regardless of whether today's attempts succeed. Probe transactions mean the fraudster is testing validity before a big purchase. Kill the card now, reissue, set up account monitoring for the next 30 days. The customer gets a new card; the fraudster gets nothing.",
  },
  {
    id: "fr-07",
    ref: "FRD-2304",
    customer: "Aisha Bello",
    channel: "Remittance / cross-border",
    alert: {
      type: "Structuring across remittance accounts",
      detail: "9 senders each transferred just under the reporting threshold to one receiver over 10 days",
    },
    signals: [
      "Receiver account belongs to 'Bello Trading' — declared business: fabric retail",
      "All senders are different individuals, none with prior relationship to receiver",
      "Each transfer is 4–7% below the CTR-equivalent threshold",
      "Receiver then converted receipts to crypto within 24 hours",
    ],
    context: [
      "Fabric-retail businesses do receive many small payments — but not from unrelated individuals",
      "Senders' accounts show matching inbound-fraud patterns (possible scam victims)",
      "Crypto off-ramp adds layering — classic TBML-adjacent pattern",
    ],
    answer: "block",
    explanation:
      "This is structuring plus layering: 9 unrelated people → one account → crypto off-ramp, all threshold-aware. The 'fabric retail' cover fails because real customers pay by invoice reference, not anonymous sub-threshold transfers. Freeze both ends, pull sender-side records (they may be scam victims needing reimbursement support), SAR. This is exactly the pattern national FIUs ask banks to catch.",
  },
  {
    id: "fr-08",
    ref: "FRD-2319",
    customer: "Tom Becker",
    channel: "Business banking",
    alert: {
      type: "Insider fraud indicator",
      detail: "Employee added as payee processed 3 payroll runs to personal account before detection",
    },
    signals: [
      "Payee is the employee's personal account — added without dual authorisation",
      "Amounts match real salary figures — the fraudster knew payroll amounts",
      "Detection came from the real employee complaining about missing pay",
      "Two prior payroll runs (~$9,400 total) already cleared",
    ],
    context: [
      "Small business — no segregation-of-duties controls in place",
      "Employee has worked there 3 years, clean record until now",
      "Business is a victim, not a suspect — recovery path exists",
    ],
    answer: "block",
    explanation:
      "Confirmed insider fraud: the mechanism (payee added without dual auth) and the discovery (real employee missing pay) are both documented. Freeze the payee account immediately to stop further runs, secure the payroll records for the police report, and help the business set up dual authorisation — the control failure, not the person, is what the bank can fix. SAR if thresholds met; the employer will press charges separately.",
  },
  {
    id: "fr-09",
    ref: "FRD-2337",
    customer: "Grace Mwangi",
    channel: "Digital wallet",
    alert: {
      type: "First-time high-value crypto purchase",
      detail: "$22,000 crypto purchase — customer's first, funded by a loan disbursement that arrived 2 days ago",
    },
    signals: [
      "Customer took a personal loan 2 days ago — funds untouched until now",
      "No prior crypto exposure; risk questionnaire shows 'conservative' profile",
      "Purchase is exactly 91% of the loan amount",
      "Customer's email shows recent 'crypto recovery service' spam engagement",
    ],
    context: [
      "Customer may be a scam victim — 'recovery agent' told her to 'verify' by buying crypto",
      "Or she may be a willing speculator ignoring her stated profile",
      "Either way the source-of-funds mismatch is real: borrowed money → crypto",
    ],
    answer: "verify",
    explanation:
      "The signals point two directions at once: possible scam victim (recovery-service spam) or profile-inconsistent speculation. Blocking a loan disbursement could hurt someone who's already been scammed; allowing it funds either a bad investment or an active fraud. Call the customer — ask directly whether anyone instructed her to make this purchase. If yes: freeze, warn her about recovery scams, SAR if funds move. If it's her own decision: document the conversation, apply enhanced monitoring.",
  },
  {
    id: "fr-10",
    ref: "FRD-2350",
    customer: "Harold Jensen",
    channel: "E-commerce / card",
    alert: {
      type: "Friendly fraud / first-party misuse",
      detail: "Chargeback filed claiming 'item never received' — tracking shows delivered and signed",
    },
    signals: [
      "Tracking shows delivery to customer's own address, signed by 'H. Jensen'",
      "Customer filed chargeback 28 days after delivery — inside scheme window",
      "Item was a $1,400 laptop — high-value, easily resold",
      "Customer has filed 2 similar chargebacks in the past year",
    ],
    context: [
      "Merchant is the bank's business customer — the bank represents the issuer side",
      "Scheme rules allow representment with delivery proof",
      "Customer is a long-standing account holder otherwise in good standing",
    ],
    answer: "block",
    explanation:
      "First-party fraud: the customer got the goods and is claiming non-receipt — 'friendly fraud' is still fraud. The evidence package (tracking, signature, address match, prior chargeback pattern) makes representment a strong win. Submit it, flag the customer's dispute history for future review, and if the pattern continues, restrict the account. Winning the chargeback is the immediate fix; the repeat pattern is the real risk.",
  },
];
