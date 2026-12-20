"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CONTACT_EMAIL = "prasanthkannanlive@gmail.com";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", topic: "General", message: "" });
  const [sent, setSent] = useState<"idle" | "busy" | "done" | "error">("idle");

  // prefill from ?topic=&seats= links (e.g. team quote calculator)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const topic = q.get("topic");
    const seats = q.get("seats");
    queueMicrotask(() =>
      setForm((f) => ({
        ...f,
        topic: topic === "team-demo" ? "Team / enterprise enquiry" : f.topic,
        message:
          seats && !f.message
            ? `Interested in a team plan for ${seats} seats. Please share pricing, onboarding steps and a pilot timeline.`
            : f.message,
      }))
    );
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sent === "busy" || sent === "done") return;
    setSent("busy");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: `[${form.topic}]\n\n${form.message}`,
          page: "/contact",
        }),
      });
      const j = await res.json();
      if (!j?.ok) throw new Error("failed");
      setSent("done");
    } catch {
      setSent("error");
    }
  };

  const input =
    "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder-faint outline-none transition-colors focus:border-emerald-400";
  const label = "mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Name</span>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} placeholder="Your name" />
          </label>
          <label className="block">
            <span className={label}>Email</span>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} placeholder="you@company.com" />
          </label>
        </div>
        <label className="block">
          <span className={label}>Topic</span>
          <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className={input}>
            <option>General question</option>
            <option>Billing & subscriptions</option>
            <option>Team / enterprise enquiry</option>
            <option>Technical support</option>
            <option>Content correction</option>
            <option>Partnership</option>
          </select>
        </label>
        <label className="block">
          <span className={label}>Message</span>
          <textarea
            required
            rows={6}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={input}
            placeholder="How can we help?"
          />
        </label>
        <button
          type="submit"
          disabled={sent === "busy" || sent === "done"}
          className="rounded-xl bg-emerald-400 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 disabled:opacity-60"
        >
          {sent === "done" ? "Sent ✓" : sent === "busy" ? "Sending…" : "Send message"}
        </button>
        {sent === "done" && (
          <p className="text-sm text-emerald-300">
            Message received — we read everything and reply by email, usually
            within a day.
          </p>
        )}
        {sent === "error" && (
          <p className="text-sm text-red-400">
            Couldn&apos;t send — email us directly at{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>{" "}
            instead.
          </p>
        )}
      </form>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-line bg-surface/60 p-5">
          <h3 className="text-sm font-semibold text-ink">Registered office</h3>
          <address className="mt-2 text-sm not-italic leading-6 text-muted">
            VinamSoft<br />
            BTM Layout 1st Stage<br />
            Bengaluru, Karnataka<br />
            India
          </address>
        </div>
        <div className="rounded-2xl border border-line bg-surface/60 p-5">
          <h3 className="text-sm font-semibold text-ink">Direct email</h3>
          <a href={`mailto:${CONTACT_EMAIL}`} className="mt-2 block break-all font-mono text-sm text-emerald-400 hover:underline">
            {CONTACT_EMAIL}
          </a>
          <p className="mt-2 text-xs leading-5 text-muted">
            For billing issues, enterprise sales, technical support or content corrections.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface/60 p-5">
          <h3 className="text-sm font-semibold text-ink">Common questions</h3>
          <ul className="mt-3 space-y-2 text-xs leading-5 text-muted">
            <li>· Plans &amp; billing → <Link href="/pricing" className="text-emerald-400 hover:underline">Pricing</Link></li>
            <li>· Data &amp; privacy → <Link href="/privacy" className="text-emerald-400 hover:underline">Privacy Policy</Link></li>
            <li>· Account deletion → <Link href="/profile" className="text-emerald-400 hover:underline">Profile page</Link></li>
            <li>· Find an answer → <Link href="/search" className="text-emerald-400 hover:underline">Search the knowledge base</Link></li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
