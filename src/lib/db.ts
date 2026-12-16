import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { listChapters } from "./chapters";

const dataDir = path.join(process.cwd(), "data");

/* ------------------------------------------------------------------ */
/* Storage backend                                                     */
/*                                                                     */
/* When UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are set we   */
/* use Upstash Redis (serverless-safe). Otherwise we fall back to the  */
/* local JSON files under data/ — fine for development and reads of    */
/* bundled data, but writes do not persist on serverless without Redis.*/
/* ------------------------------------------------------------------ */

const KV_URL = process.env.UPSTASH_REDIS_REST_URL;
const KV_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const kvEnabled = () => Boolean(KV_URL && KV_TOKEN);

/** Read command — all args go in the path. */
async function kvGet<T>(...args: string[]): Promise<T | null> {
  try {
    const res = await fetch(`${KV_URL}/${args.map(encodeURIComponent).join("/")}`, {
      headers: { Authorization: `Bearer ${KV_TOKEN}` },
      cache: "no-store",
    });
    const json = (await res.json()) as { result?: T };
    return json.result ?? null;
  } catch {
    return null;
  }
}

/** Write command — args in path; string bodies sent raw (Upstash stores the
 *  request body verbatim, so pre-stringified JSON must not be re-encoded). */
async function kvPost<T>(args: string[], body?: unknown): Promise<T | null> {
  try {
    const res = await fetch(`${KV_URL}/${args.map(encodeURIComponent).join("/")}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${KV_TOKEN}`,
        ...(body !== undefined && typeof body !== "string"
          ? { "Content-Type": "application/json" }
          : {}),
      },
      body:
        body !== undefined
          ? typeof body === "string"
            ? body
            : JSON.stringify(body)
          : undefined,
      cache: "no-store",
    });
    const json = (await res.json()) as { result?: T };
    return json.result ?? null;
  } catch {
    return null;
  }
}

const K = {
  users: "aml:users", // set of user ids
  user: (id: string) => `aml:user:${id}`,
  emailIdx: (email: string) => `aml:email:${email.toLowerCase()}`,
  progress: (id: string) => `aml:progress:${id}`,
  stats: "aml:stats", // hash field -> count
  sync: (id: string) => `aml:sync:${id}`, // guest-achievement sync blob
  cert: (id: string) => `aml:cert:${id}`, // verifiable course certificate
  teams: "aml:teams", // JSON doc: TeamRecord[]
  challenge: (day: string) => `aml:challenge:${day}`, // JSON doc: ChallengeEntry[]
  procodes: "aml:procodes", // set of unredeemed Pro codes
  quizstats: (id: string) => `aml:quizstats:${id}`, // per-question outcomes
  feedback: "aml:feedback", // JSON doc: FeedbackEntry[]
  messages: "aml:messages", // JSON doc: SiteMessage[] — admin → learner inbox
  redemptions: "aml:redemptions", // JSON doc: RedemptionRecord[]
  payments: "aml:payments", // JSON doc: PaymentRecord[]
  subscribers: "aml:subscribers", // JSON doc: SubscriberRecord[]
  rzpPlans: "aml:rzp-plans", // JSON doc: Record<period, planId>
  siteFlags: "aml:site-flags", // JSON doc: SiteFlags
  pushsubs: "aml:pushsubs", // JSON doc: PushSubscriptionRecord[]
  webauthn: "aml:webauthn", // JSON doc: WebauthnCredential[]
  pendingSignup: (token: string) => `aml:pending-signup:${token}`, // JSON doc: PendingSignup (24h TTL)
  pendingEmail: (email: string) => `aml:pending-email:${email.toLowerCase()}`, // email -> token index
  shares: "aml:shares", // JSON doc: ShareSubmission[]
};

/* ------------------------- JSON fallback --------------------------- */

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8")) as T;
  } catch {
    return fallback;
  }
}

function writeJson(file: string, data: unknown) {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(
      path.join(dataDir, file),
      JSON.stringify(data, null, 2)
    );
  } catch {
    // read-only filesystem (e.g. serverless) — degrade gracefully
  }
}

/* ----------------------------- stats ------------------------------- */

export interface StatsStore {
  [key: string]: number;
}

export async function getStat(key: string): Promise<number> {
  if (kvEnabled()) {
    const v = await kvGet<string>("HGET", K.stats, key);
    return v ? parseInt(v, 10) : 0;
  }
  return readJson<StatsStore>("stats.json", {})[key] ?? 0;
}

export async function bumpStat(key: string): Promise<number> {
  if (kvEnabled()) {
    const v = await kvPost<number>(["HINCRBY", K.stats, key, "1"]);
    return v ?? 1;
  }
  const stats = readJson<StatsStore>("stats.json", {});
  stats[key] = (stats[key] ?? 0) + 1;
  writeJson("stats.json", stats);
  return stats[key];
}

export async function getAllStats(): Promise<StatsStore> {
  if (kvEnabled()) {
    const all = await kvGet<unknown>("HGETALL", K.stats);
    const out: StatsStore = {};
    for (const [k, v] of Object.entries(hgetallToRecord(all))) out[k] = parseInt(v, 10) || 0;
    return out;
  }
  return readJson<StatsStore>("stats.json", {});
}

/** Increment a stat by n (for batch counters like daily email sends). */
export async function addStat(key: string, n: number): Promise<number> {
  if (kvEnabled()) {
    const v = await kvPost<number>(["HINCRBY", K.stats, key, String(n)]);
    return v ?? n;
  }
  const stats = readJson<StatsStore>("stats.json", {});
  stats[key] = (stats[key] ?? 0) + n;
  writeJson("stats.json", stats);
  return stats[key];
}

/* ----------------------------- users ------------------------------- */

export interface User {
  id: string;
  email: string;
  name: string;
  salt: string;
  hash: string;
  createdAt: string;
  plan?: "pro" | "team";
  /** promo discount % attached to this account (e.g. FOUNDER50 → 50) */
  discountPct?: number;
  discountCode?: string;
  /** subscription access end — Pro auto-expires here for billing subs */
  proUntil?: string;
  /** Mock Pass access end — one-time 30-day unlock of cert mocks */
  mockUntil?: string;
  /** seats purchased on a Team plan checkout */
  teamSeats?: number;
  /** true once the user has set a real password (email signup or change) */
  passwordSet?: boolean;
  /** discount code -> redemption count on this account */
  redeemedDiscounts?: Record<string, number>;
  /** user id of the member whose referral link created this account */
  referredBy?: string;
  /** how many accounts this member's referral link created */
  referralCount?: number;
  lastLoginAt?: string;
  loginCount?: number;
  /** newest first, capped at 10 */
  loginHistory?: string[];
}

async function kvGetUser(id: string): Promise<User | null> {
  const raw = await kvGet<string>("GET", K.user(id));
  return raw ? (JSON.parse(raw) as User) : null;
}

export async function getUsers(): Promise<User[]> {
  if (!kvEnabled()) return readJson<User[]>("users.json", []);
  const ids = (await kvGet<string[]>("SMEMBERS", K.users)) ?? [];
  const users = await Promise.all(ids.map(kvGetUser));
  return users.filter((u): u is User => u !== null);
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  if (kvEnabled()) {
    const id = await kvGet<string>("GET", K.emailIdx(email));
    return id ? ((await kvGetUser(id)) ?? undefined) : undefined;
  }
  return (await getUsers()).find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function getUserById(id: string): Promise<User | undefined> {
  if (kvEnabled()) return (await kvGetUser(id)) ?? undefined;
  return (await getUsers()).find((u) => u.id === id);
}

export async function createUser(u: Omit<User, "id" | "createdAt">): Promise<User> {
  const user: User = {
    ...u,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(user.id)], JSON.stringify(user));
    await kvPost(["SET", K.emailIdx(user.email)], user.id);
    await kvPost(["SADD", K.users, user.id]);
  } else {
    const users = await getUsers();
    users.push(user);
    writeJson("users.json", users);
  }
  return user;
}

/* ---------------------------- progress ----------------------------- */

export type ProgressStore = Record<string, Record<string, string>>;

export async function getProgress(userId: string): Promise<Record<string, string>> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.progress(userId));
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  }
  return readJson<ProgressStore>("progress.json", {})[userId] ?? {};
}

export async function recordProgress(userId: string, chapterKey: string) {
  if (kvEnabled()) {
    const cur = await getProgress(userId);
    cur[chapterKey] = new Date().toISOString();
    await kvPost(["SET", K.progress(userId)], JSON.stringify(cur));
    return;
  }
  const all = readJson<ProgressStore>("progress.json", {});
  all[userId] = all[userId] ?? {};
  all[userId][chapterKey] = new Date().toISOString();
  writeJson("progress.json", all);
}

