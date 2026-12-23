"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

const SAVE_KEY = "utilityhub_subs_v1";

interface Sub {
  id: string;
  name: string;
  cost: number;
  cycle: "monthly" | "yearly" | "weekly";
  category: string;
}

const DEFAULTS: Sub[] = [
  { id: "1", name: "Streaming Video", cost: 15.49, cycle: "monthly", category: "Entertainment" },
  { id: "2", name: "Music Plan", cost: 11.99, cycle: "monthly", category: "Entertainment" },
  { id: "3", name: "Cloud Storage", cost: 2.99, cycle: "monthly", category: "Cloud" },
  { id: "4", name: "Domain / Hosting", cost: 14, cycle: "yearly", category: "Tech" },
];

function toMonthly(s: Sub): number {
  if (s.cycle === "yearly") return s.cost / 12;
  if (s.cycle === "weekly") return (s.cost * 52) / 12;
  return s.cost;
}

export default function SubscriptionCalcTool() {
  const [subs, setSubs] = useState<Sub[]>(DEFAULTS);
  const [currency, setCurrency] = useState("$");
  const [name, setName] = useState("");
  const [cost, setCost] = useState("");
  const [cycle, setCycle] = useState<Sub["cycle"]>("monthly");
  const [category, setCategory] = useState("Entertainment");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Sub[];
        if (Array.isArray(parsed)) setSubs(parsed);
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(subs));
    } catch {
      // ignore
    }
  }, [subs, loaded]);

  const monthlyTotal = subs.reduce((sum, s) => sum + toMonthly(s), 0);
  const yearlyTotal = monthlyTotal * 12;
  const fiveYearTotal = yearlyTotal * 5;
  const dailyTotal = yearlyTotal / 365;

  const add = () => {
    const c = parseFloat(cost);
    if (!name.trim() || !Number.isFinite(c) || c <= 0) return;
    setSubs((prev) => [
      ...prev,
      { id: String(Date.now()), name: name.trim(), cost: c, cycle, category },
    ]);
    setName("");
    setCost("");
  };

  return (
    <div className="space-y-5">
      {/* Totals Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Monthly", monthlyTotal, "text-brand-600 dark:text-cyan-300"],
          ["Yearly", yearlyTotal, "text-rose-600 dark:text-rose-400"],
          ["Daily Cost", dailyTotal, "text-emerald-600 dark:text-emerald-400"],
          ["5-Year Impact", fiveYearTotal, "text-amber-600 dark:text-amber-400"],
        ].map(([label, val, cls]) => (
          <div
            key={label as string}
            className="rounded-2xl border border-black/[0.06] bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {label as string}
            </p>
            <p className={`mt-1 text-2xl font-extrabold tabular-nums ${cls as string}`}>
              {currency}
              {(val as number).toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      {/* Add Form */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl border border-black/[0.06] bg-slate-50/80 p-3 dark:border-cyan-500/20 dark:bg-slate-950/50 sm:grid-cols-12">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Subscription name..."
          className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs sm:col-span-4 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="number"
          step="0.01"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
          placeholder="Cost"
          className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
        />
        <select
          value={cycle}
          onChange={(e) => setCycle(e.target.value as Sub["cycle"])}
          className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
          <option value="weekly">Weekly</option>
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
        >
          <option>Entertainment</option>
          <option>Tech</option>
          <option>Cloud</option>
          <option>Fitness</option>
          <option>News</option>
          <option>Other</option>
        </select>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-brand-600 px-3 py-2 text-xs font-bold text-white hover:bg-brand-700 sm:col-span-2 dark:bg-cyan-500 dark:text-slate-950"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>

      {/* Currency & List */}
      <div className="flex items-center justify-end gap-2 text-xs">
        <span className="text-slate-500">Currency:</span>
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="rounded-lg border border-black/[0.08] bg-white px-2 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="$">USD ($)</option>
          <option value="₹">INR (₹)</option>
          <option value="€">EUR (€)</option>
          <option value="£">GBP (£)</option>
          <option value="AED ">AED</option>
        </select>
      </div>

      <div className="space-y-2">
        {subs.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.06] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {s.name}
              </p>
              <p className="text-[11px] text-slate-500">
                {s.category} · {currency}
                {s.cost.toFixed(2)} / {s.cycle}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-extrabold text-slate-900 dark:text-cyan-300">
                  {currency}
                  {(toMonthly(s) * 12).toFixed(2)}/yr
                </p>
                <p className="text-[10px] text-slate-400">
                  {currency}
                  {toMonthly(s).toFixed(2)}/mo
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubs((prev) => prev.filter((item) => item.id !== s.id))}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
