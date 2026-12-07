"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, CheckCircle2, Plus } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

type TimerMode = "focus" | "short" | "long";

const MODE_DEFAULTS: Record<TimerMode, { label: string; mins: number }> = {
  focus: { label: "Focus (25m)", mins: 25 },
  short: { label: "Short Break (5m)", mins: 5 },
  long: { label: "Long Break (15m)", mins: 15 },
};

function playChime() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // ignore audio block
  }
}

export default function PomodoroTimerTool() {
  const { executeWithAuth } = useTrackTool();
  const [mode, setMode] = useState<TimerMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [taskInput, setTaskInput] = useState("");
  const [completedLog, setCompletedLog] = useState<
    Array<{ id: string; label: string; completedAt: string }>
  >([]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          playChime();
          setCompletedLog((logs) => [
            {
              id: crypto.randomUUID(),
              label: `${MODE_DEFAULTS[mode].label}${
                taskInput.trim() ? ` — ${taskInput.trim()}` : ""
              }`,
              completedAt: new Date().toLocaleTimeString(),
            },
            ...logs,
          ]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, taskInput]);

  const switchMode = (next: TimerMode) => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(MODE_DEFAULTS[next].mins * 60);
  };

  const handleStartPause = async () => {
    if (running) {
      setRunning(false);
      return;
    }
    await executeWithAuth(
      "pomodoro-timer",
      "time",
      () => {
        if (secondsLeft === 0) setSecondsLeft(MODE_DEFAULTS[mode].mins * 60);
        setRunning(true);
      },
      { mode }
    );
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="flex flex-col items-center justify-center space-y-6 rounded-2xl border border-slate-200 bg-slate-50 p-8 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-7">
        <div className="flex flex-wrap justify-center gap-2">
          {(Object.keys(MODE_DEFAULTS) as TimerMode[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => switchMode(k)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                mode === k
                  ? "bg-brand-600 text-white shadow-sm"
                  : "bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {MODE_DEFAULTS[k].label}
            </button>
          ))}
        </div>

        <div className="font-mono text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-7xl">
          {mm}:{ss}
        </div>

        <input
          type="text"
          value={taskInput}
          onChange={(e) => setTaskInput(e.target.value)}
          placeholder="What are you focusing on? (optional)"
          className="w-full max-w-md rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-sm dark:border-slate-700 dark:bg-slate-900"
        />

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleStartPause}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{running ? "Pause" : "Start Timer"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(MODE_DEFAULTS[mode].mins * 60);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-800 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">Session Log ({completedLog.length})</h3>
          <button
            type="button"
            onClick={() =>
              setCompletedLog((prev) => [
                {
                  id: crypto.randomUUID(),
                  label: taskInput.trim() || "Manual Focus Session",
                  completedAt: new Date().toLocaleTimeString(),
                },
                ...prev,
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold hover:bg-slate-200 dark:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Log Now
          </button>
        </div>
        {completedLog.length === 0 ? (
          <p className="text-xs text-slate-500">
            Completed Pomodoro blocks and logged tasks appear here.
          </p>
        ) : (
          <ul className="max-h-72 space-y-2 overflow-y-auto">
            {completedLog.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
              >
                <span className="inline-flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {item.label}
                </span>
                <span className="text-slate-400">{item.completedAt}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
