"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Flame, Check } from "lucide-react";

const SAVE_KEY = "utilityhub_habits_v1";

interface Habit {
  id: string;
  name: string;
  days: Record<string, boolean>;
}

function isoDay(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().slice(0, 10);
}

function calcStreak(days: Record<string, boolean>): number {
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    if (days[isoDay(i)]) streak++;
    else if (i === 0) continue;
    else break;
  }
  return streak;
}

export default function HabitTrackerTool() {
  const [habits, setHabits] = useState<Habit[]>([
    { id: "h1", name: "Drink 2L Water", days: {} },
    { id: "h2", name: "30m Reading / Learning", days: {} },
    { id: "h3", name: "Walk / Exercise", days: {} },
  ]);
  const [newName, setNewName] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Habit[];
        if (Array.isArray(parsed)) setHabits(parsed);
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(habits));
    } catch {
      // ignore
    }
  }, [habits, loaded]);

  const last7 = Array.from({ length: 7 }, (_, i) => isoDay(6 - i));

  const addHabit = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setHabits((prev) => [
      ...prev,
      { id: String(Date.now()), name: trimmed, days: {} },
    ]);
    setNewName("");
  };

  const toggleDay = (id: string, day: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? { ...h, days: { ...h.days, [day]: !h.days[day] } }
          : h
      )
    );
  };

  const remove = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const todayDone = habits.filter((h) => h.days[isoDay(0)]).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addHabit()}
            placeholder="Add a daily habit (e.g., Meditate 10 min)..."
            className="flex-1 rounded-xl border border-black/[0.08] bg-white px-3.5 py-2 text-sm dark:border-cyan-500/25 dark:bg-slate-900"
          />
          <button
            type="button"
            onClick={addHabit}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>

        <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          Today: {todayDone}/{habits.length} done
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-black/[0.06] bg-white dark:border-slate-800 dark:bg-slate-950/60">
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead>
            <tr className="border-b border-black/[0.06] text-slate-400 dark:border-slate-800">
              <th className="p-3 font-bold">Habit</th>
              {last7.map((d) => (
                <th key={d} className="p-2 text-center font-semibold">
                  {d.slice(5)}
                </th>
              ))}
              <th className="p-3 text-center font-bold">Streak</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {habits.map((h) => {
              const streak = calcStreak(h.days);
              return (
                <tr
                  key={h.id}
                  className="border-b border-black/[0.04] last:border-b-0 dark:border-slate-800/70"
                >
                  <td className="p-3 font-semibold text-slate-800 dark:text-slate-100">
                    {h.name}
                  </td>
                  {last7.map((d) => {
                    const done = Boolean(h.days[d]);
                    return (
                      <td key={d} className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => toggleDay(h.id, d)}
                          className={`mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                            done
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-slate-300 bg-slate-50 hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900"
                          }`}
                          aria-label={`Toggle ${h.name} on ${d}`}
                        >
                          {done && <Check className="h-3.5 w-3.5" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="p-3 text-center">
                    <span className="inline-flex items-center gap-1 font-bold text-orange-600 dark:text-orange-400">
                      <Flame className="h-3.5 w-3.5" /> {streak}d
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove(h.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      aria-label="Delete habit"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-400">
        Stored privately in your browser&apos;s localStorage — zero account required.
      </p>
    </div>
  );
}
