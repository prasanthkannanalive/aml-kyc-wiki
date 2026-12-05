"use client";

import { useMemo, useState } from "react";

/* FIU-IND Suspicious Transaction Report (STR) — form SBA01–SBA04.
   Interactive field map + "which part?" drill built from the official form. */

interface SbaPart {
  part: string;
  name: string;
  fields: string[];
  note?: string;
}

const SBA_PARTS: SbaPart[] = [
  {
    part: "Part 1",
    name: "Details of report",
    fields: [
      "1.1 Date of sending report",
      "1.2 Is this a replacement to an earlier report? (YES/NO tick)",
      "1.3 Date of sending original report (if replacement)",
    ],
    note: "Date of sending = the date the principal officer sends the report to the Director, FIU-IND.",
  },
  {
    part: "Part 2",
    name: "Details of principal officer",
    fields: [
      "2.1 Name of bank",
      "2.2 BSR code",
      "2.3 ID allotted by FIU-IND",
      "2.4 Category of bank — A Public Sector · B Private Sector · C Foreign · D Co-operative · E Regional Rural · F Local Area · Z Other",
      "2.5 Name of principal officer — the officer designated under PMLA, 2002",
      "2.6 Designation",
      "2.7–2.12 Address block — building, street/road, locality, city/district, state/country, PIN",
      "2.13 Tel (with STD) · 2.14 Fax · 2.15 E-mail",
    ],
    note: "The principal officer is the PMLA-designated officer — every branch submits only through them.",
  },
  {
    part: "Part 3",
    name: "Details of reporting branch / location",
    fields: [
      "3.1 Name of branch/location",
      "3.2 BSR code · 3.3 ID allotted by FIU-IND",
      "3.4–3.9 Address block — same layout as Part 2",
      "3.10 Tel (with STD) · 3.11 Fax · 3.12 E-mail",
    ],
    note: "Particulars of the branch/location where the reported accounts are maintained.",
  },
  {
    part: "Part 4",
    name: "Individuals linked to transactions",
    fields: [
      "4.1 Name of individual",
      "4.2 Customer ID/number (if allotted)",
    ],
    note: "Annexure A — one separate annexure per individual, up to 15 per sheet. Tick to confirm each.",
  },
  {
    part: "Part 5",
    name: "Legal persons / entities linked",
    fields: [
      "5.1 Name of legal person/entity",
      "5.2 Customer ID/number (if allotted)",
    ],
    note: "Annexure B — one separate annexure per entity, up to 10 per sheet. Include details of directors/partners/members.",
  },
  {
    part: "Part 6",
    name: "Accounts linked to transactions",
    fields: [
      "6.1 Account number",
      "6.2 Name of first account holder",
    ],
    note: "Annexure C — one separate annexure per account, up to 10 per sheet.",
  },
  {
    part: "Part 7",
    name: "Details of suspicious transaction",
    fields: [
      "7.1 Reasons for suspicion — tick applicable (multiple allowed)",
      "7.2 Grounds of suspicion — summary + sequence of events",
    ],
    note: "The narrative heart of the STR. 30 numbered lines per sheet; attach extra sheets if needed.",
  },
  {
    part: "Part 8",
    name: "Details of action taken",
    fields: [
      "8.1 Whether the matter is/was under any investigation — name agency, person, contact details",
    ],
    note: "Should be the same person mentioned in Part 2 (the principal officer).",
  },
];

const REASON_CODES = [
  { code: "A", label: "Identity of client", examples: "False ID documents · ID that couldn't be verified in reasonable time · multiple accounts · accounts with names very close to established businesses · large number of accounts sharing a common holder/introducer/signatory with no rationale" },
  { code: "B", label: "Background of client", examples: "Suspicious background or links with known criminals" },
  { code: "C", label: "Multiple accounts", examples: "Unexplained transfers between multiple accounts with no rationale" },
  { code: "D", label: "Activity in account", examples: "Sudden activity in dormant accounts · unusual activity vs past transactions" },
  { code: "E", label: "Nature of transaction", examples: "No economic rationale or bonafide purpose · inconsistent with declared business · unusual or unjustified complexity" },
  { code: "F", label: "Value of transaction", examples: "Value inconsistent with client's apparent financial standing · value just under the reporting threshold (structuring)" },
  { code: "Z", label: "Other", examples: "Specify in free text" },
];

const QUIZ: { q: string; answer: string; options: string[] }[] = [
  { q: "Where do you record the name and designation of the PMLA-designated officer who signs the STR?", answer: "Part 2", options: ["Part 1", "Part 2", "Part 3", "Part 8"] },
  { q: "A corporate customer — which annexure and part lists the legal entity?", answer: "Part 5 · Annexure B", options: ["Part 4 · Annexure A", "Part 5 · Annexure B", "Part 6 · Annexure C", "Part 7"] },
  { q: "Where do you tick 'identity of client' as a reason for suspicion?", answer: "Part 7.1 — code A", options: ["Part 7.1 — code B", "Part 7.1 — code D", "Part 7.1 — code F", "Part 7.2"] },
  { q: "'Value just under the reporting threshold' maps to which reason code?", answer: "F — Value of transaction", options: ["A — Identity of client", "D — Activity in account", "E — Nature of transaction", "F — Value of transaction"] },
  { q: "Where does the narrative summary of suspicion and sequence of events go?", answer: "Part 7.2 — Grounds of suspicion", options: ["Part 7.1", "Part 8.1", "Part 1.2", "Part 3.1"] },
  { q: "The branch where the reported accounts are maintained is captured in…", answer: "Part 3 — reporting branch/location", options: ["Part 2", "Part 3", "Part 6", "Part 8"] },
  { q: "Is this STR a replacement of an earlier report? That flag lives in…", answer: "Part 1.2", options: ["Part 1.1", "Part 1.2", "Part 8.1", "Part 7.1"] },
  { q: "Each account linked to the suspicious transactions gets its own…", answer: "Annexure C under Part 6", options: ["Annexure A under Part 4", "Annexure B under Part 5", "Annexure C under Part 6", "Part 7 sheet"] },
  { q: "'Dormant account suddenly active' is an example under which reason code?", answer: "D — Activity in account", options: ["A — Identity of client", "C — Multiple accounts", "D — Activity in account", "E — Nature of transaction"] },
  { q: "Where do you state whether the matter is under investigation, and by whom?", answer: "Part 8.1 — Details of action taken", options: ["Part 2.5", "Part 7.2", "Part 8.1", "Part 1.3"] },
];

