"use client";

import React, { useState } from "react";
import { Landmark } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

interface YearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  balance: number;
}

export default function EmiLoanTool() {
  const { executeWithAuth } = useTrackTool();
  const [principal, setPrincipal] = useState(500000);
  const [annualRate, setAnnualRate] = useState(8.5);
  const [tenureVal, setTenureVal] = useState(5);
  const [tenureUnit, setTenureUnit] = useState<"years" | "months">("years");
  const [result, setResult] = useState<{
    emi: number;
    totalPayment: number;
    totalInterest: number;
    schedule: YearRow[];
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "emi-loan-calc",
      "finance",
      () => {
        const months = tenureUnit === "years" ? tenureVal * 12 : tenureVal;
        const r = annualRate / 12 / 100;
        const emi =
          r === 0
            ? principal / months
            : (principal * r * Math.pow(1 + r, months)) /
              (Math.pow(1 + r, months) - 1);

        const totalPayment = emi * months;
        const totalInterest = totalPayment - principal;

        // Build yearly schedule
        let balance = principal;
        const schedule: YearRow[] = [];
        let yrPrin = 0;
        let yrInt = 0;

        for (let m = 1; m <= months; m++) {
          const interest = balance * r;
          const prin = Math.min(balance, emi - interest);
          balance = Math.max(0, balance - prin);
          yrPrin += prin;
          yrInt += interest;

          if (m % 12 === 0 || m === months) {
            schedule.push({
              year: Math.ceil(m / 12),
              principalPaid: yrPrin,
              interestPaid: yrInt,
              balance,
            });
            yrPrin = 0;
            yrInt = 0;
          }
        }

        setResult({ emi, totalPayment, totalInterest, schedule });
      },
      { principal, annualRate, tenureVal, tenureUnit }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold">Loan Amount</label>
          <input
            type="number"
            min={1000}
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            Annual Interest Rate (%)
          </label>
          <input
            type="number"
            min={0}
            max={50}
            step={0.1}
            value={annualRate}
            onChange={(e) => setAnnualRate(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Loan Tenure</label>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              value={tenureVal}
              onChange={(e) => setTenureVal(Math.max(1, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={tenureUnit}
              onChange={(e) => setTenureUnit(e.target.value as "years" | "months")}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCalculate}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <Landmark className="h-4 w-4" />
        <span>Calculate EMI</span>
      </button>

      {result && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/30">
              <p className="text-xs text-brand-700 dark:text-brand-300">Monthly EMI</p>
              <p className="mt-1 text-2xl font-bold text-brand-700 dark:text-brand-300">
                {result.emi.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs text-slate-500">Total Interest</p>
              <p className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-400">
                {result.totalInterest.toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs text-slate-500">Total Payment</p>
              <p className="mt-1 text-2xl font-bold">
                {result.totalPayment.toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-2.5">Year</th>
                  <th className="px-4 py-2.5">Principal Paid</th>
                  <th className="px-4 py-2.5">Interest Paid</th>
                  <th className="px-4 py-2.5">Remaining Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {result.schedule.map((row) => (
                  <tr key={row.year}>
                    <td className="px-4 py-2 font-semibold">Year {row.year}</td>
                    <td className="px-4 py-2">
                      {row.principalPaid.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </td>
                    <td className="px-4 py-2 text-rose-600 dark:text-rose-400">
                      {row.interestPaid.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </td>
                    <td className="px-4 py-2">
                      {row.balance.toLocaleString(undefined, {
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
