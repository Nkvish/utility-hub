"use client";

import React, { useState } from "react";
import { TrendingUp } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

interface YearlyPoint {
  year: number;
  invested: number;
  value: number;
}

export default function SipCompoundTool() {
  const { executeWithAuth } = useTrackTool();
  const [mode, setMode] = useState<"sip" | "lumpsum">("sip");
  const [amount, setAmount] = useState(5000);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [years, setYears] = useState(10);
  const [result, setResult] = useState<{
    invested: number;
    futureValue: number;
    gains: number;
    timeline: YearlyPoint[];
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "sip-compound-calc",
      "finance",
      () => {
        const timeline: YearlyPoint[] = [];
        const rMonthly = annualReturn / 12 / 100;

        if (mode === "sip") {
          let balance = 0;
          let invested = 0;
          for (let y = 1; y <= years; y++) {
            for (let m = 0; m < 12; m++) {
              balance = (balance + amount) * (1 + rMonthly);
              invested += amount;
            }
            timeline.push({ year: y, invested, value: balance });
          }
          setResult({
            invested,
            futureValue: balance,
            gains: balance - invested,
            timeline,
          });
        } else {
          const invested = amount;
          let balance = amount;
          for (let y = 1; y <= years; y++) {
            balance = amount * Math.pow(1 + annualReturn / 100, y);
            timeline.push({ year: y, invested, value: balance });
          }
          setResult({
            invested,
            futureValue: balance,
            gains: balance - invested,
            timeline,
          });
        }
      },
      { mode, amount, annualReturn, years }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid max-w-md grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setMode("sip")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            mode === "sip"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Monthly SIP
        </button>
        <button
          type="button"
          onClick={() => setMode("lumpsum")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            mode === "lumpsum"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Lump Sum Compound
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {mode === "sip" ? "Monthly Investment" : "Initial Principal"}
          </label>
          <input
            type="number"
            min={100}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            Expected Annual Return (%)
          </label>
          <input
            type="number"
            min={0}
            max={50}
            step={0.5}
            value={annualReturn}
            onChange={(e) => setAnnualReturn(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            Duration (Years)
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={years}
            onChange={(e) => setYears(Math.max(1, Number(e.target.value)))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleCalculate}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <TrendingUp className="h-4 w-4" />
        <span>Project Returns</span>
      </button>

      {result && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs text-slate-500">Total Invested</p>
              <p className="mt-1 text-2xl font-bold">
                {result.invested.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Estimated Returns
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {result.gains.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/30">
              <p className="text-xs text-brand-700 dark:text-brand-300">
                Total Maturity Value
              </p>
              <p className="mt-1 text-2xl font-bold text-brand-700 dark:text-brand-300">
                {result.futureValue.toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-2.5">Year</th>
                  <th className="px-4 py-2.5">Invested</th>
                  <th className="px-4 py-2.5">Wealth Gained</th>
                  <th className="px-4 py-2.5">Portfolio Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {result.timeline.map((row) => (
                  <tr key={row.year}>
                    <td className="px-4 py-2 font-semibold">Year {row.year}</td>
                    <td className="px-4 py-2">
                      {row.invested.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </td>
                    <td className="px-4 py-2 text-emerald-600 dark:text-emerald-400">
                      {(row.value - row.invested).toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </td>
                    <td className="px-4 py-2 font-semibold">
                      {row.value.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