export async function saveNote(userId: string, chapterKey: string, text: string) {
  const key = `note:${chapterKey}`;
  if (kvEnabled()) {
    const cur = await getProgress(userId);
    if (text.trim()) cur[key] = text.slice(0, 8000);
    else delete cur[key];
    await kvPost(["SET", K.progress(userId)], JSON.stringify(cur));
    return;
  }
  const all = readJson<ProgressStore>("progress.json", {});
  all[userId] = all[userId] ?? {};
  if (text.trim()) all[userId][key] = text.slice(0, 8000);
  else delete all[userId][key];
  writeJson("progress.json", all);
}

export async function getAllProgress(): Promise<ProgressStore> {
  if (!kvEnabled()) return readJson<ProgressStore>("progress.json", {});
  const ids = (await kvGet<string[]>("SMEMBERS", K.users)) ?? [];
  const out: ProgressStore = {};
  await Promise.all(
    ids.map(async (id) => {
      const p = await getProgress(id);
      if (Object.keys(p).length) out[id] = p;
    })
  );
  return out;
}

/* ---------------------- achievement sync meta ---------------------- */

export interface SyncMeta {
  exam?: boolean;
  sims?: Record<string, number>;
  arcade?: { streak: number; games: number };
  updatedAt?: string;
}

export async function getSyncMeta(userId: string): Promise<SyncMeta | null> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.sync(userId));
    return raw ? (JSON.parse(raw) as SyncMeta) : null;
  }
  const all = readJson<Record<string, SyncMeta>>("sync.json", {});
  return all[userId] ?? null;
}

export async function mergeSyncMeta(userId: string, incoming: SyncMeta): Promise<SyncMeta> {
  const cur = (await getSyncMeta(userId)) ?? {};
  const merged: SyncMeta = {
    exam: cur.exam || incoming.exam || undefined,
    sims: { ...(cur.sims ?? {}) },
    arcade: {
      streak: Math.max(cur.arcade?.streak ?? 0, incoming.arcade?.streak ?? 0),
      games: Math.max(cur.arcade?.games ?? 0, incoming.arcade?.games ?? 0),
    },
    updatedAt: new Date().toISOString(),
  };
  for (const [k, v] of Object.entries(incoming.sims ?? {})) {
    merged.sims![k] = Math.max(merged.sims![k] ?? 0, v);
  }
  if (!merged.exam) delete merged.exam;
  if (kvEnabled()) {
    await kvPost(["SET", K.sync(userId)], JSON.stringify(merged));
  } else {
    const all = readJson<Record<string, SyncMeta>>("sync.json", {});
    all[userId] = merged;
    writeJson("sync.json", all);
  }
  return merged;
}

/* -------------------------- certificates --------------------------- */

export interface CertRecord {
  id: string;
  courseSlug: string;
  courseTitle: string;
  code: string;
  userId?: string;
  email?: string;
  issuedAt: string;
}

export async function getCert(id: string): Promise<CertRecord | null> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.cert(id));
    return raw ? (JSON.parse(raw) as CertRecord) : null;
  }
  const all = readJson<Record<string, CertRecord>>("certs.json", {});
  return all[id] ?? null;
}

export async function setCert(rec: CertRecord): Promise<void> {
  if (kvEnabled()) {
    await kvPost(["SET", K.cert(rec.id)], JSON.stringify(rec));
    return;
  }
  const all = readJson<Record<string, CertRecord>>("certs.json", {});
  all[rec.id] = rec;
  writeJson("certs.json", all);
}

/* ----------------------- pending signups --------------------------- */

export interface PendingSignup {
  email: string;
  name: string;
  salt: string;
  hash: string;
  code?: string; // 6-digit email verification code
  ref?: string; // referral code captured at signup
}

const PENDING_TTL_S = 86400; // 24h to click the verification link

export async function setPendingSignup(
  token: string,
  data: PendingSignup
): Promise<void> {
  if (kvEnabled()) {
    await kvPost([
      "SET",
      K.pendingSignup(token),
      JSON.stringify(data),
      "EX",
      String(PENDING_TTL_S),
    ]);
    await kvPost([
      "SET",
      K.pendingEmail(data.email),
      token,
      "EX",
      String(PENDING_TTL_S),
    ]);
    return;
  }
  const all = readJson<Record<string, PendingSignup & { exp: number }>>(
    "pending-signups.json",
    {}
  );
  all[token] = { ...data, exp: Date.now() + PENDING_TTL_S * 1000 };
  writeJson("pending-signups.json", all);
}

export async function getPendingSignup(
  token: string
): Promise<PendingSignup | null> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.pendingSignup(token));
    return raw ? (JSON.parse(raw) as PendingSignup) : null;
  }
  const all = readJson<Record<string, PendingSignup & { exp: number }>>(
    "pending-signups.json",
    {}
  );
  const p = all[token];
  if (!p || p.exp < Date.now()) return null;
  const { exp: _exp, ...rest } = p;
  return rest;
}

export async function getPendingTokenByEmail(
  email: string
): Promise<string | null> {
  if (kvEnabled()) {
    return kvGet<string>("GET", K.pendingEmail(email));
  }
  const all = readJson<Record<string, PendingSignup & { exp: number }>>(
    "pending-signups.json",
    {}
  );
  const now = Date.now();
  for (const [t, p] of Object.entries(all)) {
    if (p.email === email.toLowerCase() && p.exp > now) return t;
  }
  return null;
}

export async function deletePendingSignup(token: string): Promise<void> {
  // find email first so the index key can be removed too
  const p = await getPendingSignup(token);
  if (kvEnabled()) {
    await kvPost(["DEL", K.pendingSignup(token)]);
    if (p) await kvPost(["DEL", K.pendingEmail(p.email)]);
    return;
  }
  const all = readJson<Record<string, PendingSignup & { exp: number }>>(
    "pending-signups.json",
    {}
  );
  delete all[token];
  writeJson("pending-signups.json", all);
}

/* --------------------------- traffic PV ---------------------------- */

export interface TrafficStats {
  total: number;
  pages: [string, number][];
  referrers: [string, number][];
  campaigns: [string, number][];
  countries: [string, number][];
  devices: [string, number][];
}

function pvKey(date: string) {
  return `aml:pv:${date}`;
}

/** Upstash REST HGETALL returns a flat [field, value, field, value…] array —
 *  normalise it (and plain objects, for safety) into a string record. */
function hgetallToRecord(raw: unknown): Record<string, string> {
  if (Array.isArray(raw)) {
    const out: Record<string, string> = {};
    for (let i = 0; i + 1 < raw.length; i += 2) {
      out[String(raw[i])] = String(raw[i + 1]);
    }
    return out;
  }
  return (raw ?? {}) as Record<string, string>;
}

/** Record one page view. Fields: page|path, ref|host, utm|src|med|cmp,
 *  geo|CC, dev|mobile|desktop|bot-ish. */
export async function recordPageView(fields: string[]): Promise<void> {
  const date = new Date().toISOString().slice(0, 10);
  if (kvEnabled()) {
    for (const f of fields) {
      await kvPost(["HINCRBY", pvKey(date), f, "1"]);
    }
    return;
  }
  const file = `pv-${date}.json`;
  const all = readJson<Record<string, number>>(file, {});
  for (const f of fields) all[f] = (all[f] ?? 0) + 1;
  writeJson(file, all);
}

function topFields(map: Map<string, number>, prefix: string, n = 10): [string, number][] {
  return [...map.entries()]
    .filter(([k]) => k.startsWith(prefix))
    .map(([k, v]) => [k.slice(prefix.length), v] as [string, number])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}

export async function getTrafficStats(days = 30): Promise<TrafficStats> {
  const acc = {
    page: new Map<string, number>(),
    ref: new Map<string, number>(),
    utm: new Map<string, number>(),
    geo: new Map<string, number>(),
    dev: new Map<string, number>(),
  };
  let total = 0;

  const merge = (fields: Record<string, number>) => {
    for (const [f, c] of Object.entries(fields)) {
      const [dim, ...rest] = f.split("|");
      // one view writes several fields (page/ref/dev/…) — count views once
      if (dim === "page") total += c;
      const key = rest.join("|");
      const m =
        dim === "page" ? acc.page :
        dim === "ref" ? acc.ref :
        dim === "utm" ? acc.utm :
        dim === "geo" ? acc.geo : acc.dev;
      m.set(key, (m.get(key) ?? 0) + c);
    }
  };

  const today = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    if (kvEnabled()) {
      const h = await kvGet<unknown>("HGETALL", pvKey(date));
      if (h) {
        const rec: Record<string, number> = {};
        for (const [k, v] of Object.entries(hgetallToRecord(h))) {
          rec[k] = parseInt(v, 10) || 0;
        }
        merge(rec);
      }
    } else {
      const h = readJson<Record<string, number>>(`pv-${date}.json`, {});
      merge(h);
    }
  }

  // drop dev/preview noise recorded before ingest filtering existed
  const isNoiseRef = (k: string) =>
    k === "localhost" ||
    k.endsWith(".localhost") ||
    k.endsWith(".netlify.app") ||
    /^\d+\.\d+\.\d+\.\d+$/.test(k);
  const referrers = topFields(acc.ref, "").filter(([k]) => !isNoiseRef(k));

  return {
    total,
    pages: topFields(acc.page, ""),
    referrers,
    campaigns: topFields(acc.utm, ""),
    countries: topFields(acc.geo, ""),
    devices: topFields(acc.dev, ""),
  };
}

