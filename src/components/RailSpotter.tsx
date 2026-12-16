"use client";

import { useEffect, useState } from "react";

const LS_KEY = "railspotter:v1";

/* ------------------------------------------------------------------ */
/* Payment Rail Spotter — disposition drill for US payment rails.      */
/* Each alert dossier is tagged with its rail (ACH / RTP / FedNow /    */
/* card push / wire); the analyst tags applicable typologies and       */
/* picks a disposition. Scored on flag precision/recall plus the       */
/* disposition call — closing a mule loop or filing on a payroll run   */
/* are both failures.                                                   */
/* ------------------------------------------------------------------ */

interface RailCase {
  id: string;
  title: string;
  rail: "ACH" | "RTP" | "FedNow" | "Card push" | "Wire";
  dossier: string[];
  /** correct typology slugs — empty means "no typology applies" */
  flags: string[];
  /** correct disposition */
  disposition: "close" | "escalate" | "sar";
  debrief: string[];
}

const FLAGS: { slug: string; name: string }[] = [
  { slug: "velocity-mule", name: "Velocity / mule pattern" },
  { slug: "structuring", name: "Structuring (sub-threshold clustering)" },
  { slug: "push-payment-fraud", name: "Push-payment fraud (APP)" },
  { slug: "return-abuse", name: "ACH return abuse" },
  { slug: "sanctions-exposure", name: "Sanctions exposure" },
  { slug: "layering", name: "Layering / multi-hop movement" },
  { slug: "new-account-large-first", name: "New account, large first activity" },
];

const DISPOSITIONS: { slug: RailCase["disposition"]; name: string; hint: string }[] = [
  { slug: "close", name: "Close — benign", hint: "Documented reason, no further action" },
  { slug: "escalate", name: "Escalate — gather more", hint: "Request info, EDD, watch-list" },
  { slug: "sar", name: "SAR referral", hint: "Suspicion documented, file within 30 days" },
];

const RAIL_STYLE: Record<RailCase["rail"], string> = {
  ACH: "bg-sky-400/15 text-sky-300",
  RTP: "bg-violet-400/15 text-violet-300",
  FedNow: "bg-emerald-400/15 text-emerald-300",
  "Card push": "bg-amber-400/15 text-amber-300",
  Wire: "bg-rose-400/15 text-rose-300",
};

