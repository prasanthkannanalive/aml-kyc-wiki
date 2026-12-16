"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/*
 * ChapterAudio — narrated chapters, two engines:
 *  1. Studio MP3 (preferred): Piper TTS open-source narration pre-generated
 *     per chapter and hosted as GitHub release assets — natural voice,
 *     real progress, speed control.
 *  2. Browser SpeechSynthesis (fallback): on-device TTS when the MP3
 *     isn't available yet or fails to load. This engine also powers
 *     "follow along": the section being read is highlighted and
 *     auto-scrolled into view.
 *
 * The player is a fixed top bar. It publishes its height as the
 * --audio-bar-h CSS variable so sticky bars (ReaderBar) and immersive
 * surfaces (training player) can offset themselves.
 * Speed/voice prefs persist in localStorage.
 */

const AUDIO_BASE =
  "https://github.com/prasanthkannanalive/aml-kyc-wiki/releases/download/chapter-audio-v1";
const LS_SPEED = "chapter-audio-speed";
const LS_VOICE = "chapter-audio-voice";
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const MP3_SKIP_SEC = 15;

type Engine = "mp3" | "synth" | "none";
type Status = "idle" | "playing" | "paused";
type Block = { el: HTMLElement; text: string };

function collectBlocks(root: HTMLElement): Block[] {
  const els = root.querySelectorAll("h2, h3, h4, h5, p, li, blockquote, td, th");
  const blocks: Block[] = [];
  els.forEach((el) => {
    if (el.closest("pre, code, .group, nav, [data-no-narrate]")) return;
    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (text.length > 2) blocks.push({ el: el as HTMLElement, text });
  });
  return blocks;
}

const narrationRoot = () =>
  (document.querySelector("[data-narrate]") ??
    document.querySelector("article")) as HTMLElement | null;

const fmt = (s: number) =>
  !isFinite(s) || s <= 0
    ? "…"
    : s >= 3600
      ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`
      : s >= 60
        ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`
        : `${Math.round(s)}s`;

