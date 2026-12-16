// In-browser Excel formula engine for the MIS Excel lab.
// Supports the operational-MIS subset taught in the course:
// arithmetic, comparisons, & concat, IF/IFS/IFERROR, aggregates
// (SUM/COUNT/AVERAGE/MIN/MAX + IF/S variants), lookups
// (VLOOKUP/XLOOKUP/INDEX/MATCH), text functions, dates, VALUE.

export type Scalar = number | string | boolean | null;
export type Value = Scalar; // errors are strings from ERRORS

export const ERRORS = new Set([
  "#DIV/0!",
  "#VALUE!",
  "#REF!",
  "#NAME?",
  "#NUM!",
  "#N/A",
  "#NULL!",
  "#CYCLE!",
]);

export const isErr = (v: unknown): v is string =>
  typeof v === "string" && ERRORS.has(v);

export interface RangeRef {
  __range: [string, string]; // "A1","B10"
}
export type EvalVal = Value | RangeRef;

export type RawSheet = Record<string, string>;

/* ---------------- addresses ---------------- */

export function colToNum(col: string): number {
  let n = 0;
  for (const ch of col.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}
export function numToCol(n: number): string {
  let s = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}
export function splitAddr(addr: string): [string, number] {
  const m = /^([A-Za-z]+)(\d+)$/.exec(addr);
  if (!m) return ["A", 1];
  return [m[1].toUpperCase(), parseInt(m[2], 10)];
}
export const normAddr = (addr: string): string => {
  const [c, r] = splitAddr(addr.replace(/\$/g, ""));
  return `${c}${r}`;
};
export function rangeCells(from: string, to: string): string[] {
  const [c1, r1] = splitAddr(from);
  const [c2, r2] = splitAddr(to);
  const out: string[] = [];
  for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++)
    for (let c = Math.min(colToNum(c1), colToNum(c2)); c <= Math.max(colToNum(c1), colToNum(c2)); c++)
      out.push(`${numToCol(c)}${r}`);
  return out;
}

/* ---------------- literals ---------------- */

function literal(raw: string): Value {
  // Leading apostrophe forces text, like Excel's text-marker prefix.
  if (raw.startsWith("'")) return raw.slice(1);
  const t = raw.trim();
  if (t === "") return null;
  if (/^TRUE$/i.test(t)) return true;
  if (/^FALSE$/i.test(t)) return false;
  const n = parseLiteralNumber(t);
  if (n !== null) return n;
  return t;
}

/** Excel-ish coercion: "1,240.50", "$5", "12%", ISO dates → number. */
export function parseLiteralNumber(t: string): number | null {
  let s = t.trim();
  if (s === "") return null;
  let pct = false;
  if (s.endsWith("%")) {
    pct = true;
    s = s.slice(0, -1);
  }
  s = s.replace(/[$,\s]/g, "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const n = Date.parse(`${s}T00:00:00Z`) / 86400000 + 25569;
    return pct ? n / 100 : n;
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return null;
  const n = parseFloat(s);
  return pct ? n / 100 : n;
}

/* ---------------- AST ---------------- */

type Node =
  | { t: "num"; v: number }
  | { t: "str"; v: string }
  | { t: "bool"; v: boolean }
  | { t: "ref"; addr: string }
  | { t: "range"; from: string; to: string }
  | { t: "bin"; op: string; l: Node; r: Node }
  | { t: "un"; op: string; e: Node }
  | { t: "call"; name: string; args: Node[] };

interface Tok {
  k:
    | "num"
    | "str"
    | "ident"
    | "op"
    | "lp"
    | "rp"
    | "comma"
    | "colon";
  v: string;
}

const OPS = ["<>", "<=", ">=", "<", ">", "=", "+", "-", "*", "/", "^", "&"];

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      let s = "";
      while (j < src.length) {
        if (src[j] === '"') {
          if (src[j + 1] === '"') {
            s += '"';
            j += 2;
            continue;
          }
          break;
        }
        s += src[j++];
      }
      out.push({ k: "str", v: s });
      i = j + 1;
      continue;
    }
    const rest = src.slice(i);
    const numM = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(rest);
    if (numM && /[\d.]/.test(ch)) {
      out.push({ k: "num", v: numM[0] });
      i += numM[0].length;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const m = /^[A-Za-z_$][A-Za-z0-9_.$]*/.exec(rest)!;
      out.push({ k: "ident", v: m[0] });
      i += m[0].length;
      continue;
    }
    if (ch === "(") {
      out.push({ k: "lp", v: ch });
      i++;
      continue;
    }
    if (ch === ")") {
      out.push({ k: "rp", v: ch });
      i++;
      continue;
    }
    if (ch === ",") {
      out.push({ k: "comma", v: ch });
      i++;
      continue;
    }
    if (ch === ":") {
      out.push({ k: "colon", v: ch });
      i++;
      continue;
    }
    const op = OPS.find((o) => rest.startsWith(o));
    if (op) {
      out.push({ k: "op", v: op });
      i += op.length;
      continue;
    }
    out.push({ k: "op", v: ch });
    i++;
  }
  return out;
}