/* ----------------------------- plans ------------------------------- */

/** Set a user's plan ("pro" | "team"). No-op if user missing. */
export async function setUserPlan(
  userId: string,
  plan: "pro" | "team"
): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  const updated = { ...user, plan };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return true;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return false;
  users[i] = updated;
  writeJson("users.json", users);
  return true;
}

/** Activate a paid Team plan: plan + purchased seat count + 1-year access. */
export async function setTeamPurchase(
  userId: string,
  seats: number
): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  const until = new Date(Date.now() + 365 * 864e5).toISOString();
  const updated: User = {
    ...user,
    plan: "team",
    teamSeats: Math.max(1, Math.floor(seats)),
    proUntil: until,
  };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return true;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return false;
  users[i] = updated;
  writeJson("users.json", users);
  return true;
}

/** Strip an account's promo discount (used when a first-cycle-only sub ends). */
export async function clearUserDiscount(userId: string): Promise<void> {
  const user = await getUserById(userId);
  if (!user || (user.discountPct === undefined && !user.discountCode)) return;
  const updated: User = { ...user, discountPct: undefined, discountCode: undefined };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i >= 0) {
    users[i] = updated;
    writeJson("users.json", users);
  }
}

/** Record a sign-in: bumps counters and keeps the last 10 login timestamps. */
export async function touchLogin(userId: string): Promise<void> {
  const user = await getUserById(userId);
  if (!user) return;
  const now = new Date().toISOString();
  const updated: User = {
    ...user,
    lastLoginAt: now,
    loginCount: (user.loginCount ?? 0) + 1,
    loginHistory: [now, ...(user.loginHistory ?? [])].slice(0, 10),
  };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return;
  users[i] = updated;
  writeJson("users.json", users);
}

/** Set Pro with a hard access-expiry (subscription current period end). */
export async function setProUntil(
  userId: string,
  untilIso: string
): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  const updated: User = { ...user, plan: "pro", proUntil: untilIso };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return true;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return false;
  users[i] = updated;
  writeJson("users.json", users);
  return true;
}

/** Extend Pro access by N days — stacks on top of any existing proUntil,
 *  so rewards add time rather than overwrite a paid subscription. */
export async function grantProDays(
  userId: string,
  days: number
): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  const base = Math.max(
    Date.now(),
    user.proUntil ? Date.parse(user.proUntil) : 0
  );
  return setProUntil(userId, new Date(base + days * 864e5).toISOString());
}

/** Grant Mock Pass access until an ISO timestamp (one-time 30-day unlock). */
export async function setMockUntil(
  userId: string,
  untilIso: string
): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  const updated: User = { ...user, mockUntil: untilIso };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return true;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return false;
  users[i] = updated;
  writeJson("users.json", users);
  return true;
}

/** Full revocation: clears plan AND any proUntil window (refunds, chargebacks). */
export async function revokeUserAccess(userId: string): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  const { plan: _plan, proUntil: _until, mockUntil: _mock, ...rest } = user;
  const updated = { ...rest, proUntil: new Date(0).toISOString() } as User;
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return true;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return false;
  users[i] = updated;
  writeJson("users.json", users);
  return true;
}

/** Revoke Pro/Team (subscription halted or cancelled past period). */
export async function clearUserPlan(userId: string): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  const { plan: _plan, ...rest } = user;
  const updated = rest as User;
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return true;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return false;
  users[i] = updated;
  writeJson("users.json", users);
  return true;
}

/** Permanently delete a user and their progress (admin action). */
export async function deleteUser(userId: string): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  if (kvEnabled()) {
    await kvPost(["DEL", K.user(userId)]);
    await kvPost(["DEL", K.progress(userId)]);
    await kvPost(["DEL", K.emailIdx(user.email)]);
    await kvPost(["SREM", K.users, userId]);
    return true;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return false;
  users.splice(i, 1);
  writeJson("users.json", users);
  const all = readJson<ProgressStore>("progress.json", {});
  delete all[userId];
  writeJson("progress.json", all);
  return true;
}

/** Cached Razorpay plan ids, keyed by billing period. */
export async function getStoredPlanId(period: string): Promise<string | null> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.rzpPlans);
    try {
      return (JSON.parse(raw ?? "{}") as Record<string, string>)[period] ?? null;
    } catch {
      return null;
    }
  }
  const doc = readJson<Record<string, string>>("razorpay-plans.json", {});
  return doc[period] ?? null;
}

export async function storePlanId(period: string, planId: string): Promise<void> {
  let doc: Record<string, string> = {};
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.rzpPlans);
    try {
      doc = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      doc = {};
    }
  } else {
    doc = readJson<Record<string, string>>("razorpay-plans.json", {});
  }
  doc[period] = planId;
  if (kvEnabled()) {
    await kvPost(["SET", K.rzpPlans], JSON.stringify(doc));
  } else {
    writeJson("razorpay-plans.json", doc);
  }
}

/** Update a user's display name. Returns the updated user or null. */
export async function updateUserName(
  userId: string,
  name: string
): Promise<User | null> {
  const trimmed = name.trim().slice(0, 60);
  if (!trimmed) return null;
  const user = await getUserById(userId);
  if (!user) return null;
  const updated = { ...user, name: trimmed };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return updated;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return null;
  users[i] = updated;
  writeJson("users.json", users);
  return updated;
}

/**
 * Atomically consume a one-time Pro code. Returns true only on first use.
 * Codes are added out-of-band (admin script / manual SADD).
 */
export async function consumeProCode(code: string): Promise<boolean> {
  const c = code.trim().toUpperCase();
  if (!/^PRO-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(c)) return false;
  if (kvEnabled()) {
    // SREM is atomic — returns the count removed, so concurrent redeems
    // can't both succeed (SISMEMBER+SREM would race).
    const removed = await kvPost<number>(["SREM", K.procodes, c]);
    return (removed ?? 0) > 0;
  }
  const codes = readJson<string[]>("procodes.json", []);
  const i = codes.indexOf(c);
  if (i < 0) return false;
  codes.splice(i, 1);
  writeJson("procodes.json", codes);
  return true;
}

/* ----------------------------- teams ------------------------------- */

export interface TeamAssignment {
  id: string;
  title: string;
  href: string; // practice target, e.g. /tm-console
  note?: string;
  dueDate?: string; // ISO date
  createdBy: string;
  createdAt: string;
  /** userId -> ISO completion timestamp (self-reported by member) */
  completions: Record<string, string>;
}

export interface TeamRecord {
  id: string;
  name: string;
  code: string;
  createdBy: string;
  createdAt: string;
  members: string[]; // user ids
  /** max members; undefined = unlimited */
  seatLimit?: number;
  assignments?: TeamAssignment[];
}

const TEAM_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function genTeamCode(): string {
  let s = "";
  for (let i = 0; i < 6; i++)
    s += TEAM_CODE_ALPHABET[crypto.randomInt(TEAM_CODE_ALPHABET.length)];
  return s;
}

export async function getTeams(): Promise<TeamRecord[]> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.teams);
    return raw ? (JSON.parse(raw) as TeamRecord[]) : [];
  }
  return readJson<TeamRecord[]>("teams.json", []);
}

export async function saveTeams(teams: TeamRecord[]): Promise<void> {
  if (kvEnabled()) {
    await kvPost(["SET", K.teams], JSON.stringify(teams));
    return;
  }
  writeJson("teams.json", teams);
}

/* ---------------------- daily challenge board ---------------------- */

export interface ChallengeEntry {
  key: string; // "u:<userId>" or "a:<anonId>"
  name: string;
  score: number;
  ts: string; // ISO time the best score was achieved
}