function Icon({ d, size = 14 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="currentColor" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const ICONS = {
  play: "M3 1.5v11l9-5.5-9-5.5z",
  pause: "M2 1h3.5v12H2zM8.5 1H12v12H8.5z",
  stop: "M2.5 2.5h9v9h-9z",
  prev: "M11.5 1.5v11l-8-5.5 8-5.5zM2 1.5h2v11H2z",
  next: "M2.5 1.5v11l8-5.5-8-5.5zM10 1.5h2v11h-2z",
};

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
  const mediaKey = slug && num ? `${slug}__${num}` : (pathname ?? "");

  const [engine, setEngine] = useState<Engine>("none");
  const [status, setStatus] = useState<Status>("idle");
  const [speed, setSpeed] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [timeInfo, setTimeInfo] = useState({ cur: 0, dur: 0 });
  const [curLabel, setCurLabel] = useState("");
  const [closed, setClosed] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blocksRef = useRef<Block[]>([]);
  const idxRef = useRef(0);
  const statusRef = useRef<Status>("idle");
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const speedRef = useRef(1);
  const engineRef = useRef<Engine>("none");
  const highlightRef = useRef<HTMLElement | null>(null);
  const followRef = useRef(true);
  const resumeRef = useRef(false);
  const speakFromRef = useRef<(i: number) => void>(() => {});
  const followTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const synthSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    statusRef.current = status;
    engineRef.current = engine;
  });

  /* ---------- follow-along: pause auto-scroll briefly on manual scroll ---------- */
  useEffect(() => {
    const onScroll = () => {
      followRef.current = false;
      if (followTimer.current) clearTimeout(followTimer.current);
      followTimer.current = setTimeout(() => {
        followRef.current = true;
      }, 5000);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (followTimer.current) clearTimeout(followTimer.current);
    };
  }, []);

  /* ---------- per-chapter closed state (session) ---------- */
  useEffect(() => {
    try {
      const v = sessionStorage.getItem(`ca-closed:${mediaKey}`) === "1";
      queueMicrotask(() => setClosed(v));
    } catch {
      queueMicrotask(() => setClosed(false));
    }
  }, [mediaKey]);

  /* ---------- bar height -> --audio-bar-h so sticky chrome can offset ---------- */
  useEffect(() => {
    const el = barRef.current;
    if (!el || engine === "none") return;
    const root = document.documentElement;
    const apply = () =>
      root.style.setProperty("--audio-bar-h", `${el.offsetHeight}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--audio-bar-h");
    };
  }, [engine]);

  /* ---------- speed / voice prefs ---------- */
  useEffect(() => {
    try {
      const s = parseFloat(localStorage.getItem(LS_SPEED) ?? "1");
      const voice = localStorage.getItem(LS_VOICE) ?? "";
      queueMicrotask(() => {
        if (SPEEDS.includes(s)) {
          setSpeed(s);
          speedRef.current = s;
        }
        setVoiceURI(voice);
      });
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

  /* ---------- highlight helpers ---------- */
  const clearHighlight = useCallback(() => {
    highlightRef.current?.classList.remove("now-reading");
    highlightRef.current = null;
  }, []);

  const highlight = useCallback((block: Block | null) => {
    clearHighlight();
    if (!block) return;
    block.el.classList.add("now-reading");
    highlightRef.current = block.el;
    if (followRef.current) {
      block.el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [clearHighlight]);

  /* ---------- pick engine: try MP3, fall back to synth ---------- */
  useEffect(() => {
    const autoResume = resumeRef.current;
    resumeRef.current = false;
    queueMicrotask(() => {
      setStatus("idle");
      setProgress({ done: 0, total: 0 });
      setCurLabel("");
    });
    idxRef.current = 0;
    clearHighlight();
    if (!mp3Url) {
      // global mount: only chapter/training surfaces have narration —
      // everywhere else the player stays hidden
      queueMicrotask(() => setEngine("none"));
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
      if (autoResume) {
        void a.play();
        setStatus("playing");
      }
    };
    const onErr = () => {
      // MP3 not generated yet or network blocked -> browser TTS fallback
      setEngine(synthSupported ? "synth" : "none");
      a.src = "";
      if (autoResume && synthSupported && blocksRef.current.length) {
        setStatus("playing");
        speakFromRef.current(0);
      }
    };
    const onTime = () =>
      setTimeInfo({ cur: a.currentTime, dur: a.duration || 0 });
    const onEnded = () => {
      resumeRef.current = false;
      setStatus("idle");
      setTimeInfo({ cur: 0, dur: a.duration || 0 });
    };

    a.addEventListener("loadedmetadata", onMeta, { once: true });
    a.addEventListener("error", onErr, { once: true });
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnded);

    // collect synth blocks anyway (needed if we fall back)
    const root = narrationRoot();
    if (root) {
      const blocks = collectBlocks(root);
      blocksRef.current = blocks;
      const words = blocks.map((b) => b.text).join(" ").split(/\s+/).filter(Boolean).length;
      queueMicrotask(() => {
        setProgress({ done: 0, total: blocks.length });
        setTimeInfo((t) => ({ ...t, dur: t.dur || (words / 150) * 60 }));
      });
    }

    return () => {
      a.pause();
      a.removeAttribute("src");
      a.load();
      audioRef.current = null;
      if (engineRef.current === "synth") window.speechSynthesis.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mp3Url]);

  /* ---------- synth engine ---------- */
  const speakFrom = useCallback(
    (idx: number) => {
      const synth = window.speechSynthesis;
      synth.cancel();
      const speakNext = (i: number) => {
        if (i >= blocksRef.current.length) {
          setStatus("idle");
          idxRef.current = 0;
          clearHighlight();
          return;
        }
        idxRef.current = i;
        const block = blocksRef.current[i];
        highlight(block);
        setCurLabel(block.text.slice(0, 90));
        const u = new SpeechSynthesisUtterance(block.text);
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
    },
    [highlight, clearHighlight]
  );

  useEffect(() => {
    speakFromRef.current = speakFrom;
  });

  /* ---------- controls ---------- */
  function toggle() {
    if (engine === "none") return;
    if (engine === "mp3") {
      const a = audioRef.current;
      if (!a) return;
      if (status === "playing") {
        a.pause();
        resumeRef.current = false;
        setStatus("paused");
      } else {
        resumeRef.current = true;
        void a.play();
        setStatus("playing");
      }
    } else {
      const synth = window.speechSynthesis;
      if (status === "playing") {
        synth.pause();
        resumeRef.current = false;
        setStatus("paused");
      } else if (status === "paused") {
        synth.resume();
        resumeRef.current = true;
        setStatus("playing");
      } else {
        const start =
          idxRef.current > 0 && idxRef.current < blocksRef.current.length
            ? idxRef.current
            : 0;
        resumeRef.current = true;
        setStatus("playing");
        speakFrom(start);
      }
    }
  }

  function stop() {
    resumeRef.current = false;
    if (engine === "mp3" && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    } else if (engine === "synth") {
      window.speechSynthesis.cancel();
      idxRef.current = 0;
    }
    setStatus("idle");
    setCurLabel("");
    clearHighlight();
    if (engine === "synth") setProgress({ done: 0, total: blocksRef.current.length });
  }

  function skip(dir: -1 | 1) {
    if (engine === "mp3") {
      const a = audioRef.current;
      if (!a) return;
      a.currentTime = Math.min(
        Math.max(0, a.currentTime + dir * MP3_SKIP_SEC),
        a.duration || Infinity
      );
      return;
    }
    if (engine !== "synth") return;
    const next = Math.min(
      Math.max(0, idxRef.current + dir),
      Math.max(0, blocksRef.current.length - 1)
    );
    if (status === "idle") {
      resumeRef.current = true;
      setStatus("playing");
    }
    speakFrom(next);
  }

  function closePlayer() {
    stop();
    try {
      sessionStorage.setItem(`ca-closed:${mediaKey}`, "1");
    } catch {}
    setClosed(true);
  }

  function reopenPlayer() {
    try {
      sessionStorage.removeItem(`ca-closed:${mediaKey}`);
    } catch {}
    setClosed(false);
  }

  /** switch from studio MP3 to synced on-device voice for follow-along */
  function useSyncVoice() {
    if (engine !== "mp3") return;
    audioRef.current?.pause();
    const root = narrationRoot();
    if (root) {
      blocksRef.current = collectBlocks(root);
      const words = blocksRef.current
        .map((b) => b.text)
        .join(" ")
        .split(/\s+/)
        .filter(Boolean).length;
      setProgress({ done: 0, total: blocksRef.current.length });
      setTimeInfo((t) => ({ ...t, dur: (words / 150) * 60 }));
    }
    setEngine("synth");
    resumeRef.current = true;
    setStatus("playing");
    speakFrom(0);
  }

  function jumpToCurrent() {
    const el = highlightRef.current;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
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

  if (closed) {
    return (
      <button
        type="button"
        onClick={reopenPlayer}
        className="fixed bottom-32 right-4 z-[60] flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-surface px-3.5 py-2 text-[11px] font-semibold text-emerald-300 shadow-lg shadow-black/30 backdrop-blur transition-colors hover:bg-emerald-400/10"
        aria-label="Reopen audio player"
      >
        ♪ Audio
      </button>
    );
  }

  const pct =
    engine === "mp3" && timeInfo.dur > 0
      ? Math.round((timeInfo.cur / timeInfo.dur) * 100)
      : progress.total > 0
        ? Math.round((progress.done / progress.total) * 100)
        : 0;

  const label =
    engine === "synth" && curLabel
      ? curLabel
      : engine === "mp3"
        ? "Studio narration"
        : "Listen to this chapter";

  return (
    <div
      ref={barRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-line bg-background/90 backdrop-blur"
      role="region"
      aria-label="Chapter audio player"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2">
        <button
          type="button"
          onClick={toggle}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-zinc-950 transition-transform hover:scale-105"
          aria-label={status === "playing" ? "Pause audio" : "Play audio"}
        >
          <Icon d={status === "playing" ? ICONS.pause : ICONS.play} />
        </button>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => skip(-1)}
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            aria-label={engine === "mp3" ? "Back 15 seconds" : "Previous section"}
            title={engine === "mp3" ? "Back 15s" : "Previous section"}
          >
            <Icon d={ICONS.prev} />
          </button>
          <button
            type="button"
            onClick={() => skip(1)}
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            aria-label={engine === "mp3" ? "Forward 15 seconds" : "Next section"}
            title={engine === "mp3" ? "Forward 15s" : "Next section"}
          >
            <Icon d={ICONS.next} />
          </button>
        </div>

        <button
          type="button"
          onClick={jumpToCurrent}
          className="min-w-0 flex-1 truncate text-left text-xs font-medium text-body hover:text-emerald-300"
          title="Jump to the section being read"
        >
          {status === "idle" ? label : `▸ ${label}`}
        </button>

        <div className="hidden w-28 shrink-0 sm:block">
          <div className="h-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-0.5 text-right font-mono text-[9px] text-faint">
            {engine === "mp3"
              ? `${fmt(timeInfo.cur)} / ${fmt(timeInfo.dur)}`
              : `${progress.done}/${progress.total}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => changeSpeed(s)}
              className={`rounded px-1.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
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
            className="hidden max-w-[120px] rounded-md border border-line bg-background px-1.5 py-1 text-[10px] text-muted md:block"
            aria-label="Voice"
          >
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name.replace(/Microsoft |Google /, "")}
              </option>
            ))}
          </select>
        )}

        {engine === "mp3" && (
          <button
            type="button"
            onClick={useSyncVoice}
            className="shrink-0 rounded-md border border-emerald-400/40 px-2 py-1 text-[10px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/10"
            title="Switch to on-device voice with follow-along highlighting"
          >
            Follow along
          </button>
        )}

        <button
          type="button"
          onClick={closePlayer}
          className="flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold text-muted hover:text-ink"
          aria-label="Close audio player"
          title="Close player"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M1 1l8 8M9 1l-8 8" />
          </svg>
          <span className="hidden sm:inline">Close</span>
        </button>

        {status !== "idle" && (
          <button
            type="button"
            onClick={stop}
            className="flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold text-muted hover:text-ink"
            aria-label="Stop audio"
          >
            <Icon d={ICONS.stop} size={10} />
            <span className="hidden sm:inline">Stop</span>
          </button>
        )}
      </div>
      {engine === "synth" && (
        <p className="border-t border-line/50 px-4 py-0.5 text-center text-[9px] text-faint">
          Follow mode — the section being read is highlighted and kept in view.
        </p>
      )}
    </div>
  );
}