class Parser {
  private p = 0;
  constructor(private toks: Tok[]) {}
  private peek(): Tok | undefined {
    return this.toks[this.p];
  }
  private next(): Tok | undefined {
    return this.toks[this.p++];
  }
  private isOp(v: string): boolean {
    return this.peek()?.k === "op" && this.peek()?.v === v;
  }

  parseExpr(): Node {
    return this.parseCompare();
  }

  private parseCompare(): Node {
    const l = this.parseConcat();
    const t = this.peek();
    if (t?.k === "op" && ["=", "<>", "<", "<=", ">", ">="].includes(t.v)) {
      this.next();
      const r = this.parseConcat();
      return { t: "bin", op: t.v, l, r };
    }
    return l;
  }

  private parseConcat(): Node {
    let l = this.parseAdd();
    while (this.isOp("&")) {
      this.next();
      l = { t: "bin", op: "&", l, r: this.parseAdd() };
    }
    return l;
  }

  private parseAdd(): Node {
    let l = this.parseMul();
    while (this.peek()?.k === "op" && (this.peek()!.v === "+" || this.peek()!.v === "-")) {
      const op = this.next()!.v;
      l = { t: "bin", op, l, r: this.parseMul() };
    }
    return l;
  }

  private parseMul(): Node {
    let l = this.parsePow();
    while (this.peek()?.k === "op" && (this.peek()!.v === "*" || this.peek()!.v === "/")) {
      const op = this.next()!.v;
      l = { t: "bin", op, l, r: this.parsePow() };
    }
    return l;
  }

  private parsePow(): Node {
    const base = this.parseUnary();
    if (this.isOp("^")) {
      this.next();
      return { t: "bin", op: "^", l: base, r: this.parsePow() };
    }
    return base;
  }

  private parseUnary(): Node {
    if (this.isOp("-")) {
      this.next();
      return { t: "un", op: "-", e: this.parseUnary() };
    }
    if (this.isOp("+")) {
      this.next();
      return this.parseUnary();
    }
    return this.parsePrimary();
  }

  private parsePrimary(): Node {
    const t = this.next();
    if (!t) return { t: "str", v: "" };
    if (t.k === "num") return { t: "num", v: parseFloat(t.v) };
    if (t.k === "str") return { t: "str", v: t.v };
    if (t.k === "lp") {
      const e = this.parseExpr();
      if (this.peek()?.k === "rp") this.next();
      return e;
    }
    if (t.k === "ident") {
      const up = t.v.toUpperCase();
      if (this.peek()?.k === "lp") {
        this.next();
        const args: Node[] = [];
        if (this.peek()?.k !== "rp") {
          for (;;) {
            args.push(this.parseExpr());
            if (this.peek()?.k === "comma") {
              this.next();
              continue;
            }
            break;
          }
        }
        if (this.peek()?.k === "rp") this.next();
        return { t: "call", name: up.replace(/\.$/, ""), args };
      }
      if (up === "TRUE") return { t: "bool", v: true };
      if (up === "FALSE") return { t: "bool", v: false };
      const cellish = /^\$?[A-Za-z]{1,3}\$?\d+$/.test(t.v);
      if (cellish) {
        const addr = normAddr(t.v);
        if (this.peek()?.k === "colon") {
          this.next();
          const t2 = this.next();
          if (t2?.k === "ident" && /^\$?[A-Za-z]{1,3}\$?\d+$/.test(t2.v)) {
            return { t: "range", from: addr, to: normAddr(t2.v) };
          }
          return { t: "str", v: "#REF!" };
        }
        return { t: "ref", addr };
      }
      return { t: "str", v: "#NAME?" };
    }
    return { t: "str", v: "#VALUE!" };
  }
}