function sortBoard(board: ChallengeEntry[]): ChallengeEntry[] {
  return [...board].sort(
    (a, b) => b.score - a.score || a.ts.localeCompare(b.ts)
  );
}

export async function getChallengeBoard(
  day: string
): Promise<ChallengeEntry[]> {
  let board: ChallengeEntry[] = [];
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.challenge(day));
    try {
      // tolerate legacy double-encoded values written before the kvPost fix
      let v: unknown = raw ? JSON.parse(raw) : [];
      if (typeof v === "string") v = JSON.parse(v);
      if (Array.isArray(v)) board = v as ChallengeEntry[];
    } catch {
      board = [];
    }
  } else {
    board = readJson<Record<string, ChallengeEntry[]>>("challenge.json", {})[
      day
    ] ?? [];
  }
  return sortBoard(board);
}

/** Upsert by player key — keeps the best score, earliest timestamp wins ties. */
export async function submitChallenge(
  day: string,
  entry: ChallengeEntry
): Promise<{ board: ChallengeEntry[]; rank: number }> {
  const board = await getChallengeBoard(day);
  const i = board.findIndex((e) => e.key === entry.key);
  if (i >= 0) {
    if (entry.score > board[i].score) board[i] = { ...entry };
  } else {
    board.push(entry);
  }
  const sorted = sortBoard(board);
  if (kvEnabled()) {
    await kvPost(["SET", K.challenge(day)], JSON.stringify(sorted));
  } else {
    const all = readJson<Record<string, ChallengeEntry[]>>(
      "challenge.json",
      {}
    );
    all[day] = sorted;
    writeJson("challenge.json", all);
  }
  const rank = sorted.findIndex((e) => e.key === entry.key) + 1;
  return { board: sorted, rank };
}

/* ------------------------- quiz result stats ----------------------- */

export interface QuizStatEntry {
  c: number; // correct
  w: number; // wrong
  s?: string; // section label
  course?: string;
}
export type QuizStats = Record<string, QuizStatEntry>;

export async function getQuizStats(userId: string): Promise<QuizStats> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.quizstats(userId));
    return raw ? (JSON.parse(raw) as QuizStats) : {};
  }
  return readJson<Record<string, QuizStats>>("quizstats.json", {})[userId] ?? {};
}

export async function recordQuizStats(
  userId: string,
  items: { key: string; ok: boolean; section?: string; course?: string }[]
): Promise<void> {
  if (!items.length) return;
  const cur = await getQuizStats(userId);
  for (const it of items) {
    const e = cur[it.key] ?? { c: 0, w: 0 };
    if (it.ok) e.c += 1;
    else e.w += 1;
    if (it.section) e.s = it.section;
    if (it.course) e.course = it.course;
    cur[it.key] = e;
  }
  if (kvEnabled()) {
    await kvPost(["SET", K.quizstats(userId)], JSON.stringify(cur));
    return;
  }
  const all = readJson<Record<string, QuizStats>>("quizstats.json", {});
  all[userId] = cur;
  writeJson("quizstats.json", all);
}

/* ------------------------- user feedback --------------------------- */

export interface FeedbackEntry {
  id: string;
  name: string;
  email: string;
  message: string;
  category?: string;
  page?: string;
  userId?: string;
  /** compressed screenshot data-URL (client-side, ≤ ~300KB) */
  screenshot?: string;
  ts: string;
  status: "new" | "read" | "resolved";
}

export async function getFeedback(): Promise<FeedbackEntry[]> {
  let list: FeedbackEntry[] = [];
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.feedback);
    try {
      list = raw ? (JSON.parse(raw) as FeedbackEntry[]) : [];
    } catch {
      list = [];
    }
  } else {
    list = readJson<FeedbackEntry[]>("feedback.json", []);
  }
  return [...list].sort((a, b) => b.ts.localeCompare(a.ts));
}

export async function addFeedback(
  entry: Omit<FeedbackEntry, "id" | "ts" | "status">
): Promise<FeedbackEntry> {
  const full: FeedbackEntry = {
    ...entry,
    id: crypto.randomUUID(),
    ts: new Date().toISOString(),
    status: "new",
  };
  const list = await getFeedback();
  list.unshift(full);
  if (kvEnabled()) {
    await kvPost(["SET", K.feedback], JSON.stringify(list.slice(0, 500)));
  } else {
    writeJson("feedback.json", list.slice(0, 500));
  }
  return full;
}

/* ---------------------- admin → learner messages -------------------- */

export interface SiteMessage {
  id: string;
  /** which user segment sees it: everyone, paid plans, or free accounts */
  audience: "all" | "pro" | "free";
  subject: string;
  body: string;
  link?: string;
  ts: string;
  /** user ids who have opened the inbox since it was sent */
  readBy: string[];
}

export async function getSiteMessages(): Promise<SiteMessage[]> {
  let list: SiteMessage[] = [];
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.messages);
    try {
      list = raw ? (JSON.parse(raw) as SiteMessage[]) : [];
    } catch {
      list = [];
    }
  } else {
    list = readJson<SiteMessage[]>("messages.json", []);
  }
  return [...list].sort((a, b) => b.ts.localeCompare(a.ts));
}

export async function addSiteMessage(
  msg: Omit<SiteMessage, "id" | "ts" | "readBy">
): Promise<SiteMessage> {
  const full: SiteMessage = {
    ...msg,
    id: crypto.randomUUID(),
    ts: new Date().toISOString(),
    readBy: [],
  };
  const list = await getSiteMessages();
  list.unshift(full);
  if (kvEnabled()) {
    await kvPost(["SET", K.messages], JSON.stringify(list.slice(0, 200)));
  } else {
    writeJson("messages.json", list.slice(0, 200));
  }
  return full;
}

/** Does this message target the given user? */
export function messageTargetsUser(msg: SiteMessage, user: User): boolean {
  if (msg.audience === "all") return true;
  const paid = user.plan === "pro" || user.plan === "team";
  return msg.audience === "pro" ? paid : !paid;
}

export async function markMessageRead(id: string, userId: string): Promise<void> {
  const list = await getSiteMessages();
  const m = list.find((x) => x.id === id);
  if (!m || m.readBy.includes(userId)) return;
  m.readBy.push(userId);
  if (kvEnabled()) {
    await kvPost(["SET", K.messages], JSON.stringify(list.slice(0, 200)));
  } else {
    writeJson("messages.json", list.slice(0, 200));
  }
}

/* ------------------------- pro redemptions ------------------------- */

export interface RedemptionRecord {
  code: string;
  userId: string;
  email: string;
  ts: string;
}

export async function getRedemptions(): Promise<RedemptionRecord[]> {
  let list: RedemptionRecord[] = [];
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.redemptions);
    try {
      list = raw ? (JSON.parse(raw) as RedemptionRecord[]) : [];
    } catch {
      list = [];
    }
  } else {
    list = readJson<RedemptionRecord[]>("redemptions.json", []);
  }
  return [...list].sort((a, b) => b.ts.localeCompare(a.ts));
}

export async function recordRedemption(rec: RedemptionRecord): Promise<void> {
  const list = await getRedemptions();
  list.unshift(rec);
  if (kvEnabled()) {
    await kvPost(["SET", K.redemptions], JSON.stringify(list.slice(0, 500)));
  } else {
    writeJson("redemptions.json", list.slice(0, 500));
  }
}

/* --------------------------- site flags ---------------------------- */

export interface SiteFlags {
  /** nav/footer hrefs hidden from public pages (e.g. "/sql") */
  hiddenPaths: string[];
  /** course slugs force-featured on the homepage */
  featuredCourses: string[];
  /** course slugs hidden from the /courses catalog */
  hiddenCourses: string[];
  /** courseSlugs pinned to the top of homepage featured reads */
  pinnedReads: string[];
  /** site-wide announcement banner */
  announcement?: { text: string; href?: string; active: boolean } | null;
  /** founding-member promo: first `limit` signups get `discountPct`% off */
  foundingPromo?: { active: boolean; limit: number; discountPct: number } | null;
  /** referral promo: both referrer and referee get `discountPct`% off
   *  (first billing cycle only); `endsAt` makes it a launch-window offer */
  referralPromo?: { active: boolean; discountPct: number; endsAt?: string } | null;
}

const EMPTY_FLAGS: SiteFlags = {
  hiddenPaths: [],
  featuredCourses: [],
  hiddenCourses: [],
  pinnedReads: [],
  announcement: null,
  foundingPromo: null,
  referralPromo: null,
};

