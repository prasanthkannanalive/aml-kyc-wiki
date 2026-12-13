"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/*
 * ChapterAudio — narrated chapters, two engines:
 *  1. Studio MP3 (preferred): Piper TTS open-source narration pre-generated
 *     per chapter and hosted as GitHub release assets — natural voice,
 *     real progress, speed control.
 *  2. Browser SpeechSynthesis (fallback): on-device TTS when the MP3
 *     isn't available yet or fails to load.
 * Speed persists in localStorage.
 */

const AUDIO_BASE =
  "https://github.com/prasanthkannanalive/aml-kyc-wiki/releases/download/chapter-audio-v1";
const LS_SPEED = "chapter-audio-speed";
const LS_VOICE = "chapter-audio-voice";
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

type Engine = "mp3" | "synth" | "none";
type Status = "idle" | "playing" | "paused";

function collectBlocks(article: HTMLElement): string[] {
  const els = article.querySelectorAll("h2, h3, h4, h5, p, li, blockquote, td, th");
  const blocks: string[] = [];
  els.forEach((el) => {
    if (el.closest("pre, code, .group, nav")) return;
    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (text.length > 2) blocks.push(text);
  });
  return blocks;
}

const fmt = (s: number) =>
  !isFinite(s) || s <= 0
    ? "…"
    : s >= 3600
      ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`
      : s >= 60
        ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`
        : `${Math.round(s)}s`;