/* ---------------- coercion ---------------- */

const EPOCH = 25569; // Excel serial for 1970-01-01

export function toSerial(v: Value): number | null {
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v ? 1 : 0;
  if (v === null) return 0;
  if (typeof v === "string") {
    const n = parseLiteralNumber(v);
    if (n !== null) return n;
    if (/^\d{4}-\d{2}-\d{2}/.test(v.trim())) {
      const t = Date.parse(v.trim().slice(0, 10) + "T00:00:00Z");
      if (!Number.isNaN(t)) return t / 86400000 + EPOCH;
    }
  }
  return null;
}

export function num(v: EvalVal): number | string {
  if (typeof v === "object" && v && "__range" in v) return "#VALUE!";
  if (isErr(v)) return v;
  const n = toSerial(v as Value);
  return n === null ? "#VALUE!" : n;
}

export function txt(v: EvalVal): string {
  if (typeof v === "object" && v && "__range" in v) return "#VALUE!";
  if (isErr(v)) return v;
  if (v === null) return "";
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (typeof v === "number") return formatValue(v);
  return v;
}

export function truthy(v: EvalVal): boolean | string {
  if (typeof v === "object" && v && "__range" in v) return "#VALUE!";
  if (isErr(v)) return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "boolean") return v;
  if (v === null || v === "") return false;
  return "#VALUE!";
}

export function formatValue(v: Value): string {
  if (v === null) return "";
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (typeof v === "string") return v;
  if (!Number.isFinite(v)) return "#NUM!";
  if (Number.isInteger(v)) return String(v);
  const r = Math.round(v * 1e6) / 1e6;
  return String(r);
}

/* ---------------- criteria ---------------- */

function wildcardMatch(pattern: string, text: string): boolean {
  const p = pattern.toUpperCase().replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
  return new RegExp(`^${p}$`, "s").test(text.toUpperCase());
}

function criteriaMatch(cell: Value, crit: EvalVal): boolean | string {
  if (typeof crit === "object" && crit && "__range" in crit) return "#VALUE!";
  // Error cells only match an identical error literal (COUNTIF(range,"#N/A")).
  if (isErr(cell)) return typeof crit === "string" && crit === cell;
  if (isErr(crit)) return false;
  if (typeof crit === "number") {
    const n = toSerial(cell);
    return n !== null && Math.abs(n - crit) < 1e-9;
  }
  if (typeof crit === "boolean") return cell === crit;
  const cs = String(crit).trim();
  const m = /^(>=|<=|<>|>|<|=)?(.*)$/.exec(cs);
  const op = m?.[1] ?? "=";
  const operand = (m?.[2] ?? "").trim();
  const operandNum = operand === "" ? null : parseLiteralNumber(operand);
  const cellNum = toSerial(cell);
  if (op === "<>" && operandNum !== null && cellNum !== null) {
    return Math.abs(cellNum - operandNum) >= 1e-9;
  }
  if (operandNum !== null && cellNum !== null) {
    switch (op) {
      case ">=": return cellNum >= operandNum - 1e-9;
      case "<=": return cellNum <= operandNum + 1e-9;
      case ">": return cellNum > operandNum + 1e-9;
      case "<": return cellNum < operandNum - 1e-9;
      case "=":
      default: return Math.abs(cellNum - operandNum) < 1e-9;
    }
  }
  // text comparison
  const cellText = txt(cell).toUpperCase();
  const hasWild = operand.includes("*") || operand.includes("?");
  const eq = hasWild
    ? wildcardMatch(operand, cellText)
    : cellText === operand.toUpperCase();
  if (op === "<>") return !eq;
  if (op === ">") return cellText > operand.toUpperCase();
  if (op === "<") return cellText < operand.toUpperCase();
  if (op === ">=") return cellText >= operand.toUpperCase();
  if (op === "<=") return cellText <= operand.toUpperCase();
  return eq;
}

/* ---------------- evaluation ---------------- */

interface Ctx {
  getCell(addr: string): EvalVal;
}

function isRange(v: EvalVal): v is RangeRef {
  return typeof v === "object" && v !== null && "__range" in v;
}

