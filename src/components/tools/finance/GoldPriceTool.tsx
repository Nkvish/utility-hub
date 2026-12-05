"use client";

import React, { useState } from "react";
import { Coins } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const PURITIES = [
  { id: "24k", label: "24K (99.9% Pure)", factor: 0.999 },
  { id: "22k", label: "22K (91.6% Hallmark)", factor: 0.916 },
  { id: "18k", label: "18K (75.0%)", factor: 0.75 },
  { id: "14k", label: "14K (58.5%)", factor: 0.585 },
];

export default function GoldPriceTool() {
  const { executeWithAuth } = useTrackTool();
  const [weight, setWeight] = useState(10);
  const [weightUnit, setWeightUnit] = useState<"gram" | "tola" | "sovereign">("gram");
  const [purity, setPurity] = useState("22k");
  const [rate24kPerGram, setRate24kPerGram] = useState(7800);
  const [makingMode, setMakingMode] = useState<"percent" | "per-gram">("percent");
  const [makingValue, setMakingValue] = useState(10);
  const [gstPct, setGstPct] = useState(3);
  const [result, setResult] = useState<{
    grams: number;
    metalValue: number;
    makingCharges: number;
    gstAmount: number;
    total: number;
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "gold-price-calc",
      "finance",
      () => {
        const grams =
          weightUnit === "gram"
            ? weight
            : weightUnit === "tola"
            ? weight * 11.6638
            : weight * 8;
        const pFactor = PURITIES.find((p) => p.id === purity)?.factor ?? 0.916;
        const effectiveRate = rate24kPerGram * pFactor;
        const metalValue = grams * effectiveRate;
        const makingCharges =
          makingMode === "percent"
            ? metalValue * (makingValue / 100)
            : grams * makingValue;
        const subtotal = metalValue + makingCharges;
        const gstAmount = subtotal * (gstPct / 100);
        setResult({
          grams,
          metalValue,
          makingCharges,
          gstAmount,
          total: subtotal + gstAmount,
        });
      },
      { purity, weightUnit }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold">Weight</label>
          <div className="flex gap-2">
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={weightUnit}
              onChange={(e) =>
                setWeightUnit(e.target.value as "gram" | "tola" | "sovereign")
              }
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="gram">Grams</option>
              <option value="tola">Tola</option>
              <option value="sovereign">Sovereign (8g)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Purity</label>
          <select
            value={purity}
            onChange={(e) => setPurity(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {PURITIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">
            24K Gold Rate (per gram)
          </label>
          <input
            type="number"
            min={1}
            value={rate24kPerGram}
            onChange={(e) => setRate24kPerGram(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Making Charges</label>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              step={0.5}
              value={makingValue}
              onChange={(e) => setMakingValue(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={makingMode}
              onChange={(e) =>
                setMakingMode(e.target.value as "percent" | "per-gram")
              }
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="percent">%</option>
              <option value="per-gram">Per g</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">GST / Tax (%)</label>
          <input
            type="number"
            min={0}
            step={0.5}
            value={gstPct}
            onChange={(e) => setGstPct(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleCalculate}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <Coins className="h-4 w-4" />
        <span>Calculate Gold Price</span>
      </button>

      {result && (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">
              Gold Value ({result.grams.toFixed(2)} g)
            </p>
            <p className="mt-1 text-xl font-bold">
              {result.metalValue.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Making Charges</p>
            <p className="mt-1 text-xl font-bold">
              {result.makingCharges.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">GST / Tax ({gstPct}%)</p>
            <p className="mt-1 text-xl font-bold">
              {result.gstAmount.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 dark:border-amber-700 dark:bg-amber-950/30">
            <p className="text-xs text-amber-800 dark:text-amber-300">
              Final Payable
            </p>
            <p className="mt-1 text-xl font-bold text-amber-800 dark:text-amber-300">
              {result.total.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
