"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Circle, Sparkles, Wind } from "lucide-react";

const SAVE_KEY = "utilityhub_life_dash_v1";

interface DashState {
  name: string;
  goals: { id: number; text: string; done: boolean }[];
  note: string;
}

const DEFAULT_DASH: DashState = {
  name: "",
  goals: [
    { id: 1, text: "Finish one high-impact task first", done: false },
    { id: 2, text: "Take a 10-minute screen break", done: false },
    { id: 3, text: "Clear inbox before wrapping up", done: false },
  ],
  note: "",
};

export default function LifeDashboardTool() {
  const [now, setNow] = useState(() => new Date());
  const [state, setState] = useState<DashState>(DEFAULT_DASH);
  const [loaded, setLoaded] = useState(false);
  const [breathing, setBreathing] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) setState({ ...DEFAULT_DASH, ...JSON.parse(raw) });
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, loaded]);

  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-5">
      {/* Calm Clock Hero */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-cyan-950 p-7 text-center text-white shadow-lg">
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-300">
          {now.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <p className="mt-2 font-mono text-5xl font-extrabold tabular-nums sm:text-6xl">
          {now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
        </p>
        <p className="mt-2 text-lg font-semibold text-slate-200">
          {greeting}
          {state.name ? `, ${state.name}` : ""}. Stay calm and focused.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <input
            type="text"
            value={state.name}
            onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))}
            placeholder="Your first name..."
            className="w-44 rounded-xl bg-white/10 px-3 py-1.5 text-center text-xs text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <button
            type="button"
            onClick={() => setBreathing((b) => !b)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/20 px-3.5 py-1.5 text-xs font-bold text-cyan-200 ring-1 ring-cyan-400/40"
          >
            <Wind className="h-3.5 w-3.5" />
            {breathing ? "Stop Breathe" : "Calm Breath"}
          </button>
        </div>
        {breathing && (
          <p className="mt-4 animate-pulse text-sm font-bold text-emerald-300">
            Inhale slowly 4s · Hold 4s · Exhale 4s
          </p>
        )}
      </div>

      {/* Intentions + Scratchpad */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-black/[0.06] bg-white p-5 dark:border-cyan-500/20 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Top 3 Daily Intentions
          </div>
          <div className="space-y-2.5">
            {state.goals.map((g) => (
              <div key={g.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      goals: s.goals.map((item) =>
                        item.id === g.id ? { ...item, done: !item.done } : item
                      ),
                    }))
                  }
                  className="text-brand-600 dark:text-cyan-400"
                >
                  {g.done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <Circle className="h-5 w-5" />
                  )}
                </button>
                <input
                  type="text"
                  value={g.text}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      goals: s.goals.map((item) =>
                        item.id === g.id ? { ...item, text: e.target.value } : item
                      ),
                    }))
                  }
                  className={`flex-1 bg-transparent text-sm outline-none ${
                    g.done ? "text-slate-400 line-through" : "text-slate-800 dark:text-slate-100"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2 rounded-2xl border border-black/[0.06] bg-white p-5 dark:border-cyan-500/20 dark:bg-slate-900">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Today&apos;s Scratchpad
          </p>
          <textarea
            value={state.note}
            onChange={(e) => setState((s) => ({ ...s, note: e.target.value }))}
            rows={5}
            placeholder="Jot quick thoughts, reminders, or reflections (auto-saved locally)..."
            className="w-full resize-none rounded-xl border border-black/[0.06] bg-slate-50 p-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      </div>
    </div>
  );
}