function flatten(v: EvalVal, ctx: Ctx): Value[] {
  if (isRange(v)) {
    const [f, t] = v.__range;
    return rangeCells(f, t).map((a) => ctx.getCell(a) as Value);
  }
  return [v as Value];
}

function evalNode(n: Node, ctx: Ctx): EvalVal {
  switch (n.t) {
    case "num": return n.v;
    case "str": return n.v;
    case "bool": return n.v;
    case "ref": return ctx.getCell(n.addr);
    case "range": return { __range: [n.from, n.to] };
    case "un": {
      const v = evalNode(n.e, ctx);
      const x = num(v);
      if (typeof x === "string") return x;
      return n.op === "-" ? -x : x;
    }
    case "bin": {
      const l = evalNode(n.l, ctx);
      const r = evalNode(n.r, ctx);
      if (n.op === "&") return `${txt(l)}${txt(r)}`;
      if (["=", "<>", "<", "<=", ">", ">="].includes(n.op)) {
        if (isErr(l)) return l;
        if (isErr(r)) return r;
        // numeric compare when both coerce
        const ln = toSerial(l as Value);
        const rn = toSerial(r as Value);
        if (ln !== null && rn !== null) {
          switch (n.op) {
            case "=": return ln === rn || Math.abs(ln - rn) < 1e-9;
            case "<>": return !(ln === rn || Math.abs(ln - rn) < 1e-9);
            case "<": return ln < rn;
            case "<=": return ln <= rn;
            case ">": return ln > rn;
            case ">=": return ln >= rn;
          }
        }
        const ls = txt(l).toUpperCase();
        const rs = txt(r).toUpperCase();
        switch (n.op) {
          case "=": return ls === rs;
          case "<>": return ls !== rs;
          case "<": return ls < rs;
          case "<=": return ls <= rs;
          case ">": return ls > rs;
          case ">=": return ls >= rs;
        }
        return false;
      }
      const a = num(l);
      if (typeof a === "string") return a;
      const b = num(r);
      if (typeof b === "string") return b;
      switch (n.op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return b === 0 ? "#DIV/0!" : a / b;
        case "^": return Math.pow(a, b);
      }
      return "#VALUE!";
    }
    case "call":
      return callFunc(n.name, n.args.map((a) => evalNode(a, ctx)), ctx);
  }
}

/* ---------------- functions ---------------- */

function errProp(vals: Value[]): string | null {
  for (const v of vals) if (isErr(v)) return v;
  return null;
}

function rangeArg(v: EvalVal, ctx: Ctx): { cells: string[]; vals: Value[] } | string {
  if (!isRange(v)) return "#VALUE!";
  const [f, t] = v.__range;
  const cells = rangeCells(f, t);
  return { cells, vals: cells.map((a) => ctx.getCell(a) as Value) };
}

function aggregate(name: string, args: EvalVal[], ctx: Ctx): EvalVal {
  const vals: Value[] = [];
  for (const a of args) vals.push(...flatten(a, ctx));
  const err = errProp(vals);
  if (err) return err;
  const nums = vals.map(toSerial).filter((n): n is number => n !== null);
  switch (name) {
    case "SUM": return nums.reduce((a, b) => a + b, 0);
    case "PRODUCT": return nums.reduce((a, b) => a * b, 1);
    case "AVERAGE": return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : "#DIV/0!";
    case "MIN": return nums.length ? Math.min(...nums) : 0;
    case "MAX": return nums.length ? Math.max(...nums) : 0;
    case "COUNT": return nums.length;
    case "COUNTA": return vals.filter((v) => v !== null && v !== "").length;
    case "COUNTBLANK": return vals.filter((v) => v === null || v === "").length;
  }
  return "#NAME?";
}

function ifsFunc(args: EvalVal[], _ctx: Ctx): EvalVal {
  for (let i = 0; i + 1 < args.length; i += 2) {
    const c = truthy(args[i]);
    if (typeof c === "string") return c;
    if (c) return args[i + 1];
  }
  if (args.length % 2 === 1) return args[args.length - 1];
  return "#N/A";
}