const CASES: RailCase[] = [
  {
    id: "rc-01",
    title: "New fintech account — 94-second RTP loop",
    rail: "RTP",
    dossier: [
      "Account opened 6 weeks ago for a freelance design business. First RTP activity ever: inbound credit of $47,500 at 14:32:07 from a corporate account in a high-risk corridor.",
      "Outbound RTP of $47,200 at 14:33:41 — 94 seconds later — to a different bank, different counterparty, no remittance reference.",
      "No prior RTP history, no ACH activity, no card activity. The account's stated business is graphic design.",
    ],
    flags: ["velocity-mule", "new-account-large-first"],
    disposition: "sar",
    debrief: [
      "94 seconds in-and-out is the mule signature — legitimate businesses don't move $47k in and out in under two minutes. The speed exists to stay ahead of detection and freeze controls.",
      "New account + first transaction + large amount + instant rail + unexplained counterparty = convergent suspicion. The SAR narrative leads with the velocity data.",
      "Do NOT close this as 'first-time customer teething' — the pattern is engineered, not incidental.",
    ],
  },
  {
    id: "rc-02",
    title: "Payroll run — 214 same-day ACH credits",
    rail: "ACH",
    dossier: [
      "Employer account sends 214 ACH credits totalling $1.9M — payroll disbursement, effective today.",
      "Each credit is a distinct employee account; amounts cluster $1,200-$4,800 (salaries + bonuses).",
      "Same payroll pattern has run biweekly for 14 months. Amounts vary slightly with overtime.",
    ],
    flags: [],
    disposition: "close",
    debrief: [
      "This is exactly what legitimate high-volume ACH looks like — many credits, clustered amounts, recurring cadence, established history.",
      "The structuring question is whether the amounts dodge a threshold — they don't: payroll amounts are salary-driven, not threshold-driven. No sub-$10k clustering pattern.",
      "Correct disposition is close with documentation. Over-flagging payroll is how alert queues drown — this is the false-positive discipline test.",
    ],
  },
  {
    id: "rc-03",
    title: "Vendor payment — FedNow to new payee, odd hours",
    rail: "FedNow",
    dossier: [
      "AP clerk initiates a FedNow payment of $89,000 to 'Acme Industrial Supply' — first payment to this payee.",
      "Payment submitted at 11:47pm local time; payee bank is in a different state than the company's usual vendors.",
      "Remittance field reads 'INV-2026-4471 — Q4 components.' Vendor master file was updated 3 days ago with new bank details.",
    ],
    flags: ["push-payment-fraud", "new-account-large-first"],
    disposition: "escalate",
    debrief: [
      "This is the BEC/vendor-master-file-compromise pattern: new payee + large amount + odd hours + recently changed bank details + plausible remittance. The remittance makes it look legitimate — that's the point.",
      "Escalate, not SAR yet: verify the vendor independently (call the known contact number on file, not the number in the remittance), confirm the invoice with the real vendor, and check whether the bank-detail change request came through verified channels.",
      "If verification fails, this becomes a SAR. The 30-day clock runs from when suspicion arose — document the suspicion timestamp.",
    ],
  },
  {
    id: "rc-04",
    title: "ACH debit burst — subscription account, 9 returns",
    rail: "ACH",
    dossier: [
      "Streaming-service merchant account originates 9 ACH debits of $9,400-$9,800 in 6 hours — all WEB entries.",
      "Three debits have already been returned as R10 (unauthorized) by receiving banks.",
      "Account holder opened the account 3 weeks ago; no prior ACH origination history.",
    ],
    flags: ["structuring", "return-abuse"],
    disposition: "sar",
    debrief: [
      "Sub-$10k clustering across 9 debits in 6 hours is structuring — the amounts dodge the CTR threshold deliberately.",
      "R10 unauthorized returns are the fraud tell: real customers don't dispute debits they supposedly authorised. Rising unauthorized returns on a new merchant account = credential compromise or synthetic identities.",
      "WEB SEC code + new account + structuring amounts + unauthorized returns = convergent suspicion. File the SAR; the merchant is likely a laundering front or a compromised platform being abused.",
    ],
  },
  {
    id: "rc-05",
    title: "Wire transfer — $2.1M to correspondent bank",
    rail: "Wire",
    dossier: [
      "Corporate customer sends $2.1M wire to a correspondent bank in a FATF-grey-list jurisdiction.",
      "Customer is a commodity trader with 3 years of account history; prior wires averaged $200k-$400k to EU banks.",
      "Wire includes full originator/beneficiary details; no screening hits on either party.",
    ],
    flags: ["sanctions-exposure"],
    disposition: "escalate",
    debrief: [
      "The amount is 5-10x the customer's historical pattern and the corridor shifted from EU to a grey-list jurisdiction — that's a risk-rating change, not automatically a SAR.",
      "Escalate for EDD: source of funds documentation, purpose of the payment, beneficial owner of the beneficiary, and whether the corridor change reflects a real business need.",
      "If the customer can't produce a legitimate explanation, suspicion crystallises and the SAR clock starts. The wire itself isn't suspicious — the unexplained deviation from pattern is.",
    ],
  },
  {
    id: "rc-06",
    title: "Card push payments — gig platform payouts",
    rail: "Card push",
    dossier: [
      "Platform sends 340 Visa Direct push payments to gig-worker prepaid cards — weekly payroll cycle.",
      "Amounts range $80-$1,400 based on completed shifts; same cards receive payments every week.",
      "Two cards in the batch are first-time recipients — new workers onboarded this week.",
    ],
    flags: [],
    disposition: "close",
    debrief: [
      "Recurring push-payment payroll to consistent recipients is the designed use case for card push rails — Visa Direct exists precisely for this.",
      "The two first-time cards are normal onboarding churn, not a red flag — new workers joining a gig platform is expected.",
      "Correct disposition: close with documentation. The monitoring value is in the *deviations* — a card that suddenly receives 10x its usual amount, or a payout to a card with no work history, would be the alert worth escalating.",
    ],
  },
  {
    id: "rc-07",
    title: "ACH credit chain — three accounts, same-day cycling",
    rail: "ACH",
    dossier: [
      "Account A (retail) receives $12k ACH credit from Account B (business) at 9am.",
      "Account B receives $12k ACH credit from Account C (another business) at 2pm same day.",
      "Account C received $12k RTP from an unverified originator the previous evening.",
      "No invoices, contracts or business purpose documented for any of the three relationships.",
    ],
    flags: ["layering", "velocity-mule"],
    disposition: "sar",
    debrief: [
      "Three accounts cycling the same amount through different rails in 24 hours is layering — each hop obscures the origin while the amount stays constant enough to track but different enough to evade single-rail rules.",
      "The RTP origin is the suspicious end: instant, irrevocable, unverified originator. The ACH hops are the layering mechanism — batch settlement provides cover between movements.",
      "Cross-rail correlation is what catches this: no single rail's rules see the full chain. The SAR documents the sequence as deliberate structuring across rails.",
    ],
  },
  {
    id: "rc-08",
    title: "RTP request-for-payment — fake utility bill",
    rail: "RTP",
    dossier: [
      "Customer receives an RTP Request-for-Payment for $340 labelled 'City Utilities — March bill' from a payee never seen before.",
      "Customer approves via mobile banking app — the request displays the utility's name and a plausible account number.",
      "The payee's bank details were registered 2 days ago; the utility's real payments always come via ACH debit, never RTP RfP.",
    ],
    flags: ["push-payment-fraud"],
    disposition: "sar",
    debrief: [
      "This is RfP phishing: a fake payment request engineered to look like a legitimate bill. The customer authorised it — APP fraud is authorised fraud.",
      "The tells: first-time payee, wrong rail (utility never uses RTP RfP), recently registered payee bank details, plausible-but-fake remittance. The customer's approval was socially engineered, not negligent.",
      "File the SAR — the fraud is complete and irrevocable. The investigation should also trigger a customer notification and a review of whether the payee's RfP registration should be blocked for future requests.",
    ],
  },
];

