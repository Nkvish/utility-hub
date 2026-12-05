"use client";

import React, { useState } from "react";
import { Zap } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function AcElectricityTool() {
  const { executeWithAuth } = useTrackTool();
  const [tab, setTab] = useState<"ac" | "bill">("ac");

  // AC tonnage state
  const [areaSqFt, setAreaSqFt] = useState(160);
  const [ceilingFt, setCeilingFt] = useState(10);
  const [sunExposure, setSunExposure] = useState<"shaded" | "normal" | "top-floor">(
    "normal"
  );
  const [occupants, setOccupants] = useState(2);

  // Electricity state
  const [watts, setWatts] = useState(1500);
  const [hoursPerDay, setHoursPerDay] = useState(6);
  const [daysPerMonth, setDaysPerMonth] = useState(30);
  const [ratePerKwh, setRatePerKwh] = useState(8);

  const [acRes, setAcRes] = useState<{
    btu: number;
    exactTons: number;
    recommendedTon: string;
  } | null>(null);

  const [billRes, setBillRes] = useState<{
    dailyKwh: number;
    monthlyKwh: number;
    monthlyCost: number;
    yearlyCost: number;
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "ac-electricity-calc",
      "health-home",
      () => {
        if (tab === "ac") {
          let btu = areaSqFt * 25 * (ceilingFt / 9);
          if (sunExposure === "shaded") btu *= 0.9;
          else if (sunExposure === "top-floor") btu *= 1.15;
          if (occupants > 2) btu += (occupants - 2) * 600;
          const exactTons = btu / 12000;
          let recommendedTon = "1.0 Ton";
          if (exactTons > 1.1 && exactTons <= 1.65) recommendedTon = "1.5 Ton";
          else if (exactTons > 1.65 && exactTons <= 2.15) recommendedTon = "2.0 Ton";
          else if (exactTons > 2.15) recommendedTon = `${Math.ceil(exactTons * 2) / 2} Ton`;
          setAcRes({ btu, exactTons, recommendedTon });
        } else {
          const dailyKwh = (watts * hoursPerDay) / 1000;
          const monthlyKwh = dailyKwh * daysPerMonth;
          const monthlyCost = monthlyKwh * ratePerKwh;
          setBillRes({
            dailyKwh,
            monthlyKwh,
            monthlyCost,
            yearlyCost: monthlyCost * 12,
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
          onClick={() => setTab("ac")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            tab === "ac"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          AC Tonnage Estimator
        </button>
        <button
          type="button"
          onClick={() => setTab("bill")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            tab === "bill"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Appliance Electricity Bill
        </button>
      </div>

      {tab === "ac" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Room Area (sq ft)</label>
            <input
              type="number"
              value={areaSqFt}
              onChange={(e) => setAreaSqFt(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Ceiling Height (ft)</label>
            <input
              type="number"
              value={ceilingFt}
              onChange={(e) => setCeilingFt(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Sunlight / Heat</label>
            <select
              value={sunExposure}
              onChange={(e) =>
                setSunExposure(e.target.value as "shaded" | "normal" | "top-floor")
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="shaded">Shaded / Ground Floor</option>
              <option value="normal">Normal Exposure</option>
              <option value="top-floor">Top Floor / West Facing</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Typical Occupants</label>
            <input
              type="number"
              min={1}
              value={occupants}
              onChange={(e) => setOccupants(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Appliance Power (Watts)</label>
            <input
              type="number"
              min={1}
              value={watts}
              onChange={(e) => setWatts(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Usage Hours / Day</label>
            <input
              type="number"
              min={0.1}
              max={24}
              step={0.5}
              value={hoursPerDay}
              onChange={(e) => setHoursPerDay(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Days / Month</label>
            <input
              type="number"
              min={1}
              max={31}
              value={daysPerMonth}
              onChange={(e) => setDaysPerMonth(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Tariff per Unit (kWh)</label>
            <input
              type="number"
              min={0}
              step={0.1}
              value={ratePerKwh}
              onChange={(e) => setRatePerKwh(Number(e.target.value))}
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
        <Zap className="h-4 w-4" />
        <span>Calculate</span>
      </button>

      {tab === "ac" && acRes && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/30">
            <p className="text-xs text-brand-700 dark:text-brand-300">Recommended AC</p>
            <p className="mt-1 text-2xl font-bold text-brand-700 dark:text-brand-300">
              {acRes.recommendedTon}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Exact Tonnage</p>
            <p className="mt-1 text-2xl font-bold">{acRes.exactTons.toFixed(2)} Tons</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Cooling Capacity</p>
            <p className="mt-1 text-2xl font-bold">
              {Math.round(acRes.btu).toLocaleString()} BTU/hr
            </p>
          </div>
        </div>
      )}

      {tab === "bill" && billRes && (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Daily Units</p>
            <p className="mt-1 text-xl font-bold">{billRes.dailyKwh.toFixed(2)} kWh</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Monthly Units</p>
            <p className="mt-1 text-xl font-bold">{billRes.monthlyKwh.toFixed(1)} kWh</p>
          </div>
          <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/30">
            <p className="text-xs text-brand-700 dark:text-brand-300">Monthly Bill</p>
            <p className="mt-1 text-xl font-bold text-brand-700 dark:text-brand-300">
              {billRes.monthlyCost.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Annual Cost</p>
            <p className="mt-1 text-xl font-bold">{billRes.yearlyCost.toFixed(2)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