function criteriaFuncs(name: string, args: EvalVal[], ctx: Ctx): EvalVal {
  // COUNTIF(range, crit) / SUMIF(range, crit[, sumrange]) / AVERAGEIF
  // *_IFS(sumrange, r1,c1, r2,c2, ...)
  const isIfs = name.endsWith("IFS");
  const base = name.replace("IFS", "").replace("IF", "");
  const agg = base === "COUNT" ? "count" : base === "SUM" ? "sum" : "avg";

  let sumRangeArg: EvalVal | null = null;
  let pairs: [EvalVal, EvalVal][] = [];
  if (isIfs) {
    sumRangeArg = args[0];
    for (let i = 1; i + 1 < args.length; i += 2) pairs.push([args[i], args[i + 1]]);
  } else {
    pairs = [[args[0], args[1]]];
    if (args[2] !== undefined) sumRangeArg = args[2];
    else sumRangeArg = args[0];
  }
  if (pairs.length === 0 || pairs.some((p) => p[0] === undefined)) return "#VALUE!";

  const first = rangeArg(pairs[0][0], ctx);
  if (typeof first === "string") return first;
  const n = first.cells.length;
  const critRanges = pairs.map((p) => {
    const r = rangeArg(p[0], ctx);
    if (typeof r === "string") return r;
    if (r.cells.length !== n) return "#VALUE!";
    return r;
  });
  if (critRanges.some((r) => typeof r === "string")) return critRanges.find((r) => typeof r === "string") as string;
  const sumR = sumRangeArg ? rangeArg(sumRangeArg, ctx) : null;
  if (sumR && typeof sumR === "string") return sumR;
  if (sumR && typeof sumR !== "string" && sumR.cells.length !== n) return "#VALUE!";

  let count = 0;
  let total = 0;
  for (let i = 0; i < n; i++) {
    let ok = true;
    for (let p = 0; p < pairs.length; p++) {
      const cr = critRanges[p] as { vals: Value[] };
      const m = criteriaMatch(cr.vals[i], pairs[p][1]);
      if (typeof m === "string") return m;
      if (!m) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    count++;
    const sv = sumR && typeof sumR !== "string" ? (sumR.vals[i] as Value) : (first.vals[i] as Value);
    if (isErr(sv)) return sv;
    const sn = toSerial(sv);
    if (sn !== null) total += sn;
  }
  if (agg === "count") return count;
  if (agg === "sum") return total;
  return count ? total / count : "#DIV/0!";
}

function lookupFuncs(name: string, args: EvalVal[], ctx: Ctx): EvalVal {
  if (name === "VLOOKUP" || name === "HLOOKUP") {
    const needle = args[0];
    const table = rangeArg(args[1], ctx);
    if (typeof table === "string") return table;
    const idx = num(args[2]);
    if (typeof idx === "string") return idx;
    const approx = args[3] === undefined ? true : truthy(args[3]) !== false;
    const [f, t] = (args[1] as RangeRef).__range;
    const [c1, r1] = splitAddr(f);
    const [c2, r2] = splitAddr(t);
    const rows = Math.abs(r2 - r1) + 1;
    const cols = Math.abs(colToNum(c2) - colToNum(c1)) + 1;
    const vert = name === "VLOOKUP";
    const lineLen = vert ? rows : cols;
    const span = vert ? cols : rows; // size of the return-index dimension
    const colN = Math.trunc(idx);
    if (colN < 1 || colN > span) return "#REF!";
    if (lineLen === 0) return "#N/A";
    const baseC = Math.min(colToNum(c1), colToNum(c2));
    const baseR = Math.min(r1, r2);
    // i walks the lookup line; j walks the return-index dimension
    const addrAt = (i: number, j: number) =>
      vert
        ? `${numToCol(baseC + j)}${baseR + i}`
        : `${numToCol(baseC + i)}${baseR + j}`;
    const firstCol = (i: number) => ctx.getCell(addrAt(i, 0)) as Value;
    const needleNum = toSerial(needle as Value);
    const needleTxt = txt(needle).toUpperCase();
    let hit = -1;
    if (approx) {
      let best = -1;
      for (let i = 0; i < lineLen; i++) {
        const cv = firstCol(i);
        if (isErr(cv)) return cv;
        const cn = toSerial(cv);
        if (needleNum !== null && cn !== null) {
          if (cn <= needleNum + 1e-9) best = i;
          else break;
        } else {
          const ct = txt(cv).toUpperCase();
          if (ct <= needleTxt) best = i;
          else break;
        }
      }
      hit = best;
    } else {
      for (let i = 0; i < lineLen; i++) {
        const cv = firstCol(i);
        if (isErr(cv)) return cv;
        const m = criteriaMatch(cv, needle as Value);
        if (typeof m === "string") return m;
        if (m) {
          hit = i;
          break;
        }
      }
    }
    if (hit < 0) return "#N/A";
    return ctx.getCell(addrAt(hit, colN - 1)) as EvalVal;
  }

  if (name === "MATCH") {
    const needle = args[0];
    const range = rangeArg(args[1], ctx);
    if (typeof range === "string") return range;
    const type = args[2] === undefined ? 1 : num(args[2]);
    if (typeof type === "string") return type;
    const [f, t] = (args[1] as RangeRef).__range;
    const [c1, r1] = splitAddr(f);
    const [c2, r2] = splitAddr(t);
    const cells = rangeCells(f, t);
    const oneD =
      Math.abs(r2 - r1) === 0 || Math.abs(colToNum(c2) - colToNum(c1)) === 0;
    if (!oneD) return "#N/A";
    const ordered = cells; // rangeCells already row-major; for single row/col it's linear
    const n = ordered.length;
    const vals = ordered.map((a) => ctx.getCell(a) as Value);
    const err = errProp(vals);
    if (err) return err;
    const needleNum = toSerial(needle as Value);
    if (type === 0) {
      for (let i = 0; i < n; i++) {
        const m = criteriaMatch(vals[i], needle as Value);
        if (typeof m === "string") return m;
        if (m) return i + 1;
      }
      return "#N/A";
    }
    if (type === 1 || type === -1) {
      const dir = type === 1 ? 1 : -1;
      let best = -1;
      for (let i = 0; i < n; i++) {
        const cv = vals[i];
        const cn = toSerial(cv);
        if (needleNum !== null && cn !== null) {
          if (dir === 1 ? cn <= needleNum + 1e-9 : cn >= needleNum - 1e-9) best = i;
          else break;
        } else {
          const a = txt(cv).toUpperCase();
          const b = txt(needle).toUpperCase();
          if (dir === 1 ? a <= b : a >= b) best = i;
          else break;
        }
      }
      return best < 0 ? "#N/A" : best + 1;
    }
    return "#N/A";
  }

  if (name === "INDEX") {
    const range = rangeArg(args[0], ctx);
    if (typeof range === "string") return range;
    const [f, t] = (args[0] as RangeRef).__range;
    const [c1, r1] = splitAddr(f);
    const [c2, r2] = splitAddr(t);
    const rows = Math.abs(r2 - r1) + 1;
    const cols = Math.abs(colToNum(c2) - colToNum(c1)) + 1;
    const rn = num(args[1]);
    if (typeof rn === "string") return rn;
    const ri = Math.trunc(rn);
    const baseC = Math.min(colToNum(c1), colToNum(c2));
    const baseR = Math.min(r1, r2);
    if (rows === 1 && cols === 1) return ctx.getCell(f) as EvalVal;
    if (cols === 1) {
      if (ri < 1 || ri > rows) return "#REF!";
      return ctx.getCell(`${numToCol(baseC)}${baseR + ri - 1}`) as EvalVal;
    }
    if (rows === 1) {
      const ci = args[2] === undefined ? ri : Math.trunc(num(args[2]) as number);
      if (typeof args[2] !== "undefined" && typeof num(args[2]) === "string") return num(args[2]);
      if (ci < 1 || ci > cols) return "#REF!";
      return ctx.getCell(`${numToCol(baseC + ci - 1)}${baseR}`) as EvalVal;
    }
    const cn = args[2] === undefined ? 1 : num(args[2]);
    if (typeof cn === "string") return cn;
    const ci = Math.trunc(cn);
    if (ri < 1 || ri > rows || ci < 1 || ci > cols) return "#REF!";
    return ctx.getCell(`${numToCol(baseC + ci - 1)}${baseR + ri - 1}`) as EvalVal;
  }

  if (name === "XLOOKUP") {
    const needle = args[0];
    const lk = rangeArg(args[1], ctx);
    const rt = rangeArg(args[2], ctx);
    if (typeof lk === "string") return lk;
    if (typeof rt === "string") return rt;
    if (lk.cells.length !== rt.cells.length) return "#N/A";
    const notFound = args[3];
    const matchMode = args[4] === undefined ? 0 : num(args[4]);
    if (typeof matchMode === "string") return matchMode;
    const n = lk.cells.length;
    const lvals = lk.cells.map((a) => ctx.getCell(a) as Value);
    const needleNum = toSerial(needle as Value);
    const needleTxt = txt(needle).toUpperCase();
    let hit = -1;
    if (matchMode === 0 || matchMode === 2) {
      const wild = matchMode === 2 || (typeof needle === "string" && /[*?]/.test(needle));
      for (let i = 0; i < n; i++) {
        const v = lvals[i];
        if (isErr(v)) return v;
        if (wild) {
          if (wildcardMatch(needleTxt, txt(v).toUpperCase())) {
            hit = i;
            break;
          }
        } else {
          const m = criteriaMatch(v, needle as Value);
          if (typeof m === "string") return m;
          if (m) {
            hit = i;
            break;
          }
        }
      }
    } else if (matchMode === -1 || matchMode === 1) {
      const dir = matchMode === 1 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const v = lvals[i];
        const vn = toSerial(v);
        if (needleNum !== null && vn !== null) {
          if (dir === 1 ? vn >= needleNum - 1e-9 : vn <= needleNum + 1e-9) {
            hit = i;
            break;
          }
        } else {
          const a = txt(v).toUpperCase();
          if (dir === 1 ? a >= needleTxt : a <= needleTxt) {
            hit = i;
            break;
          }
        }
      }
    } else {
      return "#VALUE!";
    }
    if (hit < 0) return notFound === undefined ? "#N/A" : notFound;
    return ctx.getCell(rt.cells[hit]) as EvalVal;
  }
  return "#NAME?";
}