export async function getSiteFlags(): Promise<SiteFlags> {
  let f: SiteFlags = { ...EMPTY_FLAGS };
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.siteFlags);
    try {
      f = { ...EMPTY_FLAGS, ...(raw ? (JSON.parse(raw) as SiteFlags) : {}) };
    } catch {
      /* keep defaults */
    }
  } else {
    f = { ...EMPTY_FLAGS, ...readJson<Partial<SiteFlags>>("site-flags.json", {}) };
  }
  return {
    hiddenPaths: f.hiddenPaths ?? [],
    featuredCourses: f.featuredCourses ?? [],
    hiddenCourses: f.hiddenCourses ?? [],
    pinnedReads: f.pinnedReads ?? [],
    announcement: f.announcement ?? null,
    foundingPromo: f.foundingPromo ?? null,
    referralPromo: f.referralPromo ?? null,
  };
}

/** 1-based signup ordinal — used for founding-member promos. */
export async function getUserOrdinal(userId: string): Promise<number> {
  const users = await getUsers();
  const sorted = [...users].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return sorted.findIndex((u) => u.id === userId) + 1;
}

/** Founding-member check: user signed up within the promo's first `limit`
 *  accounts AND the promo is currently active. */
export async function foundingDiscountPct(userId: string): Promise<number> {
  const flags = await getSiteFlags();
  const fp = flags.foundingPromo;
  if (!fp?.active || fp.limit <= 0) return 0;
  const ord = await getUserOrdinal(userId);
  return ord > 0 && ord <= fp.limit ? fp.discountPct : 0;
}

/* --------------------------- referrals ----------------------------- */

/** Stable per-user referral code derived from the account id — no storage
 *  needed, survives renames, and can't be squatted on. */
