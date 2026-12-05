"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight, Copy, Check } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

type UnitCategory =
  | "length"
  | "kitchen"
  | "area"
  | "temperature"
  | "speed"
  | "volume"
  | "data";

interface UnitDef {
  id: string;
  label: string;
  toBase: number; // relative to base unit
}

const LINEAR_UNITS: Record<
  Exclude<UnitCategory, "temperature" | "kitchen">,
  { label: string; units: UnitDef[] }
> = {
  length: {
    label: "Length & Distance",
    units: [
      { id: "m", label: "Meters (m)", toBase: 1 },
      { id: "km", label: "Kilometers (km)", toBase: 1000 },
      { id: "cm", label: "Centimeters (cm)", toBase: 0.01 },
      { id: "mm", label: "Millimeters (mm)", toBase: 0.001 },
      { id: "mi", label: "Miles (mi)", toBase: 1609.344 },
      { id: "yd", label: "Yards (yd)", toBase: 0.9144 },
      { id: "ft", label: "Feet (ft)", toBase: 0.3048 },
      { id: "in", label: "Inches (in)", toBase: 0.0254 },
    ],
  },
  area: {
    label: "Area & Land Units",
    units: [
      { id: "sqft", label: "Square Feet (sq ft)", toBase: 0.09290304 },
      { id: "sqm", label: "Square Meters (sq m)", toBase: 1 },
      { id: "sqyd", label: "Square Yards / Gaj", toBase: 0.83612736 },
      { id: "acre", label: "Acres", toBase: 4046.8564224 },
      { id: "hectare", label: "Hectares (ha)", toBase: 10000 },
      { id: "marla", label: "Marla (272.25 sq ft)", toBase: 25.29285264 },
      { id: "kanal", label: "Kanal (20 Marla)", toBase: 505.8570528 },
      { id: "bigha", label: "Bigha (Standard 27,225 sq ft)", toBase: 2529.285264 },
    ],
  },
  speed: {
    label: "Speed",
    units: [
      { id: "kmh", label: "Kilometers/hour (km/h)", toBase: 1 / 3.6 },
      { id: "mph", label: "Miles/hour (mph)", toBase: 0.44704 },
      { id: "ms", label: "Meters/second (m/s)", toBase: 1 },
      { id: "knot", label: "Knots (kn)", toBase: 0.514444 },
    ],
  },
  volume: {
    label: "Volume",
    units: [
      { id: "l", label: "Liters (L)", toBase: 1 },
      { id: "ml", label: "Milliliters (ml)", toBase: 0.001 },
      { id: "gal", label: "US Gallons (gal)", toBase: 3.785411784 },
      { id: "floz", label: "US Fluid Ounces (fl oz)", toBase: 0.0295735296 },
      { id: "m3", label: "Cubic Meters (m³)", toBase: 1000 },
    ],
  },
  data: {
    label: "Data & Bandwidth",
    units: [
      { id: "mbps", label: "Megabits/sec (Mbps)", toBase: 1_000_000 },
      { id: "gbps", label: "Gigabits/sec (Gbps)", toBase: 1_000_000_000 },
      { id: "kbps", label: "Kilobits/sec (Kbps)", toBase: 1_000 },
      { id: "MBps", label: "Megabytes/sec (MB/s)", toBase: 8_000_000 },
      { id: "MiBps", label: "Mebibytes/sec (MiB/s)", toBase: 8 * 1024 * 1024 },
      { id: "GBps", label: "Gigabytes/sec (GB/s)", toBase: 8_000_000_000 },
      { id: "KBps", label: "Kilobytes/sec (KB/s)", toBase: 8_000 },
    ],
  },
};

const KITCHEN_INGREDIENTS = [
  { id: "water", label: "Water / Milk (1 g/ml)", densityGPerMl: 1.0 },
  { id: "flour", label: "All-Purpose Flour (0.53 g/ml)", densityGPerMl: 0.53 },
  { id: "sugar", label: "Granulated Sugar (0.85 g/ml)", densityGPerMl: 0.85 },
  { id: "butter", label: "Butter (0.91 g/ml)", densityGPerMl: 0.91 },
  { id: "honey", label: "Honey (1.42 g/ml)", densityGPerMl: 1.42 },
];

const KITCHEN_UNITS = [
  { id: "g", label: "Grams (g)", kind: "mass", factor: 1 },
  { id: "kg", label: "Kilograms (kg)", kind: "mass", factor: 1000 },
  { id: "oz", label: "Ounces (oz)", kind: "mass", factor: 28.349523 },
  { id: "lb", label: "Pounds (lb)", kind: "mass", factor: 453.59237 },
  { id: "ml", label: "Milliliters (ml)", kind: "vol", factor: 1 },
  { id: "cup", label: "US Cups (240 ml)", kind: "vol", factor: 240 },
  { id: "tbsp", label: "Tablespoons (15 ml)", kind: "vol", factor: 15 },
  { id: "tsp", label: "Teaspoons (5 ml)", kind: "vol", factor: 5 },
];