function textFuncs(name: string, args: EvalVal[], ctx: Ctx): EvalVal {
  // Range-first functions (SUMPRODUCT) must not coerce arg0 to text.
  const s = isRange(args[0]) ? "" : txt(args[0]);
  if (!isRange(args[0]) && isErr(s)) return s;
  switch (name) {
    case "LEFT": {
      const n = args[1] === undefined ? 1 : num(args[1]);
      if (typeof n === "string") return n;
      return s.slice(0, Math.max(0, Math.trunc(n)));
    }
    case "RIGHT": {
      const n = args[1] === undefined ? 1 : num(args[1]);
      if (typeof n === "string") return n;
      return s.slice(-Math.max(0, Math.trunc(n)));
    }
    case "MID": {
      const st = num(args[1]);
      const ln = num(args[2]);
      if (typeof st === "string") return st;
      if (typeof ln === "string") return ln;
      return s.slice(Math.max(0, Math.trunc(st) - 1), Math.trunc(st) - 1 + Math.trunc(ln));
    }
    case "LEN": return s.length;
    case "UPPER": return s.toUpperCase();
    case "LOWER": return s.toLowerCase();
    case "TRIM": return s.replace(/\s+/g, " ").trim();
    case "VALUE": {
      const n = parseLiteralNumber(s);
      return n === null ? "#VALUE!" : n;
    }
    case "CONCAT":
    case "CONCATENATE":
      return args.map((a) => txt(a)).join("");
    case "ROUND": {
      const n = num(args[0]);
      if (typeof n === "string") return n;
      const d = args[1] === undefined ? 0 : num(args[1]);
      if (typeof d === "string") return d;
      const f = Math.pow(10, Math.trunc(d));
      return Math.round(n * f) / f;
    }
    case "ABS": {
      const n = num(args[0]);
      return typeof n === "string" ? n : Math.abs(n);
    }
    case "INT": {
      const n = num(args[0]);
      return typeof n === "string" ? n : Math.floor(n);
    }
    case "MOD": {
      const a = num(args[0]);
      const b = num(args[1]);
      if (typeof a === "string") return a;
      if (typeof b === "string") return b;
      return b === 0 ? "#DIV/0!" : a % b;
    }
    case "DATE": {
      const y = num(args[0]);
      const m = num(args[1]);
      const d = num(args[2]);
      if (typeof y === "string") return y;
      if (typeof m === "string") return m;
      if (typeof d === "string") return d;
      return Math.floor(Date.UTC(Math.trunc(y), Math.trunc(m) - 1, Math.trunc(d)) / 86400000) + EPOCH;
    }
    case "TODAY": {
      const d = new Date();
      return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) + EPOCH;
    }
    case "DAYS": {
      const e = toSerial(args[0] as Value);
      const s2 = toSerial(args[1] as Value);
      if (e === null || s2 === null) return "#VALUE!";
      return e - s2;
    }
    case "SUMPRODUCT": {
      const lists = args.map((a) => flatten(a, ctx));
      const err = errProp(lists.flat());
      if (err) return err;
      const len = lists[0]?.length ?? 0;
      if (lists.some((l) => l.length !== len)) return "#VALUE!";
      let total = 0;
      for (let i = 0; i < len; i++) {
        let prod = 1;
        for (const l of lists) {
          const n = toSerial(l[i]);
          if (n === null) {
            prod = 0;
            break;
          }
          prod *= n;
        }
        total += prod;
      }
      return total;
    }
  }
  return "#NAME?";
}

