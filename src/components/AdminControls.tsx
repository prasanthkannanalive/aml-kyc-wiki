"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

async function post(body: Record<string, unknown>) {
  const res = await fetch("/api/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json().catch(() => ({}));
}

/* ---- per-user plan control ---- */
export function PlanControl({
  userId,
  plan,
}: {
  userId: string;
  plan?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const set = async (p: string) => {
    setBusy(true);
    await post({ action: "setPlan", userId, plan: p === "free" ? "" : p });
    setBusy(false);
    router.refresh();
  };
  return (
    <span className="inline-flex gap-1">
      {(["free", "pro", "team"] as const).map((p) => (
        <button
          key={p}
          disabled={busy}
          onClick={() => set(p)}
          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase transition-colors disabled:opacity-40 ${
            (plan ?? "free") === p
              ? "bg-emerald-400/20 text-emerald-300"
              : "border border-line text-faint hover:text-ink"
          }`}
        >
          {p}
        </button>
      ))}
    </span>
  );
}

/* ---- per-user delete ---- */
export function DeleteUser({ userId, email }: { userId: string; email: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const del = async () => {
    if (!window.confirm(`Delete ${email}? This removes the account and its progress permanently.`)) return;
    setBusy(true);
    await post({ action: "deleteUser", userId });
    setBusy(false);
    router.refresh();
  };
  return (
    <button
      onClick={del}
      disabled={busy}
      className="ml-2 text-[10px] text-red-300/70 hover:text-red-300 disabled:opacity-40"
    >
      {busy ? "…" : "delete"}
    </button>
  );
}

/* ---- promo code generator ---- */
export function GenCodes({ existing }: { existing: string[] }) {
  const [codes, setCodes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const gen = async () => {
    setBusy(true);
    const j = await post({ action: "genCodes", count: 5 });
    setBusy(false);
    if (j?.codes) setCodes(j.codes);
  };
  const all = [...new Set([...codes, ...existing])];
  return (
    <div>
      <button
        onClick={gen}
        disabled={busy}
        className="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-40"
      >
        {busy ? "Generating…" : "+ Generate 5 Pro codes"}
      </button>
      {codes.length > 0 && (
        <p className="mt-2 font-mono text-[11px] text-emerald-300">
          New: {codes.join("  ")}
        </p>
      )}
      {all.length > 0 && (
        <div className="mt-3 flex max-h-32 flex-wrap gap-1 overflow-y-auto">
          {all.map((c) => (
            <span
              key={c}
              className="rounded border border-line bg-surface/60 px-1.5 py-0.5 font-mono text-[10px] text-muted"
            >
              {c}
            </span>
          ))}
        </div>
      )}
      {all.length === 0 && !codes.length && (
        <p className="mt-2 text-[11px] text-faint">No unredeemed codes.</p>
      )}
    </div>
  );
}

/* ---- feedback triage buttons ---- */
export function FeedbackButtons({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const set = async (s: string) => {
    setBusy(true);
    await post({ action: "feedbackStatus", feedbackId: id, status: s });
    setBusy(false);
    router.refresh();
  };
  return (
    <span className="mt-1.5 inline-flex gap-1.5">
      {status !== "read" && (
        <button
          disabled={busy}
          onClick={() => set("read")}
          className="rounded border border-line px-2 py-0.5 text-[10px] font-medium text-muted hover:text-ink disabled:opacity-40"
        >
          Mark read
        </button>
      )}
      {status !== "resolved" && (
        <button
          disabled={busy}
          onClick={() => set("resolved")}
          className="rounded border border-emerald-400/40 px-2 py-0.5 text-[10px] font-medium text-emerald-300 hover:bg-emerald-400/10 disabled:opacity-40"
        >
          Resolve
        </button>
      )}
      {status === "resolved" && (
        <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-emerald-300">
          resolved
        </span>
      )}
    </span>
  );
}

/* ---- nav visibility toggles ---- */
export function NavToggles({
  paths,
  hidden,
}: {
  paths: { href: string; label: string }[];
  hidden: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const toggle = async (path: string) => {
    setBusy(path);
    await post({ action: "togglePath", path });
    setBusy(null);
    router.refresh();
  };
  return (
    <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto">
      {paths.map((p) => {
        const off = hidden.includes(p.href);
        return (
          <button
            key={p.href}
            disabled={busy === p.href}
            onClick={() => toggle(p.href)}
            title={off ? "Hidden from nav & footer — click to show" : "Visible — click to hide"}
            className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors disabled:opacity-40 ${
              off
                ? "border-red-400/40 bg-red-400/10 text-red-300 line-through"
                : "border-line bg-surface/60 text-muted hover:text-ink"
            }`}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---- featured course toggles ---- */
export function FeaturedToggles({
  courses,
  featured,
}: {
  courses: { slug: string; title: string }[];
  featured: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const toggle = async (slug: string) => {
    setBusy(slug);
    await post({ action: "toggleFeatured", course: slug });
    setBusy(null);
    router.refresh();
  };
  return (
    <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
      {courses.map((c) => {
        const on = featured.includes(c.slug);
        return (
          <button
            key={c.slug}
            disabled={busy === c.slug}
            onClick={() => toggle(c.slug)}
            className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors disabled:opacity-40 ${
              on
                ? "border-emerald-400/50 bg-emerald-400/10 font-semibold text-emerald-300"
                : "border-line bg-surface/60 text-muted hover:text-ink"
            }`}
          >
            ★ {c.title}
          </button>
        );
      })}
    </div>
  );
}

/* ---- site-wide announcement ---- */
export function AnnouncementEditor({
  current,
}: {
  current?: { text: string; href?: string; active: boolean } | null;
}) {
  const router = useRouter();
  const [text, setText] = useState(current?.text ?? "");
  const [href, setHref] = useState(current?.href ?? "");
  const [active, setActive] = useState(current?.active ?? true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const save = async () => {
    setBusy(true);
    setMsg("");
    const j = await post({ action: "setAnnouncement", text, href, active });
    setBusy(false);
    setMsg(j?.ok ? "Announcement saved." : (j?.error ?? "Save failed."));
    if (j?.ok) router.refresh();
  };
  const clear = async () => {
    setBusy(true);
    await post({ action: "clearAnnouncement" });
    setBusy(false);
    setText("");
    setHref("");
    router.refresh();
  };

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={200}
          placeholder="Announcement text — e.g. New Singapore path is live"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
        />
        <input
          value={href}
          onChange={(e) => setHref(e.target.value)}
          maxLength={200}
          placeholder="Link (optional, e.g. /paths)"
          className="w-40 rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-ink placeholder:text-faint focus:border-emerald-400/60 focus:outline-none"
        />
        <label className="flex items-center gap-1.5 text-xs text-muted">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="accent-emerald-400"
          />
          Live
        </label>
        <button
          onClick={save}
          disabled={busy || !text.trim()}
          className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-40"
        >
          {busy ? "…" : "Publish"}
        </button>
        {current && (
          <button
            onClick={clear}
            disabled={busy}
            className="rounded-lg border border-red-400/40 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-400/10 disabled:opacity-40"
          >
            Clear
          </button>
        )}
      </div>
      {msg && <p className="mt-2 text-[11px] text-muted">{msg}</p>}
      {current?.active && (
        <p className="mt-2 rounded-lg border border-emerald-400/30 bg-emerald-400/5 px-3 py-2 text-xs text-emerald-200">
          Currently live: “{current.text}”
        </p>
      )}
    </div>
  );
}

/* ---- hide courses from catalog ---- */
export function CourseHideToggles({
  courses,
  hidden,
}: {
  courses: { slug: string; title: string }[];
  hidden: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const toggle = async (slug: string) => {
    setBusy(slug);
    await post({ action: "toggleCourseHidden", course: slug });
    setBusy(null);
    router.refresh();
  };
  return (
    <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
      {courses.map((c) => {
        const off = hidden.includes(c.slug);
        return (
          <button
            key={c.slug}
            disabled={busy === c.slug}
            onClick={() => toggle(c.slug)}
            title={off ? "Hidden from /courses — click to show" : "Visible — click to hide"}
            className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors disabled:opacity-40 ${
              off
                ? "border-red-400/40 bg-red-400/10 text-red-300 line-through"
                : "border-line bg-surface/60 text-muted hover:text-ink"
            }`}
          >
            {c.title}
          </button>
        );
      })}
    </div>
  );
}

/* ---- pin reads to featured section ---- */
export function PinnedReadToggles({
  slugs,
  pinned,
}: {
  slugs: { slug: string; label: string }[];
  pinned: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const toggle = async (slug: string) => {
    setBusy(slug);
    await post({ action: "togglePinnedRead", courseSlug: slug });
    setBusy(null);
    router.refresh();
  };
  return (
    <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
      {slugs.map((s) => {
        const on = pinned.includes(s.slug);
        return (
          <button
            key={s.slug}
            disabled={busy === s.slug}
            onClick={() => toggle(s.slug)}
            className={`rounded-full border px-2.5 py-1 text-[10px] transition-colors disabled:opacity-40 ${
              on
                ? "border-emerald-400/50 bg-emerald-400/10 font-semibold text-emerald-300"
                : "border-line bg-surface/60 text-muted hover:text-ink"
            }`}
          >
            📌 {s.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---- percentage discount codes (checkout promos) ---- */
export function DiscountCodeGen() {
  const [pct, setPct] = useState(50);
  const [count, setCount] = useState(5);
  const [prefix, setPrefix] = useState("SAVE");
  const [maxUses, setMaxUses] = useState("");
  const [perUser, setPerUser] = useState("");
  const [firstCycle, setFirstCycle] = useState(false);
  const [expiresAt, setExpiresAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [codes, setCodes] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  const gen = async () => {
    setBusy(true);
    setMsg("");
    setCodes([]);
    const j = await post({
      action: "addDiscountCodes",
      pct,
      count,
      prefix,
      maxUses: maxUses ? Number(maxUses) : undefined,
      perUserMax: perUser ? Number(perUser) : undefined,
      firstCycleOnly: firstCycle || undefined,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
    });
    setBusy(false);
    if (j?.ok) {
      setCodes(j.codes ?? []);
      setMsg(`${j.codes?.length ?? 0} codes generated.`);
    } else {
      setMsg(j?.error ?? "Generation failed.");
    }
  };

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-[10px] uppercase tracking-wide text-faint">
          Discount %
          <select
            value={pct}
            onChange={(e) => setPct(Number(e.target.value))}
            className="mt-1 block rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink"
          >
            {[10, 20, 25, 30, 40, 50, 60].map((v) => (
              <option key={v} value={v}>{v}%</option>
            ))}
          </select>
        </label>
        <label className="text-[10px] uppercase tracking-wide text-faint">
          Count
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="mt-1 block w-16 rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink"
          />
        </label>
        <label className="text-[10px] uppercase tracking-wide text-faint">
          Prefix
          <input
            value={prefix}
            onChange={(e) => setPrefix(e.target.value.toUpperCase())}
            maxLength={10}
            className="mt-1 block w-24 rounded-lg border border-line bg-surface px-2 py-1.5 font-mono text-xs text-ink"
          />
        </label>
        <label className="text-[10px] uppercase tracking-wide text-faint">
          Max uses/code
          <input
            type="number"
            min={1}
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="∞"
            className="mt-1 block w-16 rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink"
          />
        </label>
        <label className="text-[10px] uppercase tracking-wide text-faint">
          Per user
          <input
            type="number"
            min={1}
            value={perUser}
            onChange={(e) => setPerUser(e.target.value)}
            placeholder="1"
            className="mt-1 block w-14 rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink"
          />
        </label>
        <label className="flex items-end gap-1.5 pb-1 text-[10px] uppercase tracking-wide text-faint">
          <input
            type="checkbox"
            checked={firstCycle}
            onChange={(e) => setFirstCycle(e.target.checked)}
            className="h-3.5 w-3.5 accent-emerald-400"
          />
          First cycle only
        </label>
        <label className="text-[10px] uppercase tracking-wide text-faint">
          Expires
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="mt-1 block rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink"
          />
        </label>
        <button
          onClick={gen}
          disabled={busy}
          className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-40"
        >
          {busy ? "…" : "Generate"}
        </button>
      </div>
      {msg && <p className="mt-2 text-[11px] text-muted">{msg}</p>}
      {codes.length > 0 && (
        <p className="mt-2 break-all rounded-lg border border-emerald-400/30 bg-emerald-400/5 px-3 py-2 font-mono text-[11px] text-emerald-200">
          {codes.join("  ")}
        </p>
      )}
    </div>
  );
}

export function DiscountCodeTable({
  codes,
}: {
  codes: {
    code: string;
    pct: number;
    uses: number;
    maxUses?: number;
    perUserMax?: number;
    firstCycleOnly?: boolean;
    expiresAt?: string;
    note?: string;
  }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const revoke = async (code: string) => {
    setBusy(code);
    await post({ action: "deleteDiscountCode", code });
    setBusy(null);
    router.refresh();
  };
  if (codes.length === 0) {
    return <p className="text-xs text-faint">No discount codes yet.</p>;
  }
  return (
    <div className="max-h-56 overflow-y-auto rounded-xl border border-line">
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-surface text-[10px] uppercase tracking-wide text-faint">
          <tr>
            <th className="px-3 py-2">Code</th>
            <th className="px-3 py-2">Off</th>
            <th className="px-3 py-2">Uses</th>
            <th className="px-3 py-2">Expires</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {codes.map((d) => {
            const expired = d.expiresAt && new Date(d.expiresAt).getTime() < Date.now();
            const exhausted = d.maxUses !== undefined && d.uses >= d.maxUses;
            return (
              <tr key={d.code} className="border-t border-line/60">
                <td className="px-3 py-1.5 font-mono text-ink">{d.code}</td>
                <td className="px-3 py-1.5 text-emerald-300">
                  {d.pct}%
                  {d.firstCycleOnly && (
                    <span className="ml-1 rounded bg-sky-400/10 px-1 py-0.5 text-[9px] font-semibold text-sky-300">
                      1st cycle
                    </span>
                  )}
                </td>
                <td className="px-3 py-1.5 text-muted">
                  {d.uses}/{d.maxUses ?? "∞"}
                  <span className="block text-[9px] text-faint">≤{d.perUserMax ?? 1}/user</span>
                </td>
                <td className="px-3 py-1.5 text-muted">
                  {d.expiresAt ? new Date(d.expiresAt).toLocaleDateString("en-IN") : "—"}
                  {expired && <span className="ml-1 text-red-400">expired</span>}
                  {exhausted && !expired && <span className="ml-1 text-amber-300">used up</span>}
                </td>
                <td className="px-3 py-1.5 text-right">
                  <button
                    onClick={() => revoke(d.code)}
                    disabled={busy === d.code}
                    className="text-[10px] text-red-300/70 hover:text-red-300 disabled:opacity-40"
                  >
                    revoke
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---- social share reward review ---- */
export function ShareReviewButtons({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const review = async (decision: "approved" | "rejected") => {
    if (decision === "approved" && !window.confirm("Approve? This mints a one-time code, emails it and pushes a notification to the user.")) return;
    setBusy(true);
    await post({ action: "reviewShare", shareId: id, decision });
    setBusy(false);
    router.refresh();
  };
  if (status !== "pending") {
    return (
      <span className={`ml-2 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
        status === "approved" ? "bg-emerald-400/15 text-emerald-300" : "bg-red-400/15 text-red-300"
      }`}>
        {status}
      </span>
    );
  }
  return (
    <span className="ml-2 inline-flex gap-1.5">
      <button
        disabled={busy}
        onClick={() => review("approved")}
        className="rounded border border-emerald-400/40 px-2 py-0.5 text-[10px] font-medium text-emerald-300 hover:bg-emerald-400/10 disabled:opacity-40"
      >
        Approve + reward
      </button>
      <button
        disabled={busy}
        onClick={() => review("rejected")}
        className="rounded border border-red-400/40 px-2 py-0.5 text-[10px] font-medium text-red-300 hover:bg-red-400/10 disabled:opacity-40"
      >
        Reject
      </button>
    </span>
  );
}

/* ---- team seat limits ---- */
export function TeamSeatControl({
  teamId,
  seatLimit,
}: {
  teamId: string;
  seatLimit?: number;
}) {
  const router = useRouter();
  const [val, setVal] = useState(seatLimit?.toString() ?? "");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const n = val.trim() === "" ? 0 : Number(val);
    await post({ action: "setTeamSeats", teamId, seatLimit: n > 0 ? n : undefined });
    setBusy(false);
    router.refresh();
  };
  return (
    <span className="inline-flex items-center gap-1">
      <input
        value={val}
        onChange={(e) => setVal(e.target.value.replace(/\D/g, ""))}
        placeholder="∞"
        inputMode="numeric"
        className="w-12 rounded border border-line bg-surface px-1.5 py-0.5 text-center font-mono text-[10px] text-ink"
      />
      <button
        onClick={save}
        disabled={busy}
        className="rounded border border-line px-1.5 py-0.5 text-[10px] text-muted hover:text-ink disabled:opacity-40"
      >
        set
      </button>
    </span>
  );
}
