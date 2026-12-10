// RFI / Production-Order Lab — the investigation-writing skill: draft
// information requests and law-enforcement responses that actually get
// answered. Scored on coverage of the elements that make a request
// legally sufficient and operationally answerable.

export interface RfiElement {
  id: string;
  label: string;
  /** regex alternatives — at least one must appear in the draft */
  patterns: string[];
}

export interface RfiExercise {
  id: string;
  title: string;
  channel: "Outbound RFI" | "LE response" | "EDD request" | "FIU/MLAT";
  scenario: string;
  recipient: string;
  deadlineNote: string;
  elements: RfiElement[];
  modelPoints: string[];
}

export const RFI_EXERCISES: RfiExercise[] = [
  {
    id: "rfi-01",
    title: "Correspondent-bank RFI on a suspicious wire",
    channel: "Outbound RFI",
    scenario:
      "Your bank received a $480k wire from a correspondent in a high-risk jurisdiction. The originator is a shell company; the beneficiary is your customer 'NovaTextiles Ltd'. Compliance wants an RFI to the correspondent before releasing future payments.",
    recipient: "Correspondent bank's financial-crime compliance team",
    deadlineNote: "Respond-by date: 14 days (contractual RFI window)",
    elements: [
      { id: "ids", label: "Unique transaction identifiers (UETR / IMAD / reference)", patterns: ["uetr", "imad", "omad", "reference", "transaction id", "payment id"] },
      { id: "originator", label: "Full originator details (name, address, registration)", patterns: ["originator", "sender", "ordering customer", "registered", "address"] },
      { id: "purpose", label: "Stated purpose / invoice reference", patterns: ["purpose", "invoice", "contract", "payment for", "goods", "services"] },
      { id: "funds", label: "Source of funds / funding account", patterns: ["source of funds", "funding account", "originating account", "debited", "funds originated"] },
      { id: "chain", label: "Intermediary banks in the payment chain", patterns: ["intermediary", "correspondent", "chain", "via", "routing"] },
      { id: "kYC", label: "Your KYC/EDD status on the originator", patterns: ["kyc", "edd", "customer due diligence", "onboarded", "verified", "screened"] },
      { id: "deadline", label: "Response deadline", patterns: ["14 days", "deadline", "respond by", "by \\d", "days"] },
    ],
    modelPoints: [
      "Good RFIs are numbered — each request gets an ID the correspondent can cite.",
      "Ask for documents, not conclusions — 'provide the invoice and contract' beats 'is this legitimate?'.",
      "State your suspicion level precisely — 'potential sanctions nexus' not 'this looks bad'.",
      "Reference the specific payment, not 'recent transactions' — ambiguity gets 'unable to locate' replies.",
    ],
  },
  {
    id: "rfi-02",
    title: "Response to a grand-jury production order",
    channel: "LE response",
    scenario:
      "A federal grand jury subpoenas records on customer 'Halcyon Trading LLC': all accounts, transaction records for 2022-2024, KYC file, SARs filed (if any), and 'all communications regarding suspicious activity'. Return date: 30 days.",
    recipient: "Assistant U.S. Attorney / case agent",
    deadlineNote: "Court-ordered return: 30 days — no extension without motion",
    elements: [
      { id: "scope", label: "Confirm scope — what you will and won't produce", patterns: ["scope", "will produce", "unable to produce", "not in our possession", "retention"] },
      { id: "sar", label: "SAR confidentiality handling (5 U.S.C. § 3213(e))", patterns: ["sar", "confidential", "cannot disclose", "3213", "prohibited from disclosing", "neither confirm nor deny"] },
      { id: "preserve", label: "Litigation hold / preservation notice issued", patterns: ["preservation", "litigation hold", "retain", "preserve", "hold"] },
      { id: "format", label: "Production format agreement (native files, load files)", patterns: ["native", "load file", "format", "csv", "excel", "metadata", "production set"] },
      { id: "contact", label: "Designated contact for questions", patterns: ["contact", "reach", "questions", "point of contact", "email", "phone"] },
      { id: "deadline", label: "Acknowledged return date", patterns: ["30 days", "return", "by \\d", "deadline", "produce"] },
    ],
    modelPoints: [
      "You cannot produce SARs — they're statutorily confidential; say so explicitly and offer the investigation file instead.",
      "Confirm receipt and scope in writing within 48 hours — silence reads as non-compliance.",
      "Load files with metadata are standard for transaction productions — negotiate format early.",
      "The litigation hold must go out the day the subpoena lands — emails are evidence too.",
    ],
  },
  {
    id: "rfi-03",
    title: "EDD source-of-funds request to a customer",
    channel: "EDD request",
    scenario:
      "KYC refresh flags 'Vertex Capital Partners' — a PE fund whose stated strategy doesn't match its transaction flow. You need source-of-wealth documentation before the next capital call.",
    recipient: "Fund's compliance officer / CFO",
    deadlineNote: "Internal SLA: 30 days, then escalate to exit review",
    elements: [
      { id: "why", label: "Reason for the request (regulatory basis)", patterns: ["kyc", "refresh", "review", "risk", "edd", "due diligence", "regulatory", "bsa", "aml"] },
      { id: "sow", label: "Specific SOW/SOF documents requested", patterns: ["source of wealth", "source of funds", "sow", "sof", "audited", "financial statements", "tax return", "bank statement", "capital call", "subscription"] },
      { id: "ubo", label: "Beneficial-ownership confirmation", patterns: ["ubo", "beneficial owner", "ownership", "control person", "signatory authority"] },
      { id: "activity", label: "Explanation of the activity mismatch", patterns: ["explain", "mismatch", "activity", "transaction", "purpose", "nature"] },
      { id: "deadline", label: "Response deadline + consequence", patterns: ["30 days", "deadline", "restrict", "suspend", "exit", "decline", "days", "by \\d"] },
      { id: "conf", label: "Confidentiality/no-tipping-off language", patterns: ["confidential", "do not disclose", "tipping", "regulatory requirement"] },
    ],
    modelPoints: [
      "Customers respond better when they understand it's a regulatory refresh, not an accusation — but never reveal the specific alert.",
      "Ask for specific documents, not 'information about your wealth' — vague requests get vague answers.",
      "State the consequence: 'failure to respond may result in account restrictions' is standard and effective.",
      "The activity-mismatch question must be specific — 'please explain the $2.4M wire to Cyprus Ltd on 14 March'.",
    ],
  },
  {
    id: "rfi-04",
    title: "Reply to a foreign FIU request (goAML)",
    channel: "FIU/MLAT",
    scenario:
      "Your national FIU forwards a request from a foreign FIU: customer 'Cascade Trading BV' received €2.1M from an entity under investigation abroad. They ask for: account opening docs, transaction history 24 months, source-of-funds info, and 'any suspicious activity reports filed'.",
    recipient: "National FIU (via goAML / secure channel)",
    deadlineNote: "FIU-to-FIU SLA: 30 days; complex requests can extend to 90",
    elements: [
      { id: "sar", label: "SAR confidentiality — cannot disclose whether SARs exist", patterns: ["sar", "cannot confirm", "confidential", "3213", "unable to disclose", "prohibited"] },
      { id: "scope", label: "What you can provide vs. what requires MLAT", patterns: ["provide", "cannot provide", "mlat", "mutual legal assistance", "prosecutor", "court order", "consent"] },
      { id: "docs", label: "Commitment to provide the non-SAR records", patterns: ["account opening", "kyc", "transaction history", "records", "will provide", "enclosed"] },
      { id: "preserve", label: "Records preservation confirmation", patterns: ["preserve", "retention", "hold", "litigation hold"] },
      { id: "deadline", label: "Acknowledged timeline", patterns: ["30 days", "90 days", "by \\d", "within", "timeline"] },
      { id: "classification", label: "Request classification (FIU-to-FIU vs MLAT-needed)", patterns: ["fiu", "information request", "mlat", "legal assistance", "domestic law"] },
    ],
    modelPoints: [
      "FIU-to-FIU requests can share non-SAR records freely — but SAR existence is absolutely protected.",
      "If the foreign authority needs SARs or wiretap-level data, that's an MLAT — tell them early so they start the treaty clock.",
      "goAML responses have structured fields — map your answer to their request numbers.",
      "Always preserve records first — a preservation letter protects you if litigation follows.",
    ],
  },
];
