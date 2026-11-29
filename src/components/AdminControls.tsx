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
