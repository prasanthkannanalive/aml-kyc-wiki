"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  DISCIPLINES,
  JOB_FEED,
  JOB_REGIONS,
  disciplineOf,
  type Discipline,
  type JobPost,
} from "@/lib/job-feed";
import { contentLinksFor, DISCIPLINE_CONTENT } from "@/lib/career-content";

interface LiveJob {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  postedAt: string;
  source: "remotive" | "remoteok" | "jobicy";
  tags: string[];
}

const KIND_LABEL: Record<JobPost["kind"], string> = {
  portal: "Portal",
  walkin: "Walk-in",
  drive: "Drive",
  direct: "Direct",
  referral: "Referral",
};

const KIND_STYLE: Record<JobPost["kind"], string> = {
  portal: "border-line text-muted",
  walkin: "border-amber-300/40 bg-amber-300/10 text-amber-300",
  drive: "border-amber-300/40 bg-amber-300/10 text-amber-300",
  direct: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  referral: "border-violet-400/40 bg-violet-400/10 text-violet-300",
};

function fmtDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function daysBetween(a: string, b: string) {
  return Math.round(
    (new Date(b + "T00:00:00").getTime() - new Date(a + "T00:00:00").getTime()) /
      864e5
  );
}

const LS_KEY = "jobfeed:filters:v1";
const TRACK_KEY = "jobtracker:v1";
const PAGE_SIZE = 6;

type TrackStage = "saved" | "applied" | "interviewing";
const STAGE_ORDER: (TrackStage | null)[] = [null, "saved", "applied", "interviewing"];
const STAGE_LABEL: Record<TrackStage, string> = {
  saved: "Saved",
  applied: "Applied",
  interviewing: "Interviewing",
};

/** Auto-generated 7-day prep kit for a posting — the checklist a candidate
 *  actually needs between "saved" and "interview". */
function prepKitFor(j: JobPost): { day: string; label: string; href: string }[] {
  const disc = DISCIPLINES[disciplineOf(j)];
  const kit = [
    { day: "Day 1–2", label: `Learn the discipline — ${disc.label}`, href: disc.tool.href },
    { day: "Day 2–3", label: j.prep.label, href: j.prep.href },
    { day: "Day 3–4", label: "Drill this role's questions", href: `/interview-prep?job=${j.id}` },
    { day: "Day 4–5", label: "Certification mock for the credential", href: "/cert-mocks" },
    { day: "Day 5–7", label: "Timed job simulation — full analyst shift", href: "/job-simulation" },
  ];
  return kit;
}

interface SavedFilters {
  q?: string;
  region?: string;
  mode?: string;
  kind?: string;
  exp?: string;
  disc?: string;
}

const EXP_BANDS = ["0-2", "2-5", "5+"] as const;

