"use client";

import { useEffect, useRef, useState } from "react";

/*
 * ChapterAudio — free open-source "listen to this chapter" using the
 * browser's built-in SpeechSynthesis API. No API keys, no server cost.
 * Reads the rendered <article> block-by-block (headings, paragraphs, list
 * items), skipping code blocks. Speed + voice persist in localStorage.
 */

type Status = "idle" | "playing" | "paused";

const LS_SPEED = "chapter-audio-speed";
const LS_VOICE = "chapter-audio-voice";
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

/** Collect speakable blocks from the rendered article. */
function collectBlocks(article: HTMLElement): string[] {
  const sel = "h2, h3, h4, h5, p, li, blockquote, td, th";
  const els = article.querySelectorAll(sel);
  const blocks: string[] = [];
  els.forEach((el) => {
    // skip anything inside a code block
    if (el.closest("pre, code, .group, nav")) return;
    // skip list items nested inside a <p> isn't possible; skip dupes via seen set
    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (text.length > 2) blocks.push(text);
  });
  return blocks;
}

export default function ChapterAudio() {
  const [status, setStatus] = useState<Status>("idle");
  const [speed, setSpeed] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [estSecs, setEstSecs] = useState(0);

  const blocksRef = useRef<string[]>([]);
  const idxRef = useRef(0);
  const statusRef = useRef<Status>("idle");
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const speedRef = useRef(1);
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  statusRef.current = status;

  useEffect(() => {
    if (!supported) return;
    // load voices (async on some browsers)
    const load = () => {
      const vs = window.speechSynthesis.getVoices();
      setVoices(vs.filter((v) => v.lang.startsWith("en")));
    };
    load();
    window.speechSynthesis.addEventListener?.("voiceschanged", load);
    try {
      const s = parseFloat(localStorage.getItem(LS_SPEED) ?? "1");
      if (SPEEDS.includes(s)) {
        setSpeed(s);
        speedRef.current = s;
      }
      setVoiceURI(localStorage.getItem(LS_VOICE) ?? "");
    } catch {}
    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.removeEventListener?.("voiceschanged", load);
    };
  }, [supported]);

  // pick a voice once voices + saved URI are known
  useEffect(() => {
    if (!voices.length) return;
    const saved = voices.find((v) => v.voiceURI === voiceURI);
    voiceRef.current =
      saved ??
      voices.find((v) => /google/i.test(v.name)) ??
      voices.find((v) => v.default) ??
      voices[0];
  }, [voices, voiceURI]);

  // estimate listen time from the article
  useEffect(() => {
    const article = document.querySelector("article");
    if (!article) return;
    const blocks = collectBlocks(article as HTMLElement);
    blocksRef.current = blocks;
    const words = blocks.join(" ").split(/\s+/).filter(Boolean).length;
    setEstSecs(Math.round((words / 150 / speed) * 60));
    setProgress({ done: 0, total: blocks.length });
  }, [speed]);

  function speakFrom(idx: number) {
    const synth = window.speechSynthesis;
    synth.cancel();
    const speakNext = (i: number) => {
      if (i >= blocksRef.current.length) {
        setStatus("idle");
        setProgress({ done: blocksRef.current.length, total: blocksRef.current.length });
        idxRef.current = 0;
        return;
      }
      idxRef.current = i;
      const u = new SpeechSynthesisUtterance(blocksRef.current[i]);
      u.rate = speedRef.current;
      u.voice = voiceRef.current ?? null;
      u.onend = () => {
        setProgress((p) => ({ ...p, done: i + 1 }));
        if (statusRef.current === "playing") speakNext(i + 1);
      };
      u.onerror = () => {
        if (statusRef.current === "playing") speakNext(i + 1);
      };
      synth.speak(u);
    };
    speakNext(idx);
  }

  function toggle() {
    if (!supported) return;
    const synth = window.speechSynthesis;
    if (status === "playing") {
      synth.pause();
      setStatus("paused");
    } else if (status === "paused") {
      synth.resume();
      setStatus("playing");
    } else {
      // fresh start or restart from saved index
      const start = idxRef.current > 0 && idxRef.current < blocksRef.current.length ? idxRef.current : 0;
      setStatus("playing");
      speakFrom(start);
    }
  }

  function stop() {
    window.speechSynthesis.cancel();
    setStatus("idle");
    idxRef.current = 0;
    setProgress({ done: 0, total: blocksRef.current.length });
  }

  function changeSpeed(s: number) {
    setSpeed(s);
    speedRef.current = s;
    try {
      localStorage.setItem(LS_SPEED, String(s));
    } catch {}
    // restart from current position at new rate
    if (status !== "idle") {
      const i = idxRef.current;
      setStatus("playing");
      speakFrom(i);
    }
  }

  function changeVoice(uri: string) {
    setVoiceURI(uri);
    try {
      localStorage.setItem(LS_VOICE, uri);
    } catch {}
  }

  if (!supported) return null;

  const pct =
    progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;
  const fmt = (s: number) =>
    s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;

  return (
    <div className="mt-6 rounded-xl border border-line bg-surface/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-zinc-950 transition-transform hover:scale-105"
          aria-label={status === "playing" ? "Pause audio" : "Play audio"}
        >
          {status === "playing" ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1" width="3.5" height="12" rx="1"/><rect x="8.5" y="1" width="3.5" height="12" rx="1"/></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.5v11l9-5.5-9-5.5z"/></svg>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">
            {status === "playing"
              ? "Listening…"
              : status === "paused"
                ? "Paused"
                : "Listen to this chapter"}
          </p>
          <p className="text-xs text-muted">
            ~{fmt(Math.round(estSecs))} · {progress.done}/{progress.total} sections
            {estSecs > 0 && status === "idle" && " · free browser voice"}
          </p>
          {status !== "idle" && (
            <div className="mt-1.5 h-1 w-full max-w-xs overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => changeSpeed(s)}
              className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                speed === s
                  ? "bg-emerald-400/20 text-emerald-300"
                  : "text-muted hover:text-ink"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>

        {voices.length > 1 && (
          <select
            value={voiceURI}
            onChange={(e) => changeVoice(e.target.value)}
            className="max-w-[140px] rounded-md border border-line bg-background px-2 py-1 text-[11px] text-muted"
            aria-label="Voice"
          >
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name.replace(/Microsoft |Google /, "")}
              </option>
            ))}
          </select>
        )}

        {status !== "idle" && (
          <button
            type="button"
            onClick={stop}
            className="rounded-md px-2 py-1 text-[11px] font-semibold text-muted hover:text-ink"
          >
            Stop
          </button>
        )}
      </div>
      <p className="mt-2 text-[10px] text-faint">
        Audio is generated on-device by your browser — free, private, no account needed.
        Best on Chrome/Edge for natural voices.
      </p>
    </div>
  );
}
