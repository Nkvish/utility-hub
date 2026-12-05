"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw, Play } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const ROWS: Array<Array<{ code: string; label: string; wide?: string }>> = [
  [
    { code: "Escape", label: "Esc" },
    { code: "F1", label: "F1" },
    { code: "F2", label: "F2" },
    { code: "F3", label: "F3" },
    { code: "F4", label: "F4" },
    { code: "F5", label: "F5" },
    { code: "F6", label: "F6" },
    { code: "F7", label: "F7" },
    { code: "F8", label: "F8" },
    { code: "F9", label: "F9" },
    { code: "F10", label: "F10" },
    { code: "F11", label: "F11" },
    { code: "F12", label: "F12" },
  ],
  [
    { code: "Backquote", label: "`" },
    { code: "Digit1", label: "1" },
    { code: "Digit2", label: "2" },
    { code: "Digit3", label: "3" },
    { code: "Digit4", label: "4" },
    { code: "Digit5", label: "5" },
    { code: "Digit6", label: "6" },
    { code: "Digit7", label: "7" },
    { code: "Digit8", label: "8" },
    { code: "Digit9", label: "9" },
    { code: "Digit0", label: "0" },
    { code: "Minus", label: "-" },
    { code: "Equal", label: "=" },
    { code: "Backspace", label: "Bksp", wide: "col-span-2" },
  ],
  [
    { code: "Tab", label: "Tab" },
    { code: "KeyQ", label: "Q" },
    { code: "KeyW", label: "W" },
    { code: "KeyE", label: "E" },
    { code: "KeyR", label: "R" },
    { code: "KeyT", label: "T" },
    { code: "KeyY", label: "Y" },
    { code: "KeyU", label: "U" },
    { code: "KeyI", label: "I" },
    { code: "KeyO", label: "O" },
    { code: "KeyP", label: "P" },
    { code: "BracketLeft", label: "[" },
    { code: "BracketRight", label: "]" },
    { code: "Backslash", label: "\\" },
  ],
  [
    { code: "CapsLock", label: "Caps" },
    { code: "KeyA", label: "A" },
    { code: "KeyS", label: "S" },
    { code: "KeyD", label: "D" },
    { code: "KeyF", label: "F" },
    { code: "KeyG", label: "G" },
    { code: "KeyH", label: "H" },
    { code: "KeyJ", label: "J" },
    { code: "KeyK", label: "K" },
    { code: "KeyL", label: "L" },
    { code: "Semicolon", label: ";" },
    { code: "Quote", label: "'" },
    { code: "Enter", label: "Enter", wide: "col-span-2" },
  ],
  [
    { code: "ShiftLeft", label: "Shift" },
    { code: "KeyZ", label: "Z" },
    { code: "KeyX", label: "X" },
    { code: "KeyC", label: "C" },
    { code: "KeyV", label: "V" },
    { code: "KeyB", label: "B" },
    { code: "KeyN", label: "N" },
    { code: "KeyM", label: "M" },
    { code: "Comma", label: "," },
    { code: "Period", label: "." },
    { code: "Slash", label: "/" },
    { code: "ShiftRight", label: "Shift" },
  ],
  [
    { code: "ControlLeft", label: "Ctrl" },
    { code: "MetaLeft", label: "Win" },
    { code: "AltLeft", label: "Alt" },
    { code: "Space", label: "Space", wide: "min-w-[160px] flex-1" },
    { code: "AltRight", label: "Alt" },
    { code: "ControlRight", label: "Ctrl" },
    { code: "ArrowLeft", label: "←" },
    { code: "ArrowUp", label: "↑" },
    { code: "ArrowDown", label: "↓" },
    { code: "ArrowRight", label: "→" },
  ],
];

export default function KeyboardTesterTool() {
  const { executeWithAuth } = useTrackTool();
  const [activeSession, setActiveSession] = useState(false);
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [testedCodes, setTestedCodes] = useState<Set<string>>(new Set());
  const [lastEvent, setLastEvent] = useState<{
    key: string;
    code: string;
    keyCode: number;
  } | null>(null);

  useEffect(() => {
    if (!activeSession) return;

    const onDown = (e: KeyboardEvent) => {
      e.preventDefault();
      setPressedCodes((prev) => new Set(prev).add(e.code));
      setTestedCodes((prev) => new Set(prev).add(e.code));
      setLastEvent({ key: e.key, code: e.code, keyCode: e.keyCode });
    };

    const onUp = (e: KeyboardEvent) => {
      e.preventDefault();
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [activeSession]);

  const handleStart = async () => {
    await executeWithAuth("keyboard-tester", "tech", () => {
      setActiveSession(true);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!activeSession ? (
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <Play className="h-4 w-4" />
            <span>Start Keyboard Test</span>
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              Listening for keystrokes ({testedCodes.size} keys tested)
            </span>
            <button
              type="button"
              onClick={() => {
                setTestedCodes(new Set());
                setPressedCodes(new Set());
                setLastEvent(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        )}

        {lastEvent && (
          <div className="flex items-center gap-3 rounded-xl bg-slate-100 px-3.5 py-2 font-mono text-xs dark:bg-slate-800">
            <span>key: &quot;{lastEvent.key === " " ? "Space" : lastEvent.key}&quot;</span>
            <span>code: {lastEvent.code}</span>
            <span>which: {lastEvent.keyCode}</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="min-w-[680px] space-y-2">
          {ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-1.5">
              {row.map((k) => {
                const isDown = pressedCodes.has(k.code);
                const isTested = testedCodes.has(k.code);
                return (
                  <div
                    key={k.code}
                    className={`flex h-11 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition ${
                      k.wide ? k.wide : "flex-1"
                    } ${
                      isDown
                        ? "border-brand-600 bg-brand-600 text-white scale-95"
                        : isTested
                        ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200"
                        : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {k.label}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
