"use client";

import React, { useState } from "react";
import { Fuel } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function TripFuelTool() {
  const { executeWithAuth } = useTrackTool();
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");
  const [distance, setDistance] = useState(250);
  const [efficiency, setEfficiency] = useState(15); // km/L or MPG
  const [fuelPrice, setFuelPrice] = useState(102);
  const [passengers, setPassengers] = useState(2);
  const [roundTrip, setRoundTrip] = useState(true);
  const [result, setResult] = useState<{
    totalDist: number;
    fuelNeeded: number;
    totalCost: number;
    perPerson: number;
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "trip-fuel-calc",
      "time",
      () => {
        const totalDist = roundTrip ? distance * 2 : distance;
        const eff = Math.max(0.1, efficiency);
        const fuelNeeded = totalDist / eff;
        const totalCost = fuelNeeded * fuelPrice;
        const perPerson = totalCost / Math.max(1, passengers);
        setResult({ totalDist, fuelNeeded, totalCost, perPerson });
      },
      { unitSystem, distance, roundTrip }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setUnitSystem("metric");
            setEfficiency(15);
          }}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            unitSystem === "metric"
              ? "bg-brand-600 text-white"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          Metric (km & Liters)
        </button>
        <button
          type="button"
          onClick={() => {
            setUnitSystem("imperial");
            setEfficiency(30);
          }}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            unitSystem === "imperial"
              ? "bg-brand-600 text-white"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          Imperial (Miles & Gallons)
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            One-Way Distance ({unitSystem === "metric" ? "km" : "mi"})
          </label>
          <input
            type="number"
            min={1}
            value={distance}
            onChange={(e) => setDistance(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            Fuel Efficiency ({unitSystem === "metric" ? "km / Liter" : "MPG"})
          </label>
          <input
            type="number"
            min={1}
            step={0.5}
            value={efficiency}
            onChange={(e) => setEfficiency(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            Fuel Price (per {unitSystem === "metric" ? "Liter" : "Gallon"})
          </label>
          <input
            type="number"
            min={0}
            step={0.1}
            value={fuelPrice}
            onChange={(e) => setFuelPrice(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            Passengers (Cost Split)
          </label>
          <input
            type="number"
            min={1}
            value={passengers}
            onChange={(e) => setPassengers(Math.max(1, Number(e.target.value)))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs font-medium">
        <input
          type="checkbox"
          checked={roundTrip}
          onChange={(e) => setRoundTrip(e.target.checked)}
          className="rounded accent-brand-600"
        />
        <span>Round-trip (double the distance)</span>
      </label>

      <button
        type="button"
        onClick={handleCalculate}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <Fuel className="h-4 w-4" />
        <span>Estimate Trip Cost</span>
      </button>

      {result && (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Total Distance</p>
            <p className="mt-1 text-xl font-bold">
              {result.totalDist} {unitSystem === "metric" ? "km" : "mi"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Fuel Required</p>
            <p className="mt-1 text-xl font-bold">
              {result.fuelNeeded.toFixed(2)}{" "}
              {unitSystem === "metric" ? "L" : "gal"}
            </p>
          </div>
          <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/30">
            <p className="text-xs text-brand-700 dark:text-brand-300">Total Fuel Cost</p>
            <p className="mt-1 text-xl font-bold text-brand-700 dark:text-brand-300">
              {result.totalCost.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Cost Per Person
            </p>
            <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-300">
              {result.perPerson.toFixed(2)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
