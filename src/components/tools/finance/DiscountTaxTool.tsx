"use client";

import React, { useState } from "react";
import { Percent } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function DiscountTaxTool() {
  const { executeWithAuth } = useTrackTool();
  const [originalPrice, setOriginalPrice] = useState(1200);
  const [discountPct, setDiscountPct] = useState(20);
  const [extraDiscountPct, setExtraDiscountPct] = useState(5);
  const [taxPct, setTaxPct] = useState(18);
  const [taxMode, setTaxMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [result, setResult] = useState<{
    afterDiscount: number;
    totalSaved: number;
    taxAmount: number;
    finalPayable: number;
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "discount-tax-calc",
      "finance",
      () => {
        const p1 = originalPrice * (1 - discountPct / 100);
        const afterDiscount = p1 * (1 - extraDiscountPct / 100);
        const totalSaved = originalPrice - afterDiscount;

        let taxAmount = 0;
        let finalPayable = afterDiscount;
        if (taxMode === "exclusive") {
          taxAmount = afterDiscount * (taxPct / 100);
          finalPayable = afterDiscount + taxAmount;
        } else {
          const base = afterDiscount / (1 + taxPct / 100);
          taxAmount = afterDiscount - base;
          finalPayable = afterDiscount;
        }

        setResult({ afterDiscount, totalSaved, taxAmount, finalPayable });
      },
      { discountPct, taxPct, taxMode }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold">Original Price</label>
          <input
            type="number"
            min={0}
            value={originalPrice}
            onChange={(e) => setOriginalPrice(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Primary Discount (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            value={discountPct}
            onChange={(e) => setDiscountPct(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Extra Coupon (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            value={extraDiscountPct}
            onChange={(e) => setExtraDiscountPct(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">VAT / GST (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            step={0.5}
            value={taxPct}
            onChange={(e) => setTaxPct(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setTaxMode("exclusive")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            taxMode === "exclusive"
              ? "bg-brand-600 text-white"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          Add GST/VAT on top (Exclusive)
        </button>
        <button
          type="button"
          onClick={() => setTaxMode("inclusive")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            taxMode === "inclusive"
              ? "bg-brand-600 text-white"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          Price already includes GST/VAT (Inclusive)
        </button>
      </div>

      <button
        type="button"
        onClick={handleCalculate}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <Percent className="h-4 w-4" />
        <span>Calculate Final Price</span>
      </button>

      {result && (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Discounted Price</p>
            <p className="mt-1 text-xl font-bold">{result.afterDiscount.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
            <p className="text-xs text-emerald-700 dark:text-emerald-300">Total Saved</p>
            <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-300">
              {result.totalSaved.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">VAT / GST Portion</p>
            <p className="mt-1 text-xl font-bold">{result.taxAmount.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/30">
            <p className="text-xs text-brand-700 dark:text-brand-300">Final Payable</p>
            <p className="mt-1 text-xl font-bold text-brand-700 dark:text-brand-300">
              {result.finalPayable.toFixed(2)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
