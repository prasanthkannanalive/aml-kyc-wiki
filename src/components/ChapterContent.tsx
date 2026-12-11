import Link from "next/link";
import { glossary } from "@/lib/content";
import { EXTRA_TERMS, type ExtraTerm } from "@/lib/extra-terms";
import { termSlug } from "@/lib/glossary-terms";

// inline markdown: **bold**, `code`, *italic* + term popovers
// (glossary terms, acronyms and tough vocabulary — hover for explanation)

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type TermKind = "glossary" | "acronym" | "term";
type TermEntry = { term: string; def: string; kind: TermKind };

const ALL_TERMS: TermEntry[] = [
  ...glossary.map((g) => ({ term: g.term, def: g.definition, kind: "glossary" as const })),
  ...EXTRA_TERMS.map((t: ExtraTerm) => ({ term: t.term, def: t.def, kind: t.kind })),
];

const TERM_RE = new RegExp(
  ALL_TERMS.map((t) => escapeRe(t.term).replace(/ /g, "\\s+")).sort((a, b) => b.length - a.length).join("|"),
  "gi"
);
const TERM_MAP = new Map(
  ALL_TERMS.map((t) => [t.term.toLowerCase().replace(/\s+/g, " ").trim(), t])
);
const BOUND = /[A-Za-z0-9_]/;

const TERM_STYLES: Record<TermKind, string> = {
  glossary: "border-emerald-400/60 text-emerald-300 hover:text-emerald-200",
  acronym: "border-amber-400/60 text-amber-300 hover:text-amber-200",
  term: "border-sky-400/60 text-sky-300 hover:text-sky-200",
};
const TERM_LABELS: Record<TermKind, string> = {
  glossary: "Tap glossary for more →",
  acronym: "Acronym",
  term: "Key term",
};

