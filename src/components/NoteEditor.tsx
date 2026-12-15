"use client";

import { useEffect, useRef } from "react";

/* Lightweight rich-note editor — contenteditable with a small toolbar.
   Stores simple HTML in the same `text` field notes already use. */

const TEXT_COLORS = ["#e2e8f0", "#34d399", "#38bdf8", "#fbbf24", "#fb7185", "#a78bfa"];
const HILITES = ["#fbbf24", "#34d399", "#38bdf8", "#fb7185"];

/** Strip anything dangerous from note HTML before it is saved/rendered. */
export function sanitizeNoteHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<style[\s\S]*?<\/style\s*>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["']?)\s*javascript:[^"'\s>]*\2/gi, "$1=$2#$2")
    .slice(0, 8000);
}

export default function NoteEditor({
  value,
  onChange,
  placeholder,
  minRows = 6,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minRows?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lastEmitted = useRef(value);

  // hydrate editor when the stored value changes externally (load / clear)
  useEffect(() => {
    if (ref.current && value !== lastEmitted.current) {
      // legacy plain-text notes: preserve line breaks as <br>
      ref.current.innerHTML = value.includes("<")
        ? value
        : value.replace(/\n/g, "<br>");
      lastEmitted.current = value;
    }
  }, [value]);

  const emit = () => {
    const html = ref.current?.innerHTML ?? "";
    lastEmitted.current = html;
    onChange(sanitizeNoteHtml(html));
  };

  const cmd = (command: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  const btn =
    "rounded px-1.5 py-0.5 text-[11px] font-bold text-muted transition-colors hover:bg-surface hover:text-ink";

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-background/60 focus-within:border-sky-400/50">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line/60 bg-surface/50 px-1.5 py-1">
        <button type="button" className={btn} onClick={() => cmd("bold")} title="Bold" aria-label="Bold">
          <b>B</b>
        </button>
        <button type="button" className={btn} onClick={() => cmd("italic")} title="Italic" aria-label="Italic">
          <i>I</i>
        </button>
        <button type="button" className={btn} onClick={() => cmd("underline")} title="Underline" aria-label="Underline">
          <u>U</u>
        </button>
        <span className="mx-1 h-3.5 w-px bg-line" />
        {TEXT_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            title={`Text ${c}`}
            aria-label={`Text color ${c}`}
            onClick={() => cmd("foreColor", c)}
            className="h-4 w-4 rounded-full border border-line transition-transform hover:scale-110"
            style={{ backgroundColor: c }}
          />
        ))}
        <span className="mx-1 h-3.5 w-px bg-line" />
        {HILITES.map((c) => (
          <button
            key={c}
            type="button"
            title={`Highlight ${c}`}
            aria-label={`Highlight ${c}`}
            onClick={() => cmd("hiliteColor", c)}
            className="h-4 w-4 rounded-full border border-line transition-transform hover:scale-110"
            style={{ backgroundColor: c, opacity: 0.85 }}
          />
        ))}
        <span className="mx-1 h-3.5 w-px bg-line" />
        <button type="button" className={btn} onClick={() => cmd("insertUnorderedList")} title="Bullet list" aria-label="Bullet list">
          •≡
        </button>
        <button type="button" className={btn} onClick={() => cmd("insertOrderedList")} title="Numbered list" aria-label="Numbered list">
          1≡
        </button>
        <button type="button" className={btn} onClick={() => cmd("removeFormat")} title="Clear formatting" aria-label="Clear formatting">
          Tx
        </button>
      </div>
      {/* editable area */}
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emit}
        className="note-editor w-full resize-y px-3 py-2 text-sm leading-6 text-body outline-none [&:empty]:before:pointer-events-none [&:empty]:before:text-faint [&:empty]:before:content-[attr(data-placeholder)]"
        style={{ minHeight: `${minRows * 1.6}rem` }}
      />
    </div>
  );
}