export default function ChapterAudio({
  chapter,
}: {
  /** explicit chapter for embedded players (e.g. /training) — overrides pathname */
  chapter?: { slug: string; num: string };
} = {}) {
  const pathname = usePathname();
  const m = pathname?.match(/^\/courses\/([^/]+)\/chapters\/([^/]+)/);
  const slug = chapter?.slug ?? m?.[1];
  const num = chapter?.num ?? m?.[2];
  const mp3Url = slug && num ? `${AUDIO_BASE}/${slug}__${num}.mp3` : null;

  const [engine, setEngine] = useState<Engine>("none");
  const [status, setStatus] = useState<Status>("idle");
  const [speed, setSpeed] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [timeInfo, setTimeInfo] = useState({ cur: 0, dur: 0 });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blocksRef = useRef<string[]>([]);
  const idxRef = useRef(0);
  const statusRef = useRef<Status>("idle");
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const speedRef = useRef(1);
  const engineRef = useRef<Engine>("none");
  const synthSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  statusRef.current = status;
  engineRef.current = engine;

  /* ---------- speed / voice prefs ---------- */
  useEffect(() => {
    try {
      const s = parseFloat(localStorage.getItem(LS_SPEED) ?? "1");
      if (SPEEDS.includes(s)) {
        setSpeed(s);
        speedRef.current = s;
      }
      setVoiceURI(localStorage.getItem(LS_VOICE) ?? "");
    } catch {}
    if (synthSupported) {
      const load = () =>
        setVoices(
          window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"))
        );
      load();
      window.speechSynthesis.addEventListener?.("voiceschanged", load);
      return () => {
        window.speechSynthesis.cancel();
        window.speechSynthesis.removeEventListener?.("voiceschanged", load);
      };
    }
  }, [synthSupported]);

  useEffect(() => {
    if (!voices.length) return;
    voiceRef.current =
      voices.find((v) => v.voiceURI === voiceURI) ??
      voices.find((v) => /google/i.test(v.name)) ??
      voices.find((v) => v.default) ??
      voices[0];
  }, [voices, voiceURI]);

  /* ---------- pick engine: try MP3, fall back to synth ---------- */
  useEffect(() => {
    if (!mp3Url) {
      setEngine(synthSupported ? "synth" : "none");
      return;
    }
    const a = new Audio();
    a.preload = "metadata";
    a.src = mp3Url;
    audioRef.current = a;

    const onMeta = () => {
      setEngine("mp3");
      a.playbackRate = speedRef.current;
      setTimeInfo({ cur: 0, dur: a.duration });
    };
    const onErr = () => {
      // MP3 not generated yet or network blocked -> browser TTS fallback
      setEngine(synthSupported ? "synth" : "none");
      a.src = "";
    };
    const onTime = () =>
      setTimeInfo({ cur: a.currentTime, dur: a.duration || 0 });
    const onEnded = () => {
      setStatus("idle");
      setTimeInfo({ cur: 0, dur: a.duration || 0 });
    };

    a.addEventListener("loadedmetadata", onMeta, { once: true });
    a.addEventListener("error", onErr, { once: true });
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnded);

    // collect synth blocks anyway (needed if we fall back) — prefer an
    // explicit [data-narrate] scope (training player) over the whole article
    setStatus("idle");
    setProgress({ done: 0, total: 0 });
    const root =
      document.querySelector("[data-narrate]") ?? document.querySelector("article");
    if (root) {
      const blocks = collectBlocks(root as HTMLElement);
      blocksRef.current = blocks;
      const words = blocks.join(" ").split(/\s+/).filter(Boolean).length;
      setProgress({ done: 0, total: blocks.length });
      setTimeInfo((t) => ({ ...t, dur: t.dur || (words / 150) * 60 }));
    }

    return () => {
      a.pause();
      a.removeAttribute("src");
      a.load();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mp3Url]);

  /* ---------- synth engine ---------- */
  const speakFrom = useCallback((idx: number) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const speakNext = (i: number) => {
      if (i >= blocksRef.current.length) {
        setStatus("idle");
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
  }, []);

  /* ---------- controls ---------- */
  function toggle() {
    if (engine === "none") return;
    if (engine === "mp3") {
      const a = audioRef.current;
      if (!a) return;
      if (status === "playing") {
        a.pause();
        setStatus("paused");
      } else {
        void a.play();
        setStatus("playing");
      }
    } else {
      const synth = window.speechSynthesis;
      if (status === "playing") {
        synth.pause();
        setStatus("paused");
      } else if (status === "paused") {
        synth.resume();
        setStatus("playing");
      } else {
        const start =
          idxRef.current > 0 && idxRef.current < blocksRef.current.length
            ? idxRef.current
            : 0;
        setStatus("playing");
        speakFrom(start);
      }
    }
  }

  function stop() {
    if (engine === "mp3" && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    } else if (engine === "synth") {
      window.speechSynthesis.cancel();
      idxRef.current = 0;
    }
    setStatus("idle");
    if (engine === "synth") setProgress({ done: 0, total: blocksRef.current.length });
  }

  function changeSpeed(s: number) {
    setSpeed(s);
    speedRef.current = s;
    try {
      localStorage.setItem(LS_SPEED, String(s));
    } catch {}
    if (audioRef.current && engine === "mp3") audioRef.current.playbackRate = s;
    if (status !== "idle" && engine === "synth") {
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

  if (engine === "none") return null;

  const pct =
    engine === "mp3" && timeInfo.dur > 0
      ? Math.round((timeInfo.cur / timeInfo.dur) * 100)
      : progress.total > 0
        ? Math.round((progress.done / progress.total) * 100)
        : 0;

  return (
    <div className="mt-6 rounded-xl border border-line bg-surface/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-zinc-950 transition-transform hover:scale-105"
          aria-label={status === "playing" ? "Pause audio" : "Play audio"}
        >
          {status === "playing" ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1" width="3.5" height="12" rx="1"/><rect x="8.5" y="1" width="3.5" height="12" rx="1"/></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.5v11l9-5.5-9-5.5z"/></svg>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            {status === "playing"
              ? "Listening…"
              : status === "paused"
                ? "Paused"
                : "Listen to this chapter"}
            {engine === "mp3" && (
              <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-emerald-300">
                Studio voice
              </span>
            )}
          </p>
          <p className="text-xs text-muted">
            {engine === "mp3"
              ? `${fmt(timeInfo.cur)} / ${fmt(timeInfo.dur)}`
              : `~${fmt((progress.total / 150) * 60 / speed)} · ${progress.done}/${progress.total} sections`}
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

        {engine === "synth" && voices.length > 1 && (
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
        {engine === "mp3"
          ? "Narrated audio — open-source Piper voice, generated from the chapter text."
          : "Audio is generated on-device by your browser — free, private, no account needed. Best on Chrome/Edge."}
      </p>
    </div>
  );
}