function termNodes(text: string, keyBase: number): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let k = keyBase;
  TERM_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TERM_RE.exec(text))) {
    const start = m.index;
    const end = start + m[0].length;
    const before = start > 0 ? text[start - 1] : "";
    const after = end < text.length ? text[end] : "";
    if (BOUND.test(before) || BOUND.test(after)) continue;
    const entry = TERM_MAP.get(m[0].toLowerCase().replace(/\s+/g, " ").trim());
    if (!entry) continue;
    if (start > last) nodes.push(text.slice(last, start));
    nodes.push(
      <span key={k++} className="group relative inline">
        <Link
          href={`/glossary/${termSlug(entry.term)}`}
          className={`border-b border-dotted font-medium underline-offset-2 ${TERM_STYLES[entry.kind]}`}
        >
          {m[0]}
        </Link>
        <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden w-64 -translate-x-1/2 rounded-xl border border-line bg-surface-2 p-3 text-left text-xs font-normal normal-case leading-5 text-body shadow-xl group-hover:block group-focus-within:block">
          <span className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-widest text-faint">
            {TERM_LABELS[entry.kind]}
          </span>
          {entry.def}
          <span className="mt-1.5 block text-[10px] text-emerald-400">
            Full definition →
          </span>
        </span>
      </span>
    );
    last = end;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function inline(text: string, k0 = 0): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = k0;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(...termNodes(text.slice(last, m.index), k));
    k += 100;
    const tok = m[0];
    if (tok.startsWith("**")) {
      nodes.push(
        <strong key={k++} className="font-semibold text-ink">
          {tok.slice(2, -2)}
        </strong>
      );
    } else if (tok.startsWith("`")) {
      nodes.push(
        <code
          key={k++}
          className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[0.85em] text-emerald-300"
        >
          {tok.slice(1, -1)}
        </code>
      );
    } else {
      nodes.push(<em key={k++}>{tok.slice(1, -1)}</em>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) nodes.push(...termNodes(text.slice(last), k));
  return nodes;
}

const CALLOUT_STYLES: Record<string, { label: string; cls: string; chip: string }> = {
  "exam trap": {
    label: "Exam trap",
    cls: "border-amber-400/40 bg-amber-400/5",
    chip: "bg-amber-400/15 text-amber-300",
  },
  "common mistake": {
    label: "Common mistake",
    cls: "border-red-400/40 bg-red-400/5",
    chip: "bg-red-400/15 text-red-300",
  },
  "why it matters": {
    label: "Why it matters",
    cls: "border-sky-400/40 bg-sky-400/5",
    chip: "bg-sky-400/15 text-sky-300",
  },
  "field note": {
    label: "Field note",
    cls: "border-violet-400/40 bg-violet-400/5",
    chip: "bg-violet-400/15 text-violet-300",
  },
  "pro tip": {
    label: "Pro tip",
    cls: "border-emerald-400/40 bg-emerald-400/5",
    chip: "bg-emerald-400/15 text-emerald-300",
  },
  "remember": {
    label: "Remember",
    cls: "border-line bg-surface/60",
    chip: "bg-surface-2 text-muted",
  },
};

function Callout({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((l) => l.replace(/^>\s?/, "").trim())
    .filter(Boolean);
  const first = lines[0] ?? "";
  const m = first.match(/^\*\*([^*]+):?\*\*\s*(.*)$/);
  const labelKey = m ? m[1].trim().toLowerCase() : "";
  const style = CALLOUT_STYLES[labelKey];
  const bodyLines = style ? [m![2], ...lines.slice(1)] : lines;
  return (
    <div className={`rounded-xl border p-4 ${style?.cls ?? "border-line bg-surface/50"}`}>
      {style && (
        <span
          className={`mb-2 inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest ${style.chip}`}
        >
          {style.label}
        </span>
      )}
      <div className="space-y-1.5 text-sm leading-6 text-body">
        {bodyLines.filter(Boolean).map((l, j) => (
          <p key={j}>{inline(l)}</p>
        ))}
      </div>
    </div>
  );
}

const RECAP_RE = /takeaways|what to take/i;

// :::figure <kind> ... ::: — side-by-side visual + text for interactive learning
const FRAUD_ELEMENTS = [
  { name: "Deception", q: "What was false, hidden or abused?", ex: "Fake employer on an application" },
  { name: "Dishonesty / intent", q: "What shows they knew and meant it?", ex: "Same false details reused across files" },
  { name: "Loss / risk of loss", q: "Who is, or could be, worse off?", ex: "Unrepaid loan; customer pays a fraudster" },
  { name: "Benefit", q: "Who gained, or was meant to gain?", ex: "Funds land in an account they control" },
];

const LAUNDERING_STAGES = [
  {
    name: "Placement",
    what: "Illicit cash or value enters the financial system",
    how: "Front businesses, structuring, cash deposits, money mules",
    look: "Cash-heavy activity inconsistent with the business",
  },
  {
    name: "Layering",
    what: "Funds are moved and disguised to break the audit trail",
    how: "Wires, shells, trade mispricing, crypto, chain-hopping",
    look: "Rapid in-and-out movement, circular flows, velocity spikes",
  },
  {
    name: "Integration",
    what: "Clean-looking money returns to the economy as apparently legitimate",
    how: "Loans to self, asset purchases, business investment, dividends",
    look: "Wealth inconsistent with declared income or business",
  },
];

const KYC_FLOW = [
  { name: "Onboard", what: "Capture identity and intent" },
  { name: "Verify", what: "Authenticate ID, liveness, documents" },
  { name: "Screen", what: "Sanctions, PEP, adverse media" },
  { name: "Risk-rate", what: "Score customer, product, channel, geography" },
  { name: "CDD / EDD", what: "Match controls to the rating" },
  { name: "Monitor", what: "Ongoing TM, refresh, exit review" },
];

const SANCTIONS_TREE = [
  { step: "Screen name against all applicable lists", branch: null as string | null },
  { step: "No match?", branch: "clear — record the screen, keep monitoring" },
  { step: "Match found → verify identity & ownership", branch: null },
  { step: "True match?", branch: "no → dismiss with documented rationale" },
  { step: "yes → freeze / block dealings", branch: "report to the authority promptly" },
];

function FigureBlock({ kind, caption, k0 }: { kind: string; caption: string; k0: number }) {
  const text = (
    <div className="text-sm leading-7 text-body">
      {caption.split("\n").filter(Boolean).map((l, j) => (
        <p key={j} className={j > 0 ? "mt-2" : ""}>
          {inline(l, k0 + j * 50)}
        </p>
      ))}
    </div>
  );

  let visual: React.ReactNode = null;

  if (kind === "fraud-elements") {
    visual = (
      <div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          The fraud equation — all four must be present
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {FRAUD_ELEMENTS.map((el, idx) => (
            <div
              key={el.name}
              className="group rounded-lg border border-line bg-background/60 p-3 transition-colors hover:border-emerald-400/50"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <span className="font-mono text-[10px] text-emerald-400">{idx + 1}</span>
                {el.name}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-muted">{el.q}</p>
              <p className="mt-1.5 hidden text-[11px] italic leading-4 text-emerald-300/80 group-hover:block">
                e.g. {el.ex}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-4 text-faint">
          Missing any element weakens the case — intent is almost never admitted, so it is shown through conduct: repetition, concealment, benefit and failure to correct.
        </p>
      </div>
    );
  } else if (kind === "laundering-stages") {
    visual = (
      <div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          The three stages — where controls intercept
        </p>
        <div className="mt-3 space-y-2">
          {LAUNDERING_STAGES.map((s, idx) => (
            <div key={s.name} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10 font-mono text-[11px] font-semibold text-emerald-300">
                  {idx + 1}
                </span>
                {idx < LAUNDERING_STAGES.length - 1 && (
                  <span className="my-0.5 w-px flex-1 bg-line" aria-hidden />
                )}
              </div>
              <div className="min-w-0 flex-1 rounded-lg border border-line bg-background/60 p-3">
                <p className="text-xs font-semibold text-ink">{s.name}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-muted">{s.what}</p>
                <p className="mt-1 text-[11px] leading-4 text-body">{s.how}</p>
                <p className="mt-1.5 border-t border-line/60 pt-1.5 text-[10px] font-medium uppercase tracking-wide text-amber-300/90">
                  Look for: {s.look}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  } else if (kind === "kyc-flow") {
    visual = (
      <div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          The customer lifecycle — controls at every stage
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {KYC_FLOW.map((s, idx) => (
            <div key={s.name} className="relative rounded-lg border border-line bg-background/60 p-2.5">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-emerald-400">
                {String(idx + 1).padStart(2, "0")}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-ink">{s.name}</p>
              <p className="mt-0.5 text-[10px] leading-4 text-muted">{s.what}</p>
              {idx < KYC_FLOW.length - 1 && (
                <span className="absolute -right-1.5 top-1/2 hidden -translate-y-1/2 text-faint sm:block" aria-hidden>→</span>
              )}
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-4 text-faint">
          Risk rating decides the depth of CDD vs EDD — and the loop repeats: monitoring feeds back into the rating.
        </p>
      </div>
    );
  } else if (kind === "sanctions-decision-tree") {
    visual = (
      <div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
          Match resolution — the decision path
        </p>
        <div className="mt-3 space-y-1.5">
          {SANCTIONS_TREE.map((n, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-semibold ${
                  n.branch
                    ? "bg-amber-400/15 text-amber-300"
                    : "bg-emerald-400/10 text-emerald-300"
                }`}
              >
                {idx + 1}
              </span>
              <div className="min-w-0">
                <p className={`text-[11px] leading-4 ${n.branch ? "font-medium text-ink" : "text-body"}`}>
                  {n.step}
                </p>
                {n.branch && (
                  <p className="text-[10px] leading-4 text-muted">↳ {n.branch}</p>
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-4 text-faint">
          Every branch needs a documented rationale — the audit trail is the control.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 rounded-xl border border-line bg-surface/40 p-5 lg:grid-cols-2">
      {visual ?? (
        <div className="flex items-center justify-center rounded-lg border border-dashed border-line bg-background/40 p-6 text-center">
          <p className="font-mono text-[10px] uppercase tracking-widest text-faint">
            Figure — {kind}
          </p>
        </div>
      )}
      <div className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
        {text}
      </div>
    </div>
  );
}

export default function ChapterContent({ markdown }: { markdown: string }) {
  // strip a leading "# Title" — the page already renders the chapter title
  const body = markdown.replace(/^#\s+[^\n]+\n+/, "");
  const raw = body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;
  let recap = false;

  while (i < raw.length) {
    const text = raw[i];
    if (text.startsWith(":::figure")) {
      const nl = text.indexOf("\n");
      const kind = (nl > 0 ? text.slice(9, nl) : "").trim().split(/\s+/)[0] || "generic";
      const end = text.lastIndexOf("\n:::");
      const caption = end > nl ? text.slice(nl + 1, end).trim() : "";
      blocks.push(<FigureBlock key={key++} kind={kind} caption={caption} k0={key * 100} />);
      i++;
      continue;
    }
    if (text.startsWith("> ")) {
      blocks.push(<Callout key={key++} text={text} />);
      i++;
      continue;
    }
    if (text.startsWith("- ")) {
      const items: string[] = [];
      while (i < raw.length && raw[i].startsWith("- ")) {
        for (const l of raw[i].split("\n")) {
          const t = l.replace(/^- /, "").trim();
          if (t) items.push(t);
        }
        i++;
      }
      const list = (
        <ul className="list-disc space-y-1.5 pl-6 text-body">
          {items.map((it, j) => (
            <li key={j} className="leading-7">
              {inline(it)}
            </li>
          ))}
        </ul>
      );
      blocks.push(
        recap ? (
          <div
            key={key++}
            className="rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-5"
          >
            <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Recap
            </p>
            {list}
          </div>
        ) : (
          <div key={key++}>{list}</div>
        )
      );
      continue;
    }
    if (text.startsWith("### ")) {
      recap = false;
      blocks.push(
        <h3 key={key++} className="pt-4 font-mono text-sm font-semibold text-emerald-300">
          {inline(text.slice(4))}
        </h3>
      );
    } else if (text.startsWith("## ")) {
      const heading = text.slice(3);
      recap = RECAP_RE.test(heading);
      blocks.push(
        recap ? (
          <p
            key={key++}
            className="pt-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400"
          >
            {inline(heading)}
          </p>
        ) : (
          <h2 key={key++} className="pt-2 text-lg font-semibold text-ink">
            {inline(heading)}
          </h2>
        )
      );
    } else {
      recap = false;
      blocks.push(
        <p key={key++} className="leading-8 text-body">
          {inline(text)}
        </p>
      );
    }
    i++;
  }

  return <div className="space-y-4">{blocks}</div>;
}
