"use client";

import { useEffect, useMemo, useState } from "react";
import { CRYPTO_RISK_CATEGORIES } from "@/lib/crypto-risk";

const LS_KEY = "spotter:v1";

/* ------------------------------------------------------------------ */
/* Crypto Risk Spotter — tag-the-typology drill built on the           */
/* /crypto-risk taxonomy. Each dossier describes real on-chain         */
/* behaviour; the analyst selects every applicable risk category,      */
/* then answers whether Travel Rule obligations attach. Scored on      */
/* precision/recall — over-flagging is penalised as much as missing.   */
/* ------------------------------------------------------------------ */

interface TravelQ {
  question: string;
  answer: boolean;
  why: string;
}

interface SpotCase {
  id: string;
  title: string;
  dossier: string[];
  /** correct category slugs — empty means "no typology applies" */
  categories: string[];
  travel?: TravelQ;
  debrief: string[];
}

const CASES: SpotCase[] = [
  {
    id: "sp-01",
    title: "Retail wallet — mixer peel",
    dossier: [
      "Customer wallet 0x7f2a…91bc received 38.2 ETH from a Binance hot wallet, then sent 40.0 ETH to a contract later attributed to a sanctioned mixing service.",
      "Ninety minutes later, a fresh address 0x31fd…c208 received 38.5 ETH — same customer, new keys, no further history.",
      "The customer is a retail user with a declared income of $60k and no crypto trading history before this week.",
    ],
    categories: ["mixers-tumblers"],
    travel: {
      question:
        "Does a Travel Rule counterparty-VASP exchange apply to the mixer deposit and withdrawal?",
      answer: false,
      why: "The mixer is not a compliant VASP counterparty and the withdrawal lands on an unhosted wallet — there is no counterparty VASP to exchange originator/beneficiary data with. The VASP-side obligation is enhanced due diligence on the unhosted destination, not a Travel Rule data exchange.",
    },
    debrief: [
      "Deposit → mixer → fresh address in 90 minutes is the canonical peel-through-mixing pattern. Equal-value in/out with a service whose only function is breaking the audit trail.",
      "One category only: mixer exposure. The Binance inflow is normal exchange usage — do not over-flag exchange counterparties as typologies.",
    ],
  },
  {
    id: "sp-02",
    title: "Corporate account — sanctioned-cluster exposure",
    dossier: [
      "A UK-registered logistics firm receives a VASP-to-VASP transfer of 120 ETH (~$310k) from a counterparty exchange wallet.",
      "Chain analytics shows that counterparty cluster received funds two hops earlier from infrastructure associated with Garantex — the exchange OFAC designated in April 2022.",
      "The firm's stated business is freight forwarding; it has no prior crypto activity and cannot name the counterparty's beneficial owner.",
    ],
    categories: ["sanctions-exposure"],
    travel: {
      question:
        "For this VASP-to-VASP transfer above the USD 1,000 threshold, what must accompany the transaction?",
      answer: true,
      why: "Transfers above the FATF USD/EUR 1,000 threshold between VASPs must carry originator and beneficiary information. Receiving a transfer without it — or from a counterparty in a non-compliant jurisdiction — is itself a red flag requiring enhanced due diligence.",
    },
    debrief: [
      "Indirect exposure is the point: the immediate counterparty is a licensed exchange, but two hops back sits sanctioned infrastructure. Exposure scoring, not binary list-matching, is what catches this.",
      "Garantex was sanctioned as a service — every downstream touch of its clusters is presumptively problematic for US persons. Escalate before processing, not after.",
    ],
  },
  {
    id: "sp-03",
    title: "Treasury desk — ransomware demand",
    dossier: [
      "A mid-size manufacturer receives a ransom note demanding 55 BTC within 72 hours, with a 'staggered and regular' payment schedule described in the note.",
      "The CFO instructs the bank to wire $2.1M to a crypto on-ramp, which converts to BTC sent to a wallet whose cluster attribution matches LockBit infrastructure — an OFAC-listed ransomware actor.",
      "The company carries cyber insurance that would reimburse the payment.",
    ],
    categories: ["ransomware", "sanctions-exposure"],
    travel: {
      question:
        "Does Travel Rule information exchange apply to the VASP-to-unhosted-wallet leg of this payment?",
      answer: true,
      why: "For transfers to unhosted wallets, the originating VASP must still collect and hold beneficiary information even though there is no counterparty VASP to send it to. The obligation attaches to the VASP side.",
    },
    debrief: [
      "The customer is the victim — but the destination wallet carries OFAC attribution, which makes processing a strict-liability problem regardless of victim status.",
      "Correct path: do not process, report to FBI/CISA and OFAC, document the attempt in a SAR. Insurance reimbursement does not cure the sanctions exposure.",
      "Both categories apply: ransomware is the typology; sanctions exposure is the legal consequence that controls the disposition.",
    ],
  },
  {
    id: "sp-04",
    title: "New crypto customer — pig-butchering pattern",
    dossier: [
      "A 58-year-old customer opens a crypto account, wires in $180k from a home-equity line, and buys USDT.",
      "Within 48 hours the USDT moves to a platform wallet. Asked about the platform, the customer says a 'trader' on a messaging app manages it and shows daily profit screenshots.",
      "The customer cannot explain what a private key is, has never heard of a blockchain explorer, and was walked through the exchange purchase by the 'trader' on a video call.",
    ],
    categories: ["scam-fraud"],
    travel: {
      question:
        "Is a Travel Rule exchange required for the USDT transfer to the platform wallet?",
      answer: false,
      why: "If the platform wallet is unhosted/self-custody, there is no counterparty VASP — the originating VASP's obligation is beneficiary-information collection and EDD, not a bilateral data exchange. If the platform is a VASP, the exchange applies.",
    },
    debrief: [
      "Remote 'trader' + manufactured profit screenshots + coached purchase + zero technical literacy = textbook pig-butchering. The customer is the victim; the platform operators are the perpetrators.",
      "Do not treat 'customer can't explain crypto' as suspicious-activity-by-customer — it is evidence of victimisation. SAR predicate is fraud; disposition may include victim-protection referral.",
    ],
  },
  {
    id: "sp-05",
    title: "Deposit address — exploit proceeds fan-out",
    dossier: [
      "An exchange deposit address receives 85 ETH in a single transaction, followed within six hours by outbound transfers to deposit addresses at four different exchanges in three jurisdictions.",
      "Chain analytics attributes the inbound cluster to a DeFi protocol exploit drained 36 hours earlier.",
      "The address had no prior history; the outbound legs are near-equal values with fresh change addresses.",
    ],
    categories: ["theft-hacks"],
    travel: {
      question:
        "Do the cash-out deposits into the four exchanges trigger Travel Rule obligations?",
      answer: true,
      why: "Each deposit into a VASP above USD/EUR 1,000 is a VA transfer requiring originator/beneficiary information exchange between VASPs — assuming the sending side is a compliant VASP. Unhosted senders trigger EDD instead.",
    },
    debrief: [
      "Speed is the signature of stolen funds: exploit → fan-out → multi-venue cash-out inside 48 hours, because every hour of delay risks a freeze.",
      "Four exchanges in three jurisdictions is deliberate fragmentation — each venue sees one small deposit, none sees the exploit provenance unless attribution data is shared.",
    ],
  },
  {
    id: "sp-06",
    title: "Active trader — privacy-coin round trip",
    dossier: [
      "A customer deposits 50 ETH to a licensed exchange, swaps it to Monero within the same session, and withdraws the XMR to a self-custody wallet.",
      "Fourteen days later the pattern repeats in reverse: XMR returns to the exchange, converts back to ETH, and is withdrawn to a different self-custody wallet — then sold for fiat.",
      "The customer declares no business purpose for privacy coins and is a retail user with no technical background.",
    ],
    categories: ["privacy-coins"],
    debrief: [
      "The direction matters: public→private swaps are the layering leg; private→public exits are the integration leg. Round-tripping through a privacy coin with no business purpose is the red flag — not ownership of XMR itself.",
      "Privacy coins break chain-analytics visibility entirely, which is why FATF treats the swap pattern as a risk amplifier even where not prohibited.",
    ],
  },
  {
    id: "sp-07",
    title: "Dormant account — mule funnel",
    dossier: [
      "A personal current account receives 25–40 small transfers daily from unrelated individuals — payers the customer cannot name.",
      "Each evening the account forwards the day's aggregated total to a crypto exchange account held in the customer's name.",
      "The customer is 24, opened the account three months ago, lists 'delivery driver' as occupation, and told the branch the transfers are 'reimbursements from friends'.",
    ],
    categories: ["mule-networks"],
    travel: {
      question:
        "Does the final hop — aggregated fiat converted to crypto at an exchange — trigger Travel Rule data exchange?",
      answer: true,
      why: "The exchange purchase/withdrawal is a VA transfer. If crypto leaves to another VASP above USD/EUR 1,000, originator/beneficiary information must travel with it. The mule's fiat-side receipts are a separate SAR predicate — mule activity.",
    },
    debrief: [
      "Fan-in from unrelated individuals + daily aggregation + single crypto off-ramp = classic money-mule funnel. The 'reimbursements from friends' explanation fails at 30 unrelated payers daily.",
      "The mule may be deceived (recruitment scam) or complicit — the SAR documents the scheme; victim-protection referral is the humane disposition if recruitment is evident.",
    ],
  },
  {
    id: "sp-08",
    title: "Merchant account — nested-service shape",
    dossier: [
      "A merchant account at a licensed exchange shows retail-pattern activity: hundreds of small deposits from unrelated wallets, immediate conversion to USDC, and daily consolidated withdrawals.",
      "The declared business is 'online retail', but the account's user-facing brand and customer support channels point to a different front-end platform.",
      "The master account's beneficial owner cannot be identified; the front-end claims to be a 'technology provider' with no VASP licence.",
    ],
    categories: ["nested-services"],
    debrief: [
      "Nested services pool end-user funds into a single master account at a licensed VASP — the licence covers the host, but the nested operator's users get no CDD. That is the regulatory arbitrage FATF flags.",
      "The alert is about the structure, not any single transaction: one 'merchant' showing hundreds of unrelated retail users is the tell. Escalate to the exchange's compliance team and, if unlicensed activity is confirmed, the regulator.",
    ],
  },
  {
    id: "sp-09",
    title: "Import/export firm — geographic corridor",
    dossier: [
      "A trading company receives fiat from a customer, buys crypto on a local exchange, and within hours the equivalent value appears at an exchange licensed in a FATF grey-list jurisdiction.",
      "This corridor pattern repeats 14 times in a month, always sized just below internal review thresholds.",
      "The firm's invoices reference generic 'consulting services' with no supporting contracts, and the grey-list exchange is not on the firm's approved counterparty list.",
    ],
    categories: ["geographic-risk"],
    travel: {
      question:
        "Does the cross-border VA transfer require Travel Rule information exchange?",
      answer: true,
      why: "VASP-to-VASP transfers above USD/EUR 1,000 require originator and beneficiary information regardless of jurisdiction — but a counterparty VASP in a non-compliant jurisdiction may fail to send or receive it, which FATF treats as a red flag requiring EDD or refusal.",
    },
    debrief: [
      "Geography is a multiplier: grey-list corridor + sub-threshold sizing + documentation-free invoices + repeat velocity = a structuring-and-corridor composite. The single category tag is geographic-risk, but the SAR narrative should name all four elements.",
      "'Just below review thresholds' recurring monthly is deliberate threshold management — the pattern matters more than any one transfer.",
    ],
  },
  {
    id: "sp-10",
    title: "Routine transfers — is anything wrong here?",
    dossier: [
      "A salaried professional makes two VASP-to-VASP transfers in one week: $950 and $1,050 in USDC, to the same counterparty exchange, for documented tuition payments.",
      "Both transfers carry complete Travel Rule data; the counterparty VASP is in a compliant jurisdiction.",
      "No mixer, darknet, sanctioned or privacy-coin exposure appears anywhere in the transaction graph.",
    ],
    categories: [],
    travel: {
      question:
        "Do these transfers trigger Travel Rule obligations?",
      answer: true,
      why: "The $1,050 transfer exceeds the USD/EUR 1,000 threshold and requires originator/beneficiary information — which is present and compliant. The $950 transfer falls below the threshold; simplified CDD may apply but is never acceptable if ML/TF is suspected.",
    },
    debrief: [
      "The correct answer is none of the above. Documented purpose, compliant counterparties, complete Travel Rule data — this is what clean looks like.",
      "The $950/$1,050 pair is worth noting but not suspicious: the amounts straddle the Travel Rule threshold coincidentally, and there is no evasion pattern. Analysts who over-flag clean activity drown the queue — precision matters as much as recall.",
    ],
  },
];