function callFunc(name: string, args: EvalVal[], ctx: Ctx): EvalVal {
  if (["SUM", "PRODUCT", "AVERAGE", "MIN", "MAX", "COUNT", "COUNTA", "COUNTBLANK"].includes(name))
    return aggregate(name, args, ctx);
  if (["SUMIF", "SUMIFS", "COUNTIF", "COUNTIFS", "AVERAGEIF", "AVERAGEIFS"].includes(name))
    return criteriaFuncs(name, args, ctx);
  if (["VLOOKUP", "HLOOKUP", "MATCH", "INDEX", "XLOOKUP"].includes(name))
    return lookupFuncs(name, args, ctx);
  if (name === "IF") {
    const c = truthy(args[0]);
    if (typeof c === "string") return c;
    return c ? args[1] : (args[2] ?? false);
  }
  if (name === "IFS") return ifsFunc(args, ctx);
  if (name === "IFERROR") {
    const v = args[0];
    return isErr(v) ? (args[1] ?? "") : v;
  }
  if (name === "AND" || name === "OR") {
    const vals = args.map((a) => truthy(a));
    const err = vals.find((v) => typeof v === "string");
    if (err) return err;
    const bools = vals.filter((v): v is boolean => typeof v === "boolean");
    if (!bools.length) return "#VALUE!";
    return name === "AND" ? bools.every(Boolean) : bools.some(Boolean);
  }
  if (name === "NOT") {
    const v = truthy(args[0]);
    return typeof v === "string" ? v : !v;
  }
  return textFuncs(name, args, ctx);
}