interface Result {
  tp: number;
  fp: number;
  fn: number;
  dispCorrect: boolean;
}

export default function RailSpotter() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [disp, setDisp] = useState<RailCase["disposition"] | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [done, setDone] = useState(false);
  const [best, setBest] = useState<number | null>(null);

  const c = CASES[idx];
  const last = results[results.length - 1];

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const d = JSON.parse(raw) as { best?: number };
        if (typeof d.best === "number") {
          const b = d.best;
          queueMicrotask(() => setBest(b));
        }
      }
    } catch {}
  }, []);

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
    if (!disp) return;
    const correct = new Set(c.flags);
    let tp = 0,
      fp = 0,
      fn = 0;
    for (const f of correct) {
      if (selected.has(f)) tp++;
      else fn++;
    }
    for (const f of selected) {
      if (!correct.has(f)) fp++;
    }
    const res = { tp, fp, fn, dispCorrect: disp === c.disposition };
    setResults((r) => [...r, res]);
    setSubmitted(true);
  };

  const next = () => {
    if (idx + 1 >= CASES.length) {
      const all = [...results];
      const correctFlags = all.reduce((s, r) => s + r.tp, 0);
      const totalFlags = all.reduce((s, r) => s + r.tp + r.fn, 0);
      const dispScore = all.filter((r) => r.dispCorrect).length;
      const pct = Math.round(
        ((correctFlags / Math.max(totalFlags, 1)) * 0.6 +
          (dispScore / CASES.length) * 0.4) *
          100
      );
      setBest((b) => {
        const nb = b === null ? pct : Math.max(b, pct);
        try {
          localStorage.setItem(LS_KEY, JSON.stringify({ best: nb }));
        } catch {}
        return nb;
      });
      setDone(true);
    } else {
      setIdx(idx + 1);
      setSelected(new Set());
      setDisp(null);
      setSubmitted(false);
    }
  };

  const reset = () => {
    setIdx(0);
    setSelected(new Set());
    setDisp(null);
    setSubmitted(false);
    setResults([]);
    setDone(false);
  };

  if (done) {
    const correctFlags = results.reduce((s, r) => s + r.tp, 0);
    const totalFlags = results.reduce((s, r) => s + r.tp + r.fn, 0);
    const dispScore = results.filter((r) => r.dispCorrect).length;
    const pct = Math.round(
      ((correctFlags / Math.max(totalFlags, 1)) * 0.6 +
        (dispScore / CASES.length) * 0.4) *
        100
    );
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Shift complete
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          {pct >= 80 ? "Senior-analyst grade" : pct >= 55 ? "Solid shift" : "Keep drilling"}
        </h3>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-center">
            <p className="text-lg font-bold text-ink">{pct}%</p>
            <p className="text-[10px] uppercase tracking-wider text-faint">Score</p>
          </div>
          <div className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-center">
            <p className="text-lg font-bold text-ink">
              {correctFlags}/{totalFlags}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-faint">Typologies</p>
          </div>
          <div className="rounded-lg border border-line bg-surface/60 px-3 py-2 text-center">
            <p className="text-lg font-bold text-ink">
              {dispScore}/{CASES.length}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-faint">Dispositions</p>
          </div>
        </div>
        {best !== null && (
          <p className="mt-3 text-xs text-faint">
            Personal best: {best}%
          </p>
        )}
        <p className="mt-4 text-sm leading-6 text-muted">
          Dispositions are weighted 40% — a perfect typology read with a wrong
          close/escalate/SAR call is still a failed investigation. Re-read the
          debriefs on cases where the disposition diverged.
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
          Rail Spotter · case {idx + 1}/{CASES.length}
        </p>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${RAIL_STYLE[c.rail]}`}>
            {c.rail}
          </span>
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
          Tag every applicable typology
        </p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {FLAGS.map((f) => {
            const isSel = selected.has(f.slug);
            const isCorrect = c.flags.includes(f.slug);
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
                key={f.slug}
                onClick={() => toggle(f.slug)}
                disabled={submitted}
                className={`rounded-lg border px-3 py-2 text-left text-[13px] font-medium transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
              >
                {f.name}
              </button>
            );
          })}
        </div>
        {c.flags.length === 0 && submitted && (
          <p className="mt-2 text-xs text-emerald-300">
            Correct — no typology applies to this alert.
          </p>
        )}

        <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-widest text-faint">
          Disposition
        </p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {DISPOSITIONS.map((d) => {
            const chosen = disp === d.slug;
            let cls = "border-line bg-surface/40 text-muted hover:border-emerald-400/40";
            if (submitted) {
              if (d.slug === c.disposition) cls = "border-emerald-400/50 bg-emerald-400/10 text-emerald-200";
              else if (chosen) cls = "border-rose-400/50 bg-rose-400/10 text-rose-200";
            } else if (chosen) {
              cls = "border-emerald-400/50 bg-emerald-400/10 text-emerald-200";
            }
            return (
              <button
                key={d.slug}
                onClick={() => !submitted && setDisp(d.slug)}
                disabled={submitted}
                className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${cls} ${submitted ? "cursor-default" : "cursor-pointer"}`}
              >
                <p className="text-[13px] font-semibold">{d.name}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-faint">{d.hint}</p>
              </button>
            );
          })}
        </div>

        {!submitted ? (
          <button
            onClick={submit}
            disabled={!disp}
            className="mt-5 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
          >
            File disposition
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
            {last && (!last.dispCorrect || last.fp > 0 || last.fn > 0) && (
              <p className="mt-2 text-xs text-amber-300">
                {last.tp} correct · {last.fp} false positive
                {last.fp === 1 ? "" : "s"} · {last.fn} missed
                {last.fn === 1 ? "" : "s"}
                {!last.dispCorrect ? " · wrong disposition" : ""}.
              </p>
            )}
            <button
              onClick={next}
              className="mt-4 w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-400/20"
            >
              {idx + 1 === CASES.length ? "See shift score" : "Next alert"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