export default function JobFeed({
  initialDisc,
  initialExp,
}: {
  initialDisc?: string;
  /** ?level= deep link — preselects the experience band and scrolls to the feed */
  initialExp?: string;
}) {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<string>("All");
  const [mode, setMode] = useState<string>("All");
  const [kind, setKind] = useState<string>("All");
  const [exp, setExp] = useState<string>("All");
  const [disc, setDisc] = useState<string>("All");
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [kitOpen, setKitOpen] = useState<string | null>(null);
  const [tracker, setTracker] = useState<Record<string, TrackStage>>({});
  const [live, setLive] = useState<LiveJob[] | null>(null);
  const loadedRef = useRef(false);
  const trackerLoadedRef = useRef(false);

  // restore last-used filters once (initialDisc from ?disc= wins over saved)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const s = JSON.parse(raw) as SavedFilters;
        queueMicrotask(() => {
          if (s.q) setQ(s.q);
          if (s.region) setRegion(s.region);
          if (s.mode) setMode(s.mode);
          if (s.kind) setKind(s.kind);
          if (s.exp) setExp(s.exp);
          if (s.disc && s.disc in DISCIPLINES) setDisc(s.disc);
        });
      }
    } catch {}
    if (initialDisc && initialDisc in DISCIPLINES) {
      queueMicrotask(() => setDisc(initialDisc));
    }
    if (initialExp && (EXP_BANDS as readonly string[]).includes(initialExp)) {
      queueMicrotask(() => setExp(initialExp));
      setTimeout(
        () => document.getElementById("open-roles")?.scrollIntoView({ behavior: "smooth", block: "start" }),
        400
      );
    }
    loadedRef.current = true;
  }, [initialDisc, initialExp]);

  // persist filters as they change
  useEffect(() => {
    if (!loadedRef.current) return;
    try {
      localStorage.setItem(
        LS_KEY,
        JSON.stringify({ q, region, mode, kind, exp, disc })
      );
    } catch {}
  }, [q, region, mode, kind, exp, disc]);

  // restore saved-job tracker once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(TRACK_KEY);
      if (raw) {
        const t = JSON.parse(raw) as Record<string, TrackStage>;
        queueMicrotask(() => setTracker(t));
      }
    } catch {}
    trackerLoadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!trackerLoadedRef.current) return;
    try {
      localStorage.setItem(TRACK_KEY, JSON.stringify(tracker));
    } catch {}
  }, [tracker]);

  const cycleStage = (id: string) => {
    setTracker((t) => {
      const cur = t[id] ?? null;
      const next = STAGE_ORDER[(STAGE_ORDER.indexOf(cur) + 1) % STAGE_ORDER.length];
      const nt = { ...t };
      if (next) nt[id] = next;
      else delete nt[id];
      return nt;
    });
  };

  // external filters — the careers role-diagnostic dispatches this event
  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent<Record<string, string>>).detail ?? {};
      if (d.exp) setExp(d.exp);
      if (d.disc) setDisc(d.disc);
      if (d.region) setRegion(d.region);
      if (d.q !== undefined) setQ(d.q);
      setShowAll(false);
    };
    window.addEventListener("jobfeed:filters", h);
    return () => window.removeEventListener("jobfeed:filters", h);
  }, []);

  useEffect(() => {
    fetch("/api/jobs")
      .then((r) => r.json())
      .then((d) => setLive(d.jobs ?? []))
      .catch(() => setLive([]));
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  const jobs = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return JOB_FEED.filter((j) => {
      if (region !== "All" && j.region !== region) return false;
      if (mode !== "All" && j.workMode !== mode) return false;
      if (kind !== "All" && j.kind !== kind) return false;
      if (exp === "0-2" && !(j.expMin <= 2 && j.expMax <= 4)) return false;
      if (exp === "2-5" && !(j.expMin >= 1 && j.expMax <= 6)) return false;
      if (exp === "5+" && j.expMax < 5) return false;
      if (disc !== "All" && disciplineOf(j) !== disc) return false;
      if (needle) {
        const hay = `${j.title} ${j.company} ${j.location} ${j.watchFor.join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    }).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  }, [q, region, mode, kind, exp, disc]);

  const discCounts = useMemo(() => {
    const counts: Record<string, number> = { All: JOB_FEED.length };
    for (const d of Object.keys(DISCIPLINES) as Discipline[])
      counts[d] = JOB_FEED.filter((j) => disciplineOf(j) === d).length;
    return counts;
  }, []);

  const visibleJobs = showAll ? jobs : jobs.slice(0, PAGE_SIZE);
  const activeDiscMeta = disc !== "All" ? DISCIPLINES[disc as Discipline] : null;

  const selectCls =
    "rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-medium text-body outline-none focus:border-emerald-400/50";

  return (
    <div>
      {/* filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, company, skill…"
          className="min-w-44 flex-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-[12px] text-ink outline-none placeholder:text-faint focus:border-emerald-400/50"
        />
        <select value={region} onChange={(e) => setRegion(e.target.value)} className={selectCls}>
          <option value="All">All regions</option>
          {JOB_REGIONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <select value={mode} onChange={(e) => setMode(e.target.value)} className={selectCls}>
          <option value="All">Any mode</option>
          <option value="Onsite">Onsite</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Remote">Remote</option>
        </select>
        <select value={kind} onChange={(e) => setKind(e.target.value)} className={selectCls}>
          <option value="All">Any type</option>
          <option value="portal">Portal</option>
          <option value="walkin">Walk-in</option>
          <option value="drive">Drive</option>
          <option value="direct">Direct</option>
          <option value="referral">Referral</option>
        </select>
        <select value={exp} onChange={(e) => setExp(e.target.value)} className={selectCls}>
          <option value="All">Any experience</option>
          <option value="0-2">0–2 yrs</option>
          <option value="2-5">2–5 yrs</option>
          <option value="5+">5+ yrs</option>
        </select>
      </div>

      {/* discipline chips — the careers-page discipline cards merged into the feed */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => setDisc("All")}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            disc === "All"
              ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
              : "border-line text-muted hover:border-emerald-400/40 hover:text-ink"
          }`}
        >
          All · {discCounts.All}
        </button>
        {(Object.keys(DISCIPLINES) as Discipline[]).map((d) => (
          <button
            key={d}
            onClick={() => setDisc(d)}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              disc === d
                ? "border-violet-400/60 bg-violet-400/15 text-violet-300"
                : "border-line text-muted hover:border-violet-400/40 hover:text-ink"
            }`}
          >
            {DISCIPLINES[d].label} · {discCounts[d]}
          </button>
        ))}
      </div>
      {activeDiscMeta && (
        <p className="mt-2 rounded-lg border border-violet-400/20 bg-violet-400/5 px-3 py-2 text-[11.5px] leading-5 text-muted">
          <span className="font-semibold text-violet-300">{activeDiscMeta.label}:</span>{" "}
          {activeDiscMeta.blurb}{" "}
          <Link href={activeDiscMeta.tool.href} className="font-medium text-emerald-400 hover:underline">
            Prep: {activeDiscMeta.tool.label} →
          </Link>
          <span className="mx-1.5 text-violet-300/40">·</span>
          {(DISCIPLINE_CONTENT[disc] ?? []).map((l) => (
            <Link key={l.href} href={l.href} className="mr-2 font-medium text-violet-300/90 hover:text-violet-200 hover:underline">
              {l.label} →
            </Link>
          ))}
        </p>
      )}

      <p className="mt-3 font-mono text-[11px] text-faint">
        {jobs.length} curated role{jobs.length === 1 ? "" : "s"}
        {Object.keys(tracker).length > 0 &&
          ` · ${Object.keys(tracker).length} tracked`}
        {live && live.length > 0 && ` · ${live.length} live remote`} · sorted
        newest first · verify on the source — reqs close fast
      </p>

      {/* live remote openings — fetched from public job APIs */}
      {live && live.length > 0 && (
        <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
            ⚡ Live remote openings — pulled just now
          </p>
          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {live.slice(0, 12).map((j) => (
              <li key={j.id} className="min-w-0">
                <a
                  href={j.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex min-w-0 items-start gap-2.5 rounded-lg border border-line/60 bg-surface/50 px-3 py-2.5 transition-colors hover:border-emerald-400/40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-semibold text-ink group-hover:text-emerald-300">
                      {j.title}
                    </span>
                    <span className="block truncate text-[10.5px] text-muted">
                      {j.company} · {j.location}
                      {j.postedAt && ` · ${fmtDate(j.postedAt)}`}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full border border-emerald-400/30 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-emerald-300">
                    live
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 text-[10px] text-faint">
            Remote/global layer via Jobicy + Remotive + RemoteOK APIs —
            filtered to AML/KYC/compliance keywords. India reqs are in the
            curated feed below.
          </p>
        </div>
      )}

      <div className="mt-3 space-y-3">
        {visibleJobs.map((j) => {
          const ageDays = daysBetween(j.postedAt, today);
          const isNew = ageDays <= 7;
          // explicit deadline wins; otherwise reqs go stale after 45 days
          const stale = !j.lastDate && ageDays > 45;
          const closed = j.lastDate ? j.lastDate < today : stale;
          const daysLeft = j.lastDate ? daysBetween(today, j.lastDate) : null;
          const fitCourses = contentLinksFor(
            [j.title, ...j.responsibilities, ...j.watchFor].join(" ")
          )
            .filter((l) => l.href.startsWith("/courses") && l.href !== j.prep.href)
            .slice(0, 3);
          const expLabel =
            j.expMin === j.expMax ? `${j.expMin}+ yrs` : `${j.expMin}–${j.expMax} yrs`;
          return (
            <article
              key={j.id}
              className={`rounded-xl border bg-surface/60 p-4 transition-colors ${
                closed ? "border-line opacity-60" : "border-line hover:border-emerald-400/30"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isNew && !closed && (
                      <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                        New
                      </span>
                    )}
                    {closed && (
                      <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-faint">
                        {stale ? "Likely closed" : "Closed"}
                      </span>
                    )}
                    {daysLeft !== null && !closed && daysLeft <= 7 && (
                      <span className="rounded-full bg-rose-400/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-rose-300">
                        {daysLeft === 0 ? "Last day" : `${daysLeft}d left`}
                      </span>
                    )}
                    <span className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${KIND_STYLE[j.kind]}`}>
                      {KIND_LABEL[j.kind]}
                    </span>
                    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-muted">
                      {j.workMode}
                    </span>
                    <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-violet-300">
                      {DISCIPLINES[disciplineOf(j)].label}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-[15px] font-bold text-ink">{j.title}</h3>
                  <p className="text-[12px] text-muted">
                    {j.company} · {j.location}
                  </p>
                </div>
                <div className="shrink-0 text-right font-mono text-[10px] leading-4 text-faint">
                  <p title={fmtDate(j.postedAt)}>posted {ageDays}d ago</p>
                  {closed && stale && <p className="text-faint/80">reqs expire ~45d</p>}
                  {j.lastDate && (
                    <p className={closed ? "text-faint" : "text-amber-300/90"}>
                      {closed ? `closed ${fmtDate(j.lastDate)}` : `apply by ${fmtDate(j.lastDate)}`}
                    </p>
                  )}
                  <p>{expLabel}</p>
                  {j.salary && <p className="text-sky-300/80">{j.salary}</p>}
                </div>
              </div>

              {/* responsibilities — expandable */}
              <button
                onClick={() => setOpen(open === j.id ? null : j.id)}
                className="mt-2 text-[11px] font-medium text-emerald-400/90 hover:text-emerald-300"
              >
                {open === j.id ? "Hide responsibilities ▴" : "Roles & responsibilities ▾"}
              </button>
              {open === j.id && (
                <ul className="mt-2 space-y-1 rounded-lg border border-line/60 bg-surface-2/40 p-3">
                  {j.responsibilities.map((r) => (
                    <li key={r} className="flex gap-2 text-[12px] leading-5 text-body">
                      <span className="text-emerald-400">▸</span>
                      {r}
                    </li>
                  ))}
                  <li className="flex flex-wrap gap-1.5 pt-1.5">
                    {j.watchFor.map((w) => (
                      <code key={w} className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[9px] text-sky-300/90">
                        {w}
                      </code>
                    ))}
                  </li>
                  {(() => {
                    const links = contentLinksFor(
                      [j.title, ...j.responsibilities, ...j.watchFor].join(" ")
                    ).filter((l) => l.href !== j.prep.href);
                    if (links.length === 0) return null;
                    return (
                      <li className="flex flex-wrap items-center gap-1.5 border-t border-line/50 pt-2">
                        <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-faint">
                          Covers this JD:
                        </span>
                        {links.map((l) => (
                          <Link
                            key={l.href}
                            href={l.href}
                            className="rounded-full border border-emerald-400/25 bg-emerald-400/5 px-2 py-0.5 text-[10px] font-medium text-emerald-300 transition-colors hover:border-emerald-400/60 hover:bg-emerald-400/10"
                          >
                            {l.label} →
                          </Link>
                        ))}
                      </li>
                    );
                  })()}
                </ul>
              )}

              {/* 7-day prep kit — generated from the JD's discipline + prep link */}
              <button
                onClick={() => setKitOpen(kitOpen === j.id ? null : j.id)}
                className="mt-2 ml-3 text-[11px] font-medium text-sky-300/90 hover:text-sky-300"
              >
                {kitOpen === j.id ? "Hide prep kit ▴" : "7-day prep kit ▾"}
              </button>
              {kitOpen === j.id && (
                <ol className="mt-2 space-y-1.5 rounded-lg border border-sky-400/20 bg-sky-400/5 p-3">
                  {prepKitFor(j).map((k) => (
                    <li key={k.day + k.label} className="flex items-baseline gap-2 text-[12px]">
                      <span className="w-14 shrink-0 font-mono text-[9px] font-bold uppercase tracking-wide text-sky-300">
                        {k.day}
                      </span>
                      <Link href={k.href} className="text-body hover:text-emerald-300 hover:underline">
                        {k.label} →
                      </Link>
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line/50 pt-2.5 text-[11px]">
                <a
                  href={j.source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-ink hover:text-emerald-400"
                >
                  {j.source.label} ↗
                </a>
                <Link href={j.prep.href} className="font-medium text-emerald-400 hover:underline">
                  Prep: {j.prep.label} →
                </Link>
                <Link
                  href={`/interview-prep?job=${j.id}`}
                  className="font-medium text-sky-300 hover:underline"
                >
                  Mock interview for this role →
                </Link>
                {fitCourses.length > 0 && (
                  <span className="flex flex-wrap items-center gap-1">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-faint">
                      Course fit:
                    </span>
                    {fitCourses.map((l) => (
                      <Link
                        key={l.href}
                        href={l.href}
                        className="rounded-full border border-violet-400/30 bg-violet-400/5 px-2 py-0.5 text-[10px] font-medium text-violet-300 transition-colors hover:border-violet-400/60 hover:bg-violet-400/10"
                      >
                        {l.label} →
                      </Link>
                    ))}
                  </span>
                )}
                {/* application tracker — click cycles saved → applied → interviewing */}
                <button
                  onClick={() => cycleStage(j.id)}
                  title="Click to advance: saved → applied → interviewing → clear"
                  className={`ml-auto rounded-full border px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-wider transition-colors ${
                    tracker[j.id] === "interviewing"
                      ? "border-violet-400/60 bg-violet-400/15 text-violet-300"
                      : tracker[j.id] === "applied"
                        ? "border-sky-400/60 bg-sky-400/15 text-sky-300"
                        : tracker[j.id] === "saved"
                          ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300"
                          : "border-line text-faint hover:border-emerald-400/40 hover:text-emerald-300"
                  }`}
                >
                  {tracker[j.id] ? `${STAGE_LABEL[tracker[j.id]]} ✓` : "+ Track"}
                </button>
              </div>
            </article>
          );
        })}
        {jobs.length > PAGE_SIZE && (
          <button
            onClick={() => setShowAll((v) => !v)}
            className="w-full rounded-xl border border-line bg-surface/40 py-2.5 text-[12px] font-semibold text-emerald-400 transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/5"
          >
            {showAll
              ? "Show fewer roles ↑"
              : `Show all ${jobs.length} roles ↓`}
          </button>
        )}
        {jobs.length === 0 && (
          <p className="rounded-xl border border-line bg-surface/40 p-6 text-center text-sm text-muted">
            No openings match those filters — try widening the region or
            experience band.
          </p>
        )}
      </div>
    </div>
  );
}
