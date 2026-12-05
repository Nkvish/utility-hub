"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const PASSAGES = [
  "Great software feels effortless because someone cared deeply about clarity, speed, and removing unnecessary friction from every single interaction.",
  "Privacy-first web applications keep user files on the local device, turning every modern browser into a fast, zero-cost computing workstation.",
  "Consistent daily practice builds remarkable skill over time. Even fifteen focused minutes each morning compounds into fluency within a few months.",
];

export default function TypingTestTool() {
  const { executeWithAuth, trackTool } = useTrackTool();
  const [duration, setDuration] = useState<30 | 60 | 120>(60);
  const [passageIndex, setPassageIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const target = PASSAGES[passageIndex];

  useEffect(() => {
    if (!started || finished) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setFinished(true);
          setStarted(false);
          trackTool("typing-test", "fun", { duration });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [started, finished, duration, trackTool]);

  const handleStart = async () => {
    await executeWithAuth("typing-test", "fun", () => {
      setTyped("");
      setFinished(false);
      setTimeLeft(duration);
      setStarted(true);
      setTimeout(() => inputRef.current?.focus(), 50);
    });
  };

  const handleReset = () => {
    setStarted(false);
    setFinished(false);
    setTyped("");
    setTimeLeft(duration);
    setPassageIndex((prev) => (prev + 1) % PASSAGES.length);
  };

  const elapsedSec = Math.max(1, duration - timeLeft);
  let correctChars = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correctChars++;
  }
  const accuracy =
    typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;
  const wpm = Math.round(correctChars / 5 / (elapsedSec / 60));

  const onTypeChange = (val: string) => {
    if (!started || finished) return;
    setTyped(val);
    if (val.length >= target.length) {
      setFinished(true);
      setStarted(false);
      trackTool("typing-test", "fun", { duration, completedEarly: true });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {([30, 60, 120] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              disabled={started}
              onClick={() => {
                setDuration(sec);
                setTimeLeft(sec);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                duration === sec
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-sm font-bold">
          <span className="rounded-xl bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
            Time: {timeLeft}s
          </span>
          <span className="rounded-xl bg-brand-50 px-3 py-1.5 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
            WPM: {started || finished ? wpm : 0}
          </span>
          <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            Accuracy: {accuracy}%
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 font-mono text-base leading-relaxed dark:border-slate-800 dark:bg-slate-900">
        {target.split("").map((ch, idx) => {
          let cls = "text-slate-400";
          if (idx < typed.length) {
            cls =
              typed[idx] === ch
                ? "text-emerald-600 dark:text-emerald-400"
                : "bg-rose-200 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200";
          } else if (idx === typed.length && started) {
            cls = "border-b-2 border-brand-600 text-slate-900 dark:text-white";
          }
          return (
            <span key={idx} className={cls}>
              {ch}
            </span>
          );
        })}
      </div>

      <textarea
        ref={inputRef}
        rows={4}
        disabled={!started || finished}
        value={typed}
        onChange={(e) => onTypeChange(e.target.value)}
        placeholder={
          started
            ? "Start typing the passage above..."
            : "Click 'Start Typing Test' below to begin..."
        }
        className="w-full rounded-xl border border-slate-200 p-4 font-mono text-sm outline-none focus:border-brand-500 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:disabled:bg-slate-900"
      />

      <div className="flex gap-3">
        {!started && (
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <Play className="h-4 w-4" />
            <span>{finished ? "Try Again" : "Start Typing Test"}</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700"
        >
          <RotateCcw className="h-4 w-4" />
          <span>New Passage</span>
        </button>
      </div>
    </div>
  );
}
