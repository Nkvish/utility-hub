"use client";

import React, { useState } from "react";
import { Calculator } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

function diffYMD(start: Date, end: Date) {
  let a = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let b = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  if (a > b) [a, b] = [b, a];

  let years = b.getFullYear() - a.getFullYear();
  let months = b.getMonth() - a.getMonth();
  let days = b.getDate() - a.getDate();

  if (days < 0) {
    const prevMonth = new Date(b.getFullYear(), b.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
  return { years, months, days, totalDays };
}

export default function DateAgeTool() {
  const { executeWithAuth } = useTrackTool();
  const [tab, setTab] = useState<"age" | "workdays">("age");
  const [startDate, setStartDate] = useState("1998-06-15");
  const [endDate, setEndDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );

  // Working days state
  const [workStart, setWorkStart] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [workEnd, setWorkEnd] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [weekendMode, setWeekendMode] = useState<"sat-sun" | "sun-only">("sat-sun");
  const [holidaysInput, setHolidaysInput] = useState("");
  const [computed, setComputed] = useState<{
    title: string;
    primary: string;
    details: string[];
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "date-age-calc",
      "time",
      () => {
        if (tab === "age") {
          const s = new Date(startDate);
          const e = new Date(endDate);
          if (isNaN(s.getTime()) || isNaN(e.getTime())) return;
          const res = diffYMD(s, e);
          const nextBday = new Date(e.getFullYear(), s.getMonth(), s.getDate());
          if (nextBday < e) nextBday.setFullYear(e.getFullYear() + 1);
          const bdayDays = Math.round(
            (nextBday.getTime() - e.getTime()) / (1000 * 60 * 60 * 24)
          );
          setComputed({
            title: "Exact Age / Date Difference",
            primary: `${res.years} Years, ${res.months} Months, ${res.days} Days`,
            details: [
              `Total Days: ${res.totalDays.toLocaleString()} days`,
              `Total Weeks: ${(res.totalDays / 7).toFixed(1)} weeks`,
              `Total Hours: ${(res.totalDays * 24).toLocaleString()} hours`,
              `Days until next anniversary/birthday: ${bdayDays} days`,
            ],
          });
        } else {
          const s = new Date(workStart);
          const e = new Date(workEnd);
          if (isNaN(s.getTime()) || isNaN(e.getTime())) return;
          const [lo, hi] = s <= e ? [s, e] : [e, s];
          const holidaySet = new Set(
            holidaysInput
              .split(",")
              .map((h) => h.trim())
              .filter(Boolean)
          );

          let totalCal = 0;
          let working = 0;
          let weekends = 0;
          let holidayHits = 0;

          const cursor = new Date(lo);
          while (cursor <= hi) {
            totalCal++;
            const day = cursor.getDay();
            const iso = cursor.toISOString().slice(0, 10);
            const isWeekend =
              weekendMode === "sat-sun" ? day === 0 || day === 6 : day === 0;
            if (isWeekend) {
              weekends++;
            } else if (holidaySet.has(iso)) {
              holidayHits++;
            } else {
              working++;
            }
            cursor.setDate(cursor.getDate() + 1);
          }

          setComputed({
            title: "Working Days Breakdown",
            primary: `${working} Working Days`,
            details: [
              `Total Calendar Days (inclusive): ${totalCal}`,
              `Weekend Days Excluded: ${weekends}`,
              `Custom Holidays Excluded: ${holidayHits}`,
            ],
          });
        }
      },
      { tab }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid max-w-md grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => {
            setTab("age");
            setComputed(null);
          }}
          className={`rounded-lg py-2 text-xs font-semibold ${
            tab === "age"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Age & Date Difference
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("workdays");
            setComputed(null);
          }}
          className={`rounded-lg py-2 text-xs font-semibold ${
            tab === "workdays"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Working Days Calculator
        </button>
      </div>

      {tab === "age" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Date of Birth / Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Target / End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Start Date</label>
            <input
              type="date"
              value={workStart}
              onChange={(e) => setWorkStart(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">End Date</label>
            <input
              type="date"
              value={workEnd}
              onChange={(e) => setWorkEnd(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Weekend Rule</label>
            <select
              value={weekendMode}
              onChange={(e) => setWeekendMode(e.target.value as "sat-sun" | "sun-only")}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="sat-sun">Saturday & Sunday</option>
              <option value="sun-only">Sunday Only</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Holidays (comma-separated YYYY-MM-DD)
            </label>
            <input
              type="text"
              value={holidaysInput}
              onChange={(e) => setHolidaysInput(e.target.value)}
              placeholder="2026-12-25, 2027-01-01"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleCalculate}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <Calculator className="h-4 w-4" />
        <span>Calculate</span>
      </button>

      {computed && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-5 dark:border-brand-800/50 dark:bg-brand-950/30">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">
            {computed.title}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {computed.primary}
          </p>
          <ul className="mt-3 space-y-1 text-xs text-slate-700 dark:text-slate-300">
            {computed.details.map((d) => (
              <li key={d}>• {d}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