export default function SbaFormGuide() {
  const [open, setOpen] = useState<string | null>("Part 7");
  const [mode, setMode] = useState<"map" | "quiz">("map");
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  const quiz = useMemo(() => QUIZ, []);
  const current = quiz[qi % quiz.length];

  const answer = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    setAnswered((n) => n + 1);
    if (opt === current.answer) setScore((s) => s + 1);
  };

  const next = () => {
    setPicked(null);
    setQi((i) => (i + 1) % quiz.length);
  };

  const reset = () => {
    setQi(0);
    setPicked(null);
    setScore(0);
    setAnswered(0);
  };

  return (
    <section className="mt-10 rounded-2xl border border-line bg-surface/40">
      <div className="border-b border-line/70 px-6 py-5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
          FIU-IND · form SBA01–SBA04
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-ink">
          STR form field map — interactive
        </h2>
        <p className="mt-1 max-w-2xl text-xs leading-5 text-muted">
          The Suspicious Transaction Report for a Banking Company, field by
          field. Flip to quiz mode to drill which part holds what.
        </p>
        <div className="mt-3 flex gap-2">
          {(["map", "quiz"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === m
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/40"
                  : "border border-line text-muted hover:text-ink"
              }`}
            >
              {m === "map" ? "Form map" : "Which-part quiz"}
            </button>
          ))}
        </div>
      </div>

      {mode === "map" ? (
        <div className="divide-y divide-line/50">
          {SBA_PARTS.map((p) => (
            <div key={p.part}>
              <button
                onClick={() => setOpen(open === p.part ? null : p.part)}
                className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left"
              >
                <span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    {p.part}
                  </span>
                  <span className="ml-2 text-sm font-semibold text-ink">
                    {p.name}
                  </span>
                </span>
                <span className="text-muted">{open === p.part ? "−" : "+"}</span>
              </button>
              {open === p.part && (
                <div className="px-6 pb-5">
                  <ul className="space-y-1.5">
                    {p.fields.map((f) => (
                      <li key={f} className="flex gap-2.5 text-[13px] leading-5 text-body">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-300/70" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {p.note && (
                    <p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs leading-5 text-amber-100/80">
                      {p.note}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* reason codes */}
          <div className="px-6 py-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
              Part 7.1 · reason-for-suspicion codes
            </p>
            <p className="mt-1 text-xs text-muted">
              Tick all that apply — multiple selection allowed.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {REASON_CODES.map((r) => (
                <div
                  key={r.code}
                  className="rounded-xl border border-line bg-surface/60 p-3.5"
                >
                  <p className="font-mono text-xs font-bold text-ink">
                    {r.code} — {r.label}
                  </p>
                  <p className="mt-1 text-[11px] leading-4.5 text-muted">
                    {r.examples}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 py-5 text-xs leading-5 text-muted">
            <p className="font-semibold text-ink">Filing mechanics</p>
            <p className="mt-1">
              Every branch submits the STR to the Director, FIU-IND{" "}
              <strong className="text-body">only through the principal
              officer</strong> designated under PMLA, 2002 — in urgent cases also
              by fax. All annexures must be enclosed. Replacement reports
              resubmit the complete STR with the original date in 1.3. PMLA
              defines a suspicious transaction as one that gives reasonable
              grounds of suspicion of proceeds of crime, appears of unusual or
              unjustified complexity, or has no economic rationale —{" "}
              <strong className="text-body">whether or not made in cash</strong>.
            </p>
          </div>
        </div>
      ) : (
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-faint">
              Question {qi % quiz.length + 1} / {quiz.length} · score {score}/
              {answered}
            </p>
            <button
              onClick={reset}
              className="text-[11px] font-medium text-muted hover:text-ink"
            >
              Reset
            </button>
          </div>
          <p className="mt-3 text-base font-semibold leading-6 text-ink">
            {current.q}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {current.options.map((opt) => {
              const isAnswer = opt === current.answer;
              const isPicked = picked === opt;
              return (
                <button
                  key={opt}
                  onClick={() => answer(opt)}
                  disabled={!!picked}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                    picked
                      ? isAnswer
                        ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300"
                        : isPicked
                          ? "border-red-400/50 bg-red-400/10 text-red-300"
                          : "border-line text-muted"
                      : "border-line bg-surface/60 text-body hover:border-emerald-400/40 hover:text-ink"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {picked && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-surface/60 px-4 py-3">
              <p className="text-xs text-muted">
                {picked === current.answer
                  ? "Correct — that's where it goes on the form."
                  : `Not quite — the answer is ${current.answer}.`}
              </p>
              <button
                onClick={next}
                className="rounded-lg bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/40 hover:bg-emerald-500/25"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
