"use client";

import { useMemo, useRef, useState } from "react";
import {
  colToNum,
  computeSheet,
  formatValue,
  normAddr,
  numToCol,
  splitAddr,
  isErr,
  type RawSheet,
} from "@/lib/excel-engine";

const COLS = 20; // A..T
const ROWS = 60;

interface Props {
  data: RawSheet;
  onChange: (d: RawSheet) => void;
  /** task-cell status — amber ring = outstanding, emerald = solved */
  marks?: Record<string, "ok" | "todo">;
}

function addrOf(c: number, r: number) {
  return `${numToCol(c)}${r}`;
}

export default function ExcelSheet({ data, onChange, marks }: Props) {
  const [sel, setSel] = useState("A1");
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const computed = useMemo(() => computeSheet(data), [data]);

  const display = (addr: string): string => {
    const raw = data[addr];
    if (raw === undefined) return "";
    return formatValue(computed.get(normAddr(addr)) ?? null);
  };

  const commit = (addr: string, text: string) => {
    const next = { ...data };
    if (text.trim() === "") delete next[normAddr(addr)];
    else next[normAddr(addr)] = text;
    onChange(next);
  };

  const startEdit = (addr: string, initial?: string) => {
    setSel(addr);
    setEditText(initial ?? data[normAddr(addr)] ?? "");
    setEditing(true);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };

  const move = (dc: number, dr: number) => {
    const [c, r] = splitAddr(sel);
    const nc = Math.min(COLS, Math.max(1, colToNum(c) + dc));
    const nr = Math.min(ROWS, Math.max(1, r + dr));
    setSel(addrOf(nc, nr));
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    if (editing) return;
    const k = e.key;
    if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      startEdit(sel, k);
    } else if (k === "Enter") {
      e.preventDefault();
      move(0, e.shiftKey ? -1 : 1);
    } else if (k === "Tab") {
      e.preventDefault();
      move(e.shiftKey ? -1 : 1, 0);
    } else if (k === "ArrowUp") { e.preventDefault(); move(0, -1); }
    else if (k === "ArrowDown") { e.preventDefault(); move(0, 1); }
    else if (k === "ArrowLeft") { e.preventDefault(); move(-1, 0); }
    else if (k === "ArrowRight") { e.preventDefault(); move(1, 0); }
    else if (k === "Backspace" || k === "Delete") {
      e.preventDefault();
      commit(sel, "");
    } else if (k === "Escape") {
      setEditing(false);
    }
  };

  const cellValue = display(sel);
  const cellRaw = data[normAddr(sel)] ?? "";

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-[#0d1117]">
      {/* formula bar */}
      <div className="flex items-center gap-2 border-b border-line bg-surface/60 px-2 py-1.5">
        <span className="w-14 shrink-0 rounded border border-line bg-surface px-2 py-1 text-center font-mono text-xs font-bold text-emerald-300">
          {sel}
        </span>
        <span className="font-mono text-xs italic text-faint">fx</span>
        <input
          value={cellRaw}
          onChange={(e) => commit(sel, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") move(0, 1);
            if (e.key === "Tab") {
              e.preventDefault();
              move(1, 0);
            }
          }}
          placeholder="Type a value or =formula"
          className="min-w-0 flex-1 rounded border border-line bg-surface px-2 py-1 font-mono text-xs text-body outline-none focus:border-emerald-400/60"
          spellCheck={false}
        />
      </div>

      {/* grid */}
      <div
        ref={gridRef}
        tabIndex={0}
        onKeyDown={onGridKey}
        className="min-h-0 flex-1 overflow-auto outline-none"
      >
        <div
          className="grid w-max"
          style={{
            gridTemplateColumns: `44px repeat(${COLS}, 76px)`,
          }}
        >
          {/* column headers */}
          <div className="sticky left-0 top-0 z-20 border-b border-r border-line bg-surface" />
          {Array.from({ length: COLS }, (_, i) => (
            <div
              key={`h${i}`}
              className="sticky top-0 z-10 border-b border-r border-line bg-surface px-1 py-1 text-center font-mono text-[10px] font-semibold text-faint"
            >
              {numToCol(i + 1)}
            </div>
          ))}
          {Array.from({ length: ROWS }, (_, ri) => {
            const r = ri + 1;
            return (
              <div key={`row${r}`} className="contents">
                <div className="sticky left-0 z-10 border-b border-r border-line bg-surface px-1 py-0 text-center font-mono text-[10px] font-semibold leading-7 text-faint">
                  {r}
                </div>
                {Array.from({ length: COLS }, (_, ci) => {
                  const c = ci + 1;
                  const addr = addrOf(c, r);
                  const isSel = sel === addr;
                  const mark = marks?.[normAddr(addr)];
                  const raw = data[addr];
                  const val = display(addr);
                  const err = isErr(computed.get(normAddr(addr)) ?? null);
                  if (editing && isSel) {
                    return (
                      <div
                        key={addr}
                        className="border-b border-r border-emerald-400/50 bg-[#11161d] p-0"
                      >
                        <input
                          ref={inputRef}
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onBlur={() => {
                            commit(addr, editText);
                            setEditing(false);
                          }}
                          onKeyDown={(e) => {
                            e.stopPropagation();
                            if (e.key === "Enter") {
                              e.preventDefault();
                              commit(addr, editText);
                              setEditing(false);
                              move(0, e.shiftKey ? -1 : 1);
                            } else if (e.key === "Tab") {
                              e.preventDefault();
                              commit(addr, editText);
                              setEditing(false);
                              move(e.shiftKey ? -1 : 1, 0);
                            } else if (e.key === "Escape") {
                              setEditing(false);
                            }
                          }}
                          className="h-7 w-full bg-transparent px-1 font-mono text-[11px] text-emerald-200 outline-none"
                          spellCheck={false}
                        />
                      </div>
                    );
                  }
                  return (
                    <div
                      key={addr}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSel(addr);
                        gridRef.current?.focus();
                      }}
                      onDoubleClick={() => startEdit(addr)}
                      title={raw?.startsWith("=") ? raw : undefined}
                      className={`flex h-7 cursor-cell items-center overflow-hidden whitespace-nowrap border-b border-r border-line/50 px-1.5 font-mono text-[11px] leading-7 ${
                        isSel
                          ? "z-10 bg-emerald-400/15 outline outline-2 -outline-offset-2 outline-emerald-400/80"
                          : "bg-[#0d1117] hover:bg-surface/60"
                      } ${err ? "text-red-400" : "text-body"} ${
                        mark === "ok"
                          ? "shadow-[inset_0_0_0_2px_rgba(52,211,153,0.55)]"
                          : mark === "todo"
                            ? "shadow-[inset_0_0_0_2px_rgba(251,191,36,0.4)]"
                            : ""
                      }`}
                    >
                      {val}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* status bar */}
      <div className="flex items-center gap-3 border-t border-line bg-surface/60 px-3 py-1 font-mono text-[10px] text-faint">
        <span className="text-emerald-400">Ready</span>
        <span>{sel}</span>
        <span className="ml-auto truncate">{cellRaw.startsWith("=") ? cellRaw : ""}</span>
      </div>
    </div>
  );
}