export function referralCodeFor(user: Pick<User, "id">): string {
  return `REF-${user.id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

export function normalizeReferralCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const c = raw.trim().toUpperCase();
  return /^REF-[A-Z0-9]{8}$/.test(c) ? c : null;
}

async function getUserByReferralCode(code: string): Promise<User | undefined> {
  const users = await getUsers();
  return users.find((u) => referralCodeFor(u) === code);
}

/** Merge a patch into a stored user record (kv + file fallback). */
async function patchUser(userId: string, patch: Partial<User>): Promise<User | null> {
  const user = await getUserById(userId);
  if (!user) return null;
  const updated = { ...user, ...patch };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return updated;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return null;
  users[i] = updated;
  writeJson("users.json", users);
  return updated;
}

/** Attribute a new signup to a referrer. When the referral promo is active,
 *  BOTH sides get `discountPct`% off their next checkout (account-level
 *  discount, same semantics as the milestone offer). Safe to call with bad
 *  codes — silently no-ops. */
export async function attributeReferral(
  userId: string,
  rawCode: string | null | undefined
): Promise<{ ok: boolean; pct?: number }> {
  const code = normalizeReferralCode(rawCode);
  if (!code) return { ok: false };
  const flags = await getSiteFlags();
  const promo = flags.referralPromo;
  if (!promo?.active || promo.discountPct <= 0) return { ok: false };
  if (promo.endsAt && Date.parse(promo.endsAt) < Date.now()) return { ok: false };

  const [user, referrer] = await Promise.all([
    getUserById(userId),
    getUserByReferralCode(code),
  ]);
  if (!user || !referrer) return { ok: false };
  if (referrer.id === user.id || user.referredBy) return { ok: false };

  const pct = promo.discountPct;
  // First-cycle-only: REF<pct> is a real discount code so checkout applies
  // the discount to one billing cycle, then clearUserDiscount wipes it.
  const refCode = `REF${pct}`;
  if (!(await getDiscountByCode(refCode))) {
    await addDiscountCodes({
      count: 1,
      pct,
      fixedCode: refCode,
      firstCycleOnly: true,
      perUserMax: 1,
      note: "Referral program — both sides",
    });
  }
  const grant = (u: User): Partial<User> => ({
    discountPct: Math.max(u.discountPct ?? 0, pct),
    discountCode:
      pct >= (u.discountPct ?? 0) ? refCode : u.discountCode,
  });
  await patchUser(user.id, { ...grant(user), referredBy: referrer.id });
  await patchUser(referrer.id, {
    ...grant(referrer),
    referralCount: (referrer.referralCount ?? 0) + 1,
  });

  // Notify both sides — email + web push. Dynamic imports avoid a
  // db -> push/email module cycle (push.ts already imports this file).
  try {
    const [{ sendEmail }, { sendPush }] = await Promise.all([
      import("@/lib/email"),
      import("@/lib/push"),
    ]);
    const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
    const refName = referrer.name?.split(" ")[0] || "A friend";
    const rewardHtml = (who: string) =>
      `<div style="font-family:system-ui,sans-serif;max-width:520px">
        <h2 style="margin:0 0 12px">🎁 Referral reward unlocked</h2>
        <p>${who}</p>
        <p><strong>${pct}% off your first Pro cycle</strong> is now active on your account — it applies automatically at checkout, no code needed.</p>
        <p style="margin:20px 0"><a href="${SITE}/pricing" style="background:#10b981;color:#052e1b;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:700">Claim Pro →</a></p>
        <p style="font-size:12px;color:#888">Code ${refCode} is also on your account as a backup. The discount covers the first billing cycle only.</p>
      </div>`;
    sendEmail({
      to: user.email,
      subject: `Your invite reward is live — ${pct}% off Pro`,
      html: rewardHtml(
        `<strong>${refName}</strong> just joined AML/KYC Wiki using your invite — and your reward landed too.`
      ),
    }).catch(() => {});
    sendEmail({
      to: referrer.email,
      subject: `${user.name?.split(" ")[0] || "Someone"} joined via your invite — ${pct}% off unlocked`,
      html: rewardHtml(
        `Great news — <strong>${user.name?.split(" ")[0] || "someone"}</strong> signed up with your referral link.`
      ),
    }).catch(() => {});
    sendPush(
      {
        title: "Referral reward unlocked 🎁",
        body: `${pct}% off your first Pro cycle is active — share your link to earn more.`,
        url: "/profile",
        tag: `ref-${user.id.slice(0, 8)}`,
      },
      { userIds: new Set([user.id, referrer.id]) }
    ).catch(() => {});
  } catch {
    /* notifications are best-effort */
  }
  return { ok: true, pct };
}

/* --------------------- social share submissions ------------------- */

export interface ShareSubmission {
  id: string;
  userId: string;
  email: string;
  platform: string;
  url: string;
  note?: string;
  /** set when the submission is a Quest Matrix entry, not a plain share */
  questId?: string;
  ts: string;
  status: "pending" | "approved" | "rejected";
  rewardCode?: string;
}

export async function getShareSubmissions(): Promise<ShareSubmission[]> {
  let list: ShareSubmission[] = [];
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.shares);
    try {
      list = raw ? (JSON.parse(raw) as ShareSubmission[]) : [];
    } catch {
      list = [];
    }
  } else {
    list = readJson<ShareSubmission[]>("shares.json", []);
  }
  return [...list].sort((a, b) => b.ts.localeCompare(a.ts));
}

export async function addShareSubmission(
  entry: Omit<ShareSubmission, "id" | "ts" | "status">
): Promise<ShareSubmission> {
  const full: ShareSubmission = {
    ...entry,
    id: crypto.randomUUID(),
    ts: new Date().toISOString(),
    status: "pending",
  };
  const list = await getShareSubmissions();
  list.unshift(full);
  if (kvEnabled()) {
    await kvPost(["SET", K.shares], JSON.stringify(list.slice(0, 500)));
  } else {
    writeJson("shares.json", list.slice(0, 500));
  }
  return full;
}

export async function setShareSubmissionStatus(
  id: string,
  status: "approved" | "rejected",
  rewardCode?: string
): Promise<boolean> {
  const list = await getShareSubmissions();
  const i = list.findIndex((s) => s.id === id);
  if (i < 0) return false;
  list[i] = { ...list[i], status, rewardCode };
  if (kvEnabled()) {
    await kvPost(["SET", K.shares], JSON.stringify(list));
  } else {
    writeJson("shares.json", list);
  }
  return true;
}

export async function setSiteFlags(flags: SiteFlags): Promise<void> {
  if (kvEnabled()) {
    await kvPost(["SET", K.siteFlags], JSON.stringify(flags));
  } else {
    writeJson("site-flags.json", flags);
  }
}

/* ---------------------------- pro codes ---------------------------- */

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export async function getProCodes(): Promise<string[]> {
  if (kvEnabled()) {
    const members = await kvGet<string[]>("SMEMBERS", K.procodes);
    return Array.isArray(members) ? members.sort() : [];
  }
  return readJson<string[]>("procodes.json", []).sort();
}

export async function addProCodes(codes: string[]): Promise<string[]> {
  const fresh = codes.map((c) => c.trim().toUpperCase()).filter((c) => /^PRO-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(c));
  if (kvEnabled()) {
    for (const c of fresh) await kvPost(["SADD", K.procodes, c]);
  } else {
    const existing = readJson<string[]>("procodes.json", []);
    writeJson("procodes.json", [...new Set([...existing, ...fresh])]);
  }
  return fresh;
}

/** All feedback entries are already sorted newest-first by getFeedback. */
export async function setFeedbackStatus(
  id: string,
  status: FeedbackEntry["status"]
): Promise<boolean> {
  const list = await getFeedback();
  const i = list.findIndex((f) => f.id === id);
  if (i < 0) return false;
  list[i] = { ...list[i], status };
  if (kvEnabled()) {
    await kvPost(["SET", K.feedback], JSON.stringify(list.slice(0, 500)));
  } else {
    writeJson("feedback.json", list.slice(0, 500));
  }
  return true;
}

/* ------------------------- payments ------------------------------ */

export interface PaymentRecord {
  /** Razorpay order id — upsert key (subscription charges reuse order ids) */
  orderId: string;
  paymentId?: string;
  subscriptionId?: string;
  kind?: "one_time" | "subscription";
  userId?: string;
  email: string;
  /** rupees */
  amountInr: number;
  plan: string;
  status: "created" | "paid" | "failed" | "expired" | "refunded";
  source: "checkout" | "webhook";
  /** e.g. "milestone-50" when a coverage discount was applied */
  discount?: string;
  ts: string;
  paidAt?: string;
}

async function getAllPayments(): Promise<PaymentRecord[]> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.payments);
    try {
      return raw ? (JSON.parse(raw) as PaymentRecord[]) : [];
    } catch {
      return [];
    }
  }
  return readJson<PaymentRecord[]>("payments.json", []);
}

export async function getPayments(userId: string): Promise<PaymentRecord[]> {
  const list = await getAllPayments();
  return list
    .filter((p) => p.userId === userId)
    .sort((a, b) => (b.paidAt ?? b.ts).localeCompare(a.paidAt ?? a.ts));
}

/** All payment records, newest first — admin view. */
export async function getAllPaymentRecords(): Promise<PaymentRecord[]> {
  const list = await getAllPayments();
  return [...list].sort((a, b) => (b.paidAt ?? b.ts).localeCompare(a.paidAt ?? a.ts));
}

/** Find a payment record by Razorpay payment id (refund/dispute lookups). */
export async function findPaymentByPaymentId(
  paymentId: string
): Promise<PaymentRecord | undefined> {
  const list = await getAllPayments();
  return list.find((p) => p.paymentId === paymentId);
}

/** Test/QA payment records — excluded from admin revenue. Matches disposable
 *  domains (example.*), the internal aml-kyc-wiki mailbox and test local-parts. */
export function isTestPayment(p: Pick<PaymentRecord, "email">): boolean {
  const email = p.email.toLowerCase();
  const [local, domain] = email.split("@");
  return (
    /(^|\.)example\.(com|org|net|edu)$/.test(domain ?? "") ||
    domain === "aml-kyc-wiki" ||
    /^(test|devin\.test|qa)[._+-]/.test(local ?? "") ||
    local === "test"
  );
}

/** Insert or update a payment by orderId (pending → paid, webhook dedupe). */
export async function upsertPayment(rec: PaymentRecord): Promise<void> {
  const list = await getAllPayments();
  const i = list.findIndex((p) => p.orderId === rec.orderId);
  if (i >= 0) {
    list[i] = { ...list[i], ...rec };
  } else {
    list.unshift(rec);
  }
  const capped = list.slice(0, 500);
  if (kvEnabled()) {
    await kvPost(["SET", K.payments], JSON.stringify(capped));
  } else {
    writeJson("payments.json", capped);
  }
}

/* --------------------- live engagement helpers --------------------- */

/** Live read count for a course: course-level + all chapter views. */
export async function getCourseReads(slug: string): Promise<number> {
  const stats = await getAllStats();
  const nums = new Set(listChapters(slug).map((c) => c.num));
  let total = stats[`course:${slug}`] ?? 0;
  for (const n of nums) total += stats[`chapter:${slug}/${n}`] ?? 0;
  return total;
}

/** Distinct users who completed at least one chapter of a course. */
export async function getCourseCompletions(slug: string): Promise<number> {
  const progress = await getAllProgress();
  const prefix = `done:${slug}/`;
  return Object.values(progress).filter((p) =>
    Object.keys(p).some((k) => k.startsWith(prefix))
  ).length;
}

/* ---------------------- discount codes ---------------------------- */

export interface DiscountCode {
  code: string;
  /** percent off subscription checkout, e.g. 50 */
  pct: number;
  maxUses?: number;
  uses: number;
  /** max redemptions per user account (default 1) */
  perUserMax?: number;
  /** discount applies to the first billing cycle only, then clears */
  firstCycleOnly?: boolean;
  expiresAt?: string;
  note?: string;
  createdAt: string;
}

const K_DISCOUNTS = "aml:discounts"; // JSON doc: DiscountCode[]

async function getAllDiscounts(): Promise<DiscountCode[]> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K_DISCOUNTS);
    try {
      return raw ? (JSON.parse(raw) as DiscountCode[]) : [];
    } catch {
      return [];
    }
  }
  return readJson<DiscountCode[]>("discounts.json", []);
}

async function writeDiscounts(list: DiscountCode[]): Promise<void> {
  if (kvEnabled()) {
    await kvPost(["SET", K_DISCOUNTS], JSON.stringify(list.slice(0, 500)));
  } else {
    writeJson("discounts.json", list.slice(0, 500));
  }
}

export async function getDiscountCodes(): Promise<DiscountCode[]> {
  return getAllDiscounts();
}

export async function getDiscountByCode(code: string): Promise<DiscountCode | null> {
  const c = code.trim().toUpperCase();
  return (await getAllDiscounts()).find((d) => d.code === c) ?? campaignDiscount(c);
}

/**
 * Built-in campaign codes — window-bound, first-cycle-only, no DB row needed.
 * DB codes take precedence, so an admin can always override one of these.
 */
const CAMPAIGN_CODES: Record<
  string,
  { pct: number; firstCycleOnly: boolean; expiresAt: string; note: string }
> = {
  // Product Hunt launch offer — shown as the PH promo badge.
  PH50: {
    pct: 50,
    firstCycleOnly: true,
    expiresAt: "2026-12-23T23:59:59.000Z",
    note: "Product Hunt launch offer",
  },
  // Launch push-broadcast codes — first cycle only, launch window.
  LAUNCH30: {
    pct: 30,
    firstCycleOnly: true,
    expiresAt: "2026-12-23T23:59:59.000Z",
    note: "Launch broadcast — 30% off first cycle",
  },
  YEAR20: {
    pct: 20,
    firstCycleOnly: true,
    expiresAt: "2026-12-23T23:59:59.000Z",
    note: "Yearly Pro push — 20% off first year",
  },
};

function campaignDiscount(code: string): DiscountCode | null {
  const c = CAMPAIGN_CODES[code.trim().toUpperCase()];
  if (!c) return null;
  return {
    code: code.trim().toUpperCase(),
    pct: c.pct,
    uses: 0,
    firstCycleOnly: c.firstCycleOnly,
    expiresAt: c.expiresAt,
    note: c.note,
    createdAt: c.expiresAt,
  };
}

function genDiscountCode(prefix: string): string {
  const seg = () =>
    Array.from({ length: 4 }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join("");
  return `${prefix}-${seg()}-${seg()}`;
}

export async function addDiscountCodes(opts: {
  count: number;
  pct: number;
  prefix?: string;
  /** pin the first code to this exact value (e.g. "DRIP20") */
  fixedCode?: string;
  maxUses?: number;
  perUserMax?: number;
  firstCycleOnly?: boolean;
  expiresAt?: string;
  note?: string;
}): Promise<DiscountCode[]> {
  const pct = Math.min(90, Math.max(1, Math.round(opts.pct)));
  const prefix = (opts.prefix || "SAVE").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) || "SAVE";
  const existing = await getAllDiscounts();
  const have = new Set(existing.map((d) => d.code));
  const now = new Date().toISOString();
  const fresh: DiscountCode[] = [];
  const fixed = opts.fixedCode?.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  for (let i = 0; i < Math.min(opts.count, 100); i++) {
    let code = i === 0 && fixed ? fixed : genDiscountCode(prefix);
    while (have.has(code)) code = genDiscountCode(prefix);
    have.add(code);
    fresh.push({
      code,
      pct,
      maxUses: opts.maxUses,
      perUserMax: opts.perUserMax,
      firstCycleOnly: opts.firstCycleOnly || undefined,
      uses: 0,
      expiresAt: opts.expiresAt,
      note: opts.note,
      createdAt: now,
    });
  }
  await writeDiscounts([...fresh, ...existing]);
  return fresh;
}

/** Validate a code and attach the discount to the user's account. */
export async function redeemDiscountCode(
  userId: string,
  rawCode: string
): Promise<{ ok: boolean; pct?: number; error?: string }> {
  const code = rawCode.trim().toUpperCase();
  const camp = CAMPAIGN_CODES[code] ?? null;
  const list = await getAllDiscounts();
  const i = camp ? -1 : list.findIndex((d) => d.code === code);
  const d = camp ? campaignDiscount(code) : i >= 0 ? list[i] : null;
  if (!d) return { ok: false, error: "Unknown discount code." };
  if (d.expiresAt && new Date(d.expiresAt).getTime() < Date.now()) {
    return { ok: false, error: "This code has expired." };
  }
  if (d.maxUses !== undefined && d.uses >= d.maxUses) {
    return { ok: false, error: "This code has reached its usage limit." };
  }
  const user = await getUserById(userId);
  const already = user?.redeemedDiscounts?.[code] ?? 0;
  const perUserMax = d.perUserMax ?? 1;
  if (already >= perUserMax) {
    return { ok: false, error: "You've already redeemed this code." };
  }
  if (i >= 0) {
    list[i] = { ...d, uses: d.uses + 1 };
    await writeDiscounts(list);
  }

  if (user) {
    const updated: User = {
      ...user,
      discountPct: Math.max(user.discountPct ?? 0, d.pct),
      discountCode:
        d.pct >= (user.discountPct ?? 0) ? d.code : user.discountCode,
      redeemedDiscounts: {
        ...(user.redeemedDiscounts ?? {}),
        [code]: already + 1,
      },
    };
    if (kvEnabled()) {
      await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    } else {
      const users = await getUsers();
      const ui = users.findIndex((u) => u.id === userId);
      if (ui >= 0) {
        users[ui] = updated;
        writeJson("users.json", users);
      }
    }
  }
  return { ok: true, pct: d.pct };
}

/** Remove a discount code (revokes unredeemed uses; attached users keep theirs). */
export async function deleteDiscountCode(code: string): Promise<boolean> {
  const list = await getAllDiscounts();
  const next = list.filter((d) => d.code !== code.trim().toUpperCase());
  if (next.length === list.length) return false;
  await writeDiscounts(next);
  return true;
}

/* --------------------------- rate limit ---------------------------- */

const rlMem = new Map<string, { count: number; reset: number }>();

/** Fixed-window rate limiter. KV-backed in prod, in-memory fallback locally. */
export async function hitRateLimit(
  key: string,
  limit: number,
  windowSec: number
): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  if (kvEnabled()) {
    const k = `aml:rl:${key}`;
    const n = (await kvPost<number>(["INCR", k])) ?? 0;
    if (n === 1) await kvPost(["EXPIRE", k, String(windowSec)]);
    if (n > limit) {
      const ttl = (await kvPost<number>(["TTL", k])) ?? windowSec;
      return { allowed: false, retryAfterSec: Math.max(1, ttl) };
    }
    return { allowed: true };
  }
  const now = Date.now();
  const e = rlMem.get(key);
  if (!e || e.reset < now) {
    rlMem.set(key, { count: 1, reset: now + windowSec * 1000 });
    return { allowed: true };
  }
  e.count += 1;
  if (e.count > limit) {
    return { allowed: false, retryAfterSec: Math.ceil((e.reset - now) / 1000) };
  }
  return { allowed: true };
}

/* ------------------------- password change ------------------------- */

export async function setUserPassword(
  userId: string,
  salt: string,
  hash: string
): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  const updated: User = { ...user, salt, hash, passwordSet: true };
  if (kvEnabled()) {
    await kvPost(["SET", K.user(userId)], JSON.stringify(updated));
    return true;
  }
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === userId);
  if (i < 0) return false;
  users[i] = updated;
  writeJson("users.json", users);
  return true;
}

/** Mark "created" payments older than maxAgeMs as expired (abandoned checkouts). */
export async function expireStalePayments(maxAgeMs = 24 * 3600e3): Promise<number> {
  const all = await getAllPayments();
  const cutoff = Date.now() - maxAgeMs;
  let n = 0;
  const next = all.map((p) => {
    if (p.status === "created" && Date.parse(p.ts) < cutoff) {
      n += 1;
      return { ...p, status: "expired" as const };
    }
    return p;
  });
  if (n > 0) {
    if (kvEnabled()) {
      await kvPost(["SET", K.payments], JSON.stringify(next.slice(0, 500)));
    } else {
      writeJson("payments.json", next.slice(0, 500));
    }
  }
  return n;
}

/* --------------------------- subscribers ---------------------------- */

export interface SubscriberRecord {
  email: string;
  source: string;
  ts: string;
}

export async function getSubscribers(): Promise<SubscriberRecord[]> {
  let list: SubscriberRecord[] = [];
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.subscribers);
    try {
      list = raw ? (JSON.parse(raw) as SubscriberRecord[]) : [];
    } catch {
      list = [];
    }
  } else {
    list = readJson<SubscriberRecord[]>("subscribers.json", []);
  }
  return list;
}

export async function addSubscriber(
  email: string,
  source: string
): Promise<"added" | "exists"> {
  const norm = email.trim().toLowerCase();
  const list = await getSubscribers();
  if (list.some((s) => s.email === norm)) return "exists";
  list.push({ email: norm, source, ts: new Date().toISOString() });
  if (kvEnabled()) {
    await kvPost(["SET", K.subscribers], JSON.stringify(list.slice(-2000)));
  } else {
    writeJson("subscribers.json", list.slice(-2000));
  }
  return "added";
}

/* ------------------------- push subscriptions ---------------------- */

export interface PushSubscriptionRecord {
  userId: string;
  endpoint: string;
  keys?: { p256dh?: string; auth?: string };
  ts: string;
}

const PUSH_CAP = 5000;

export async function getPushSubscriptions(): Promise<PushSubscriptionRecord[]> {
  let list: PushSubscriptionRecord[] = [];
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.pushsubs);
    try {
      list = raw ? (JSON.parse(raw) as PushSubscriptionRecord[]) : [];
    } catch {
      list = [];
    }
  } else {
    list = readJson<PushSubscriptionRecord[]>("pushsubs.json", []);
  }
  return list;
}

/** Upsert by endpoint — one record per browser subscription. */
export async function savePushSubscription(
  userId: string,
  sub: { endpoint: string; keys?: { p256dh?: string; auth?: string } }
): Promise<void> {
  const list = await getPushSubscriptions();
  const i = list.findIndex((s) => s.endpoint === sub.endpoint);
  const rec: PushSubscriptionRecord = {
    userId,
    endpoint: sub.endpoint,
    keys: sub.keys,
    ts: new Date().toISOString(),
  };
  if (i >= 0) list[i] = rec;
  else list.push(rec);
  const trimmed = list.slice(-PUSH_CAP);
  if (kvEnabled()) {
    await kvPost(["SET", K.pushsubs], JSON.stringify(trimmed));
  } else {
    writeJson("pushsubs.json", trimmed);
  }
}

export async function removePushSubscription(endpoint: string): Promise<void> {
  const list = await getPushSubscriptions();
  const next = list.filter((s) => s.endpoint !== endpoint);
  if (next.length === list.length) return;
  if (kvEnabled()) {
    await kvPost(["SET", K.pushsubs], JSON.stringify(next));
  } else {
    writeJson("pushsubs.json", next);
  }
}

/** Remove subscribers by email (bounce/complaint hygiene from webhooks). */
export async function removeSubscribers(emails: string[]): Promise<number> {
  const drop = new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean));
  if (drop.size === 0) return 0;
  const list = await getSubscribers();
  const next = list.filter((s) => !drop.has(s.email));
  const removed = list.length - next.length;
  if (removed === 0) return 0;
  if (kvEnabled()) {
    await kvPost(["SET", K.subscribers], JSON.stringify(next.slice(-2000)));
  } else {
    writeJson("subscribers.json", next.slice(-2000));
  }
  return removed;
}

/* ----------------------------- passkeys ---------------------------- */

export interface WebauthnCredential {
  userId: string;
  /** base64url credential ID */
  id: string;
  /** base64url COSE public key */
  publicKey: string;
  counter: number;
  transports?: string[];
  deviceType?: string;
  backedUp?: boolean;
  createdAt: string;
}

const WEBAUTHN_CAP = 2000;

async function readWebauthn(): Promise<WebauthnCredential[]> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", K.webauthn);
    try {
      return raw ? (JSON.parse(raw) as WebauthnCredential[]) : [];
    } catch {
      return [];
    }
  }
  return readJson<WebauthnCredential[]>("webauthn.json", []);
}

async function writeWebauthn(list: WebauthnCredential[]): Promise<void> {
  const trimmed = list.slice(-WEBAUTHN_CAP);
  if (kvEnabled()) {
    await kvPost(["SET", K.webauthn], JSON.stringify(trimmed));
  } else {
    writeJson("webauthn.json", trimmed);
  }
}

export async function getWebauthnCredentials(
  userId?: string
): Promise<WebauthnCredential[]> {
  const list = await readWebauthn();
  return userId ? list.filter((c) => c.userId === userId) : list;
}

export async function getWebauthnCredential(
  id: string
): Promise<WebauthnCredential | undefined> {
  return (await readWebauthn()).find((c) => c.id === id);
}

/** Upsert by credential id; returns the stored record. */
export async function addWebauthnCredential(
  cred: Omit<WebauthnCredential, "createdAt"> & { createdAt?: string }
): Promise<WebauthnCredential> {
  const list = await readWebauthn();
  const rec: WebauthnCredential = {
    ...cred,
    createdAt: cred.createdAt ?? new Date().toISOString(),
  };
  const i = list.findIndex((c) => c.id === rec.id);
  if (i >= 0) list[i] = rec;
  else list.push(rec);
  await writeWebauthn(list);
  return rec;
}

export async function removeWebauthnCredential(
  userId: string,
  id: string
): Promise<boolean> {
  const list = await readWebauthn();
  const next = list.filter((c) => !(c.userId === userId && c.id === id));
  if (next.length === list.length) return false;
  await writeWebauthn(next);
  return true;
}

/* ------------------------------- chat ------------------------------- */

export interface ChatMessage {
  id: string;
  userId: string;
  name: string;
  text: string;
  at: string;
}

const CHAT_CAP = 200;
const CHAT_ROOMS = new Set([
  "general",
  "daily-challenge",
  "rail-lab",
  "cams-prep",
]);

export function isChatRoom(room: string): boolean {
  return CHAT_ROOMS.has(room);
}

function chatKey(room: string): string {
  return `aml:chat:${room}`;
}

async function readChat(room: string): Promise<ChatMessage[]> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", chatKey(room));
    try {
      return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
    } catch {
      return [];
    }
  }
  return readJson<ChatMessage[]>(`chat-${room}.json`, []);
}

async function writeChat(room: string, list: ChatMessage[]): Promise<void> {
  const trimmed = list.slice(-CHAT_CAP);
  if (kvEnabled()) {
    await kvPost(["SET", chatKey(room)], JSON.stringify(trimmed));
  } else {
    writeJson(`chat-${room}.json`, trimmed);
  }
}

export async function getChatMessages(room: string): Promise<ChatMessage[]> {
  return (await readChat(room)).slice(-100);
}

export async function addChatMessage(
  room: string,
  userId: string,
  name: string,
  text: string
): Promise<ChatMessage | null> {
  const msg: ChatMessage = {
    id: crypto.randomUUID(),
    userId,
    name: name.slice(0, 60) || "Analyst",
    text: text.slice(0, 500),
    at: new Date().toISOString(),
  };
  const list = await readChat(room);
  list.push(msg);
  await writeChat(room, list);
  return msg;
}

/* ---------------------------- forum posts --------------------------- */

export interface ForumPost {
  id: string;
  room: string;
  userId: string;
  author: string;
  title: string;
  body: string;
  at: string;
}

const FORUM_POST_CAP = 500;

function forumPostsKey(): string {
  return "aml:forum-posts";
}

async function readForumPosts(): Promise<ForumPost[]> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", forumPostsKey());
    try {
      return raw ? (JSON.parse(raw) as ForumPost[]) : [];
    } catch {
      return [];
    }
  }
  return readJson<ForumPost[]>("forum-posts.json", []);
}

async function writeForumPosts(list: ForumPost[]): Promise<void> {
  const trimmed = list.slice(-FORUM_POST_CAP);
  if (kvEnabled()) {
    await kvPost(["SET", forumPostsKey()], JSON.stringify(trimmed));
  } else {
    writeJson("forum-posts.json", trimmed);
  }
}

export async function getForumPosts(): Promise<ForumPost[]> {
  return (await readForumPosts()).slice(-100).reverse();
}

export async function addForumPost(
  room: string,
  userId: string,
  author: string,
  title: string,
  body: string
): Promise<ForumPost | null> {
  const post: ForumPost = {
    id: crypto.randomUUID(),
    room,
    userId,
    author: author.slice(0, 60) || "Analyst",
    title: title.slice(0, 140),
    body: body.slice(0, 4000),
    at: new Date().toISOString(),
  };
  const list = await readForumPosts();
  list.push(post);
  await writeForumPosts(list);
  return post;
}

/* --------------------------- forum replies -------------------------- */

export interface ForumReply {
  id: string;
  postId: string;
  userId: string;
  author: string;
  body: string;
  at: string;
}

const FORUM_REPLY_CAP = 2000;

function forumRepliesKey(): string {
  return "aml:forum-replies";
}

async function readForumReplies(): Promise<ForumReply[]> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", forumRepliesKey());
    try {
      return raw ? (JSON.parse(raw) as ForumReply[]) : [];
    } catch {
      return [];
    }
  }
  return readJson<ForumReply[]>("forum-replies.json", []);
}

async function writeForumReplies(list: ForumReply[]): Promise<void> {
  const trimmed = list.slice(-FORUM_REPLY_CAP);
  if (kvEnabled()) {
    await kvPost(["SET", forumRepliesKey()], JSON.stringify(trimmed));
  } else {
    writeJson("forum-replies.json", trimmed);
  }
}

export async function getForumReplies(postId: string): Promise<ForumReply[]> {
  return (await readForumReplies())
    .filter((r) => r.postId === postId)
    .slice(-100);
}

export async function getForumReplyCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const r of await readForumReplies()) {
    counts[r.postId] = (counts[r.postId] ?? 0) + 1;
  }
  return counts;
}

export async function addForumReply(
  postId: string,
  userId: string,
  author: string,
  body: string
): Promise<ForumReply | null> {
  const posts = await readForumPosts();
  if (!posts.some((p) => p.id === postId)) return null;
  const reply: ForumReply = {
    id: crypto.randomUUID(),
    postId,
    userId,
    author: author.slice(0, 60) || "Analyst",
    body: body.slice(0, 2000),
    at: new Date().toISOString(),
  };
  const list = await readForumReplies();
  list.push(reply);
  await writeForumReplies(list);
  return reply;
}

/* ------------------------- drill-bank progress ---------------------- */

export interface DrillProgress {
  bestPct: number;
  bestStreak: number;
  misses: Record<string, number>;
  updatedAt: string;
}

async function readDrillProgress(userId: string): Promise<DrillProgress | null> {
  if (kvEnabled()) {
    const raw = await kvGet<string>("GET", `aml:drillprog:${userId}`);
    try {
      return raw ? (JSON.parse(raw) as DrillProgress) : null;
    } catch {
      return null;
    }
  }
  return readJson<DrillProgress | null>(`drillprog-${userId}.json`, null);
}

async function writeDrillProgress(userId: string, p: DrillProgress): Promise<void> {
  if (kvEnabled()) {
    await kvPost(["SET", `aml:drillprog:${userId}`], JSON.stringify(p));
  } else {
    writeJson(`drillprog-${userId}.json`, p);
  }
}

export async function getDrillProgress(userId: string): Promise<DrillProgress | null> {
  return readDrillProgress(userId);
}

export async function saveDrillProgress(
  userId: string,
  patch: { bestPct?: number; bestStreak?: number; misses?: Record<string, number> }
): Promise<DrillProgress> {
  const cur = (await readDrillProgress(userId)) ?? {
    bestPct: 0,
    bestStreak: 0,
    misses: {},
    updatedAt: new Date().toISOString(),
  };
  const misses = { ...cur.misses };
  for (const [id, n] of Object.entries(patch.misses ?? {})) {
    misses[id] = Math.max(misses[id] ?? 0, n);
  }
  const next: DrillProgress = {
    bestPct: Math.max(cur.bestPct, patch.bestPct ?? 0),
    bestStreak: Math.max(cur.bestStreak, patch.bestStreak ?? 0),
    misses,
    updatedAt: new Date().toISOString(),
  };
  await writeDrillProgress(userId, next);
  return next;
}
