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