/* ---------------- sheet evaluation ---------------- */

const formulaCache = new Map<string, Node | null>();

function parseFormula(raw: string): Node | null {
  const key = raw;
  const hit = formulaCache.get(key);
  if (hit !== undefined) return hit;
  let node: Node | null = null;
  try {
    const toks = tokenize(raw.slice(1));
    const p = new Parser(toks);
    node = p.parseExpr();
  } catch {
    node = null;
  }
  if (formulaCache.size > 5000) formulaCache.clear();
  formulaCache.set(key, node);
  return node;
}

/** Evaluate every populated cell; referenced-but-empty cells read as null. */
export function computeSheet(raw: RawSheet): Map<string, Value> {
  const memo = new Map<string, Value>();
  const visiting = new Set<string>();

  const getCell = (addr: string): Value => {
    const a = normAddr(addr);
    if (memo.has(a)) return memo.get(a)!;
    if (visiting.has(a)) return "#CYCLE!";
    const cellRaw = raw[a];
    if (cellRaw === undefined || cellRaw.trim() === "") {
      memo.set(a, null);
      return null;
    }
    visiting.add(a);
    let v: Value;
    if (cellRaw.trim().startsWith("=")) {
      const node = parseFormula(cellRaw.trim());
      if (!node) v = "#NAME?";
      else {
        const ctx: Ctx = { getCell: (x) => getCell(x) };
        const r = evalNode(node, ctx);
        v = isRange(r) ? "#VALUE!" : (r as Value);
      }
    } else {
      v = literal(cellRaw);
    }
    visiting.delete(a);
    memo.set(a, v);
    return v;
  };

  const ctx: Ctx = { getCell: (x) => getCell(x) };
  void ctx;
  for (const addr of Object.keys(raw)) {
    if (!memo.has(normAddr(addr))) getCell(addr);
  }
  return memo;
}

export function displayOf(raw: string | undefined, computed: Map<string, Value>, addr: string): string {
  if (raw === undefined) return "";
  if (raw.trim().startsWith("=")) return formatValue(computed.get(normAddr(addr)) ?? null);
  return raw;
}