function convertTemp(value: number, from: string, to: string): number {
  let c = value;
  if (from === "F") c = (value - 32) * (5 / 9);
  else if (from === "K") c = value - 273.15;

  if (to === "F") return c * (9 / 5) + 32;
  if (to === "K") return c + 273.15;
  return c;
}

export default function UnitConverterTool() {
  const { executeWithAuth } = useTrackTool();
  const [category, setCategory] = useState<UnitCategory>("length");
  const [value, setValue] = useState("1");
  const [fromUnit, setFromUnit] = useState("km");
  const [toUnit, setToUnit] = useState("mi");
  const [ingredient, setIngredient] = useState("flour");
  const [copied, setCopied] = useState(false);

  const unitOptions = useMemo(() => {
    if (category === "temperature") {
      return [
        { id: "C", label: "Celsius (°C)" },
        { id: "F", label: "Fahrenheit (°F)" },
        { id: "K", label: "Kelvin (K)" },
      ];
    }
    if (category === "kitchen") return KITCHEN_UNITS;
    return LINEAR_UNITS[category].units;
  }, [category]);

  const handleCategoryChange = (cat: UnitCategory) => {
    setCategory(cat);
    if (cat === "temperature") {
      setFromUnit("C");
      setToUnit("F");
    } else if (cat === "kitchen") {
      setFromUnit("cup");
      setToUnit("g");
    } else {
      const units = LINEAR_UNITS[cat].units;
      setFromUnit(units[0].id);
      setToUnit(units[1]?.id ?? units[0].id);
    }
  };

  const result = useMemo(() => {
    const num = parseFloat(value);
    if (isNaN(num)) return "";

    if (category === "temperature") {
      return convertTemp(num, fromUnit, toUnit).toFixed(4).replace(/\.?0+$/, "");
    }

    if (category === "kitchen") {
      const density =
        KITCHEN_INGREDIENTS.find((i) => i.id === ingredient)?.densityGPerMl ?? 1;
      const fromDef = KITCHEN_UNITS.find((u) => u.id === fromUnit);
      const toDef = KITCHEN_UNITS.find((u) => u.id === toUnit);
      if (!fromDef || !toDef) return "";
      const grams =
        fromDef.kind === "mass"
          ? num * fromDef.factor
          : num * fromDef.factor * density;
      const out =
        toDef.kind === "mass"
          ? grams / toDef.factor
          : grams / density / toDef.factor;
      return out.toFixed(4).replace(/\.?0+$/, "");
    }

    const list = LINEAR_UNITS[category].units;
    const fromDef = list.find((u) => u.id === fromUnit);
    const toDef = list.find((u) => u.id === toUnit);
    if (!fromDef || !toDef) return "";
    const out = (num * fromDef.toBase) / toDef.toBase;
    return out.toLocaleString(undefined, { maximumFractionDigits: 6 });
  }, [value, category, fromUnit, toUnit, ingredient]);

  const handleCopyResult = async () => {
    if (!result) return;
    await executeWithAuth(
      "unit-converter",
      "units",
      async () => {
        await navigator.clipboard.writeText(`${value} ${fromUnit} = ${result} ${toUnit}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      },
      { category, fromUnit, toUnit }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["length", "Length"],
            ["kitchen", "Weight & Kitchen"],
            ["area", "Area & Land"],
            ["temperature", "Temperature"],
            ["speed", "Speed"],
            ["volume", "Volume"],
            ["data", "Data / Bandwidth"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => handleCategoryChange(id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              category === id
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {category === "kitchen" && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <label className="mb-1.5 block text-xs font-semibold">
            Ingredient Density (for cups/ml ↔ grams)
          </label>
          <select
            value={ingredient}
            onChange={(e) => setIngredient(e.target.value)}
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {KITCHEN_INGREDIENTS.map((ing) => (
              <option key={ing.id} value={ing.id}>
                {ing.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid items-end gap-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-800 md:grid-cols-11">
        <div className="md:col-span-5 space-y-2">
          <label className="block text-xs font-semibold">From</label>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-lg font-bold dark:border-slate-700 dark:bg-slate-800"
          />
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {unitOptions.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:col-span-1">
          <button
            type="button"
            onClick={() => {
              setFromUnit(toUnit);
              setToUnit(fromUnit);
            }}
            className="rounded-xl border border-slate-200 p-3 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Swap units"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div className="md:col-span-5 space-y-2">
          <label className="block text-xs font-semibold">To</label>
          <div className="w-full rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2.5 text-lg font-bold text-brand-700 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-300">
            {result || "—"}
          </div>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {unitOptions.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopyResult}
        disabled={!result}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        <span>{copied ? "Copied Conversion!" : "Copy Conversion Result"}</span>
      </button>
    </div>
  );
}