const SEV_STYLE: Record<string, string> = {
  Critical: "border-rose-400/40 bg-rose-400/10 text-rose-300",
  High: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  Elevated: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  Informational: "border-zinc-500/40 bg-zinc-500/10 text-zinc-400",
};

export default function CryptoRiskSpotter() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [trAnswer, setTrAnswer] = useState<boolean | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<
    { tp: number; fp: number; fn: number; trOk: boolean | null }[]
  >([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        const r = Array.isArray(s.results) ? s.results : null;
        const i = typeof s.idx === "number" ? Math.min(s.idx, CASES.length) : null;
        queueMicrotask(() => {
          if (r) setResults(r);
          if (i !== null) setIdx(i);
        });
      }
    } catch {}
    queueMicrotask(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ idx, results }));
    } catch {}
  }, [idx, results, hydrated]);

  const c = CASES[idx];
  const done = idx >= CASES.length;
  const last = results[results.length - 1];

  const score = useMemo(() => {
    const tp = results.reduce((s, r) => s + r.tp, 0);
    const fp = results.reduce((s, r) => s + r.fp, 0);
    const fn = results.reduce((s, r) => s + r.fn, 0);
    const trTotal = results.filter((r) => r.trOk !== null).length;
    const trCorrect = results.filter((r) => r.trOk === true).length;
    const precision = tp + fp ? tp / (tp + fp) : 1;
    const recall = tp + fn ? tp / (tp + fn) : 1;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    return { tp, fp, fn, precision, recall, f1, trTotal, trCorrect };
  }, [results]);

  const toggle = (slug: string) => {
    if (submitted) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const submit = () => {
    if (!c || submitted) return;
    const correct = new Set(c.categories);
    const tp = [...selected].filter((s) => correct.has(s)).length;
    const fp = [...selected].filter((s) => !correct.has(s)).length;
    const fn = c.categories.filter((s) => !selected.has(s)).length;
    const trOk = c.travel ? trAnswer === c.travel.answer : null;
    setResults((r) => [...r, { tp, fp, fn, trOk }]);
    setSubmitted(true);
  };

  const next = () => {
    setIdx((i) => i + 1);
    setSelected(new Set());
    setTrAnswer(null);
    setSubmitted(false);
  };

  const reset = () => {
    setIdx(0);
    setSelected(new Set());
    setTrAnswer(null);
    setSubmitted(false);
    setResults([]);
  };

  if (done) {
    const pct = Math.round(score.f1 * 100);
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Shift complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct >= 80 ? "Senior-analyst grade" : pct >= 55 ? "Solid investigation" : "Keep drilling"}
        </h3>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-center">
            <p className="text-lg font-bold text-ink">{pct}%</p>
            <p className="text-[10px] uppercase tracking-wider text-faint">F1 score</p>
          </div>
          <div className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-center">
            <p className="text-lg font-bold text-ink">{score.precision.toFixed(2)}</p>
            <p className="text-[10px] uppercase tracking-wider text-faint">Precision</p>
          </div>
          <div className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-center">
            <p className="text-lg font-bold text-ink">{score.recall.toFixed(2)}</p>
            <p className="text-[10px] uppercase tracking-wider text-faint">Recall</p>
          </div>
          <div className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-center">
            <p className="text-lg font-bold text-ink">
              {score.trCorrect}/{score.trTotal}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-faint">Travel Rule</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted">
          {score.fp > 0 &&
            `${score.fp} false-positive tag${score.fp === 1 ? "" : "s"} — over-flagging clean activity is how alert queues drown. `}
          {score.fn > 0 &&
            `${score.fn} missed categor${score.fn === 1 ? "y" : "ies"} — review the debriefs on the cases you under-called. `}
          {score.trCorrect < score.trTotal &&
            "Re-read the Travel Rule explainer — the $1,000 threshold and unhosted-wallet rules trip most analysts."}
        </p>
        <button
          onClick={reset}
          className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          Run the shift again
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface/60">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Crypto Risk Spotter · case {idx + 1}/{CASES.length}
        </p>
        <div className="flex gap-1">
          {CASES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-4 rounded-full ${
                i < idx
                  ? "bg-emerald-400"
                  : i === idx
                    ? "bg-emerald-400/60"
                    : "bg-zinc-700"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold text-ink">{c.title}</h3>
        <div className="mt-3 space-y-2">
          {c.dossier.map((p, i) => (
            <p key={i} className="text-sm leading-6 text-body">
              {p}
            </p>
          ))}
        </div>

        <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Tag every applicable risk category
        </p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {CRYPTO_RISK_CATEGORIES.map((cat) => {
            const isSel = selected.has(cat.slug);
            const isCorrect = c.categories.includes(cat.slug);
            let cls = "border-line bg-surface/40 text-muted hover:border-emerald-400/40";
            if (submitted) {
              if (isSel && isCorrect) cls = "border-emerald-400/50 bg-emerald-400/10 text-emerald-200";
              else if (isSel && !isCorrect) cls = "border-rose-400/50 bg-rose-400/10 text-rose-200";
              else if (!isSel && isCorrect) cls = "border-amber-400/50 bg-amber-400/10 text-amber-200";
            } else if (isSel) {
              cls = "border-emerald-400/50 bg-emerald-400/10 text-emerald-200";
            }
            return (
              <button
                key={cat.slug}
                onClick={() => toggle(cat.slug)}
                disabled={submitted}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[13px] font-medium transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
              >
                {cat.name}
                <span
                  className={`rounded-full border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${SEV_STYLE[cat.severity]}`}
                >
                  {cat.severity}
                </span>
              </button>
            );
          })}
        </div>
        {c.categories.length === 0 && submitted && (
          <p className="mt-2 text-xs text-emerald-300">
            Correct — no typology applies to this dossier.
          </p>
        )}

        {c.travel && (
          <div className="mt-5 rounded-xl border border-sky-400/25 bg-sky-400/5 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-300">
              Travel Rule check
            </p>
            <p className="mt-1.5 text-sm leading-6 text-body">{c.travel.question}</p>
            <div className="mt-3 flex gap-2">
              {[true, false].map((v) => {
                const chosen = trAnswer === v;
                let cls = "border-line text-muted hover:border-sky-400/40";
                if (submitted) {
                  if (v === c.travel!.answer) cls = "border-emerald-400/50 bg-emerald-400/10 text-emerald-200";
                  else if (chosen) cls = "border-rose-400/50 bg-rose-400/10 text-rose-200";
                } else if (chosen) {
                  cls = "border-sky-400/50 bg-sky-400/10 text-sky-200";
                }
                return (
                  <button
                    key={String(v)}
                    onClick={() => !submitted && setTrAnswer(v)}
                    disabled={submitted}
                    className={`rounded-lg border px-4 py-1.5 text-sm font-medium transition-colors ${cls}`}
                  >
                    {v ? "Yes — TR applies" : "No"}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-2 text-xs leading-5 text-sky-200/80">{c.travel.why}</p>
            )}
          </div>
        )}

        {!submitted ? (
          <button
            onClick={submit}
            className="mt-5 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
          >
            File assessment
          </button>
        ) : (
          <div className="mt-5 rounded-xl border border-line bg-surface/40 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
              Debrief
            </p>
            <ul className="mt-2 space-y-1.5">
              {c.debrief.map((d, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-5 text-muted">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                  {d}
                </li>
              ))}
            </ul>
            {last && (last.fp > 0 || last.fn > 0) && (
              <p className="mt-2 text-xs text-amber-300">
                This case: {last.tp} correct · {last.fp} false positive
                {last.fp === 1 ? "" : "s"} · {last.fn} missed
                {last.fn === 1 ? "" : "s"}.
              </p>
            )}
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx + 1 === CASES.length ? "See shift score" : "Next dossier"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
