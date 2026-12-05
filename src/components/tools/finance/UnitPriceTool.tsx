"use client";

import React, { useState } from "react";
import { Plus, Trash2, Scale } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

interface CompareItem {
  id: string;
  label: string;
  price: number;
  qty: number;
  unit: "g" | "kg" | "ml" | "l" | "pcs";
}

function normalizeToBase(qty: number, unit: CompareItem["unit"]): number {
  if (unit === "kg" || unit === "l") return qty * 1000;
  return qty;
}

export default function UnitPriceTool() {
  const { executeWithAuth } = useTrackTool();
  const [items, setItems] = useState<CompareItem[]>([
    { id: "1", label: "Small Pack", price: 120, qty: 250, unit: "g" },
    { id: "2", label: "Family Pack", price: 390, qty: 1, unit: "kg" },
  ]);
  const [evaluated, setEvaluated] = useState<
    Array<CompareItem & { per100: number; isBest: boolean; diffPct: number }>
  >([]);

  const updateItem = (id: string, patch: Partial<CompareItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleCompare = async () => {
    await executeWithAuth(
      "unit-price-compare",
      "finance",
      () => {
        const scored = items.map((it) => {
          const base = Math.max(0.0001, normalizeToBase(it.qty, it.unit));
          const per100 = (it.price / base) * (it.unit === "pcs" ? 1 : 100);
          return { ...it, per100 };
        });
        const minPer = Math.min(...scored.map((s) => s.per100));
        setEvaluated(
          scored.map((s) => ({
            ...s,
            isBest: s.per100 === minPer,
            diffPct: minPer > 0 ? ((s.per100 - minPer) / minPer) * 100 : 0,
          }))
        );
      },
      { itemCount: items.length }
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="grid items-end gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-12"
          >
            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs font-semibold">
                Item #{idx + 1} Name
              </label>
              <input
                type="text"
                value={item.label}
                onChange={(e) => updateItem(item.id, { label: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold">Price</label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={item.price}
                onChange={(e) =>
                  updateItem(item.id, { price: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Quantity</label>
              <input
                type="number"
                min={0.01}
                step={0.01}
                value={item.qty}
                onChange={(e) =>
                  updateItem(item.id, { qty: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Unit</label>
              <select
                value={item.unit}
                onChange={(e) =>
                  updateItem(item.id, {
                    unit: e.target.value as CompareItem["unit"],
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="l">L</option>
                <option value="pcs">pcs</option>
              </select>
            </div>
            <div className="flex justify-end sm:col-span-1">
              {items.length > 2 && (
                <button
                  type="button"
                  onClick={() =>
                    setItems(items.filter((i) => i.id !== item.id))
                  }
                  className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() =>
            setItems([
              ...items,
              {
                id: crypto.randomUUID(),
                label: `Option ${items.length + 1}`,
                price: 100,
                qty: 500,
                unit: "g",
              },
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Item</span>
        </button>

        <button
          type="button"
          onClick={handleCompare}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Scale className="h-4 w-4" />
          <span>Compare Unit Prices</span>
        </button>
      </div>

      {evaluated.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {evaluated.map((res) => (
            <div
              key={res.id}
              className={`rounded-2xl border p-4 ${
                res.isBest
                  ? "border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/30"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{res.label}</span>
                {res.isBest ? (
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    BEST VALUE
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-rose-600">
                    +{res.diffPct.toFixed(1)}% costlier
                  </span>
                )}
              </div>
              <p className="mt-2 text-xl font-bold">
                {res.per100.toFixed(2)}{" "}
                <span className="text-xs font-normal text-slate-500">
                  / {res.unit === "pcs" ? "piece" : "100 g/ml"}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
