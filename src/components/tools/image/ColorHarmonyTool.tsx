"use client";

import React, { useMemo, useState } from "react";
import { Copy, Check, Shuffle } from "lucide-react";

type Scheme =
  | "complementary"
  | "analogous"
  | "triadic"
  | "split"
  | "tetradic"
  | "monochromatic";

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function buildScheme(h: number, s: number, l: number, scheme: Scheme): string[] {
  if (scheme === "complementary") {
    return [
      hslToHex(h, s, Math.max(20, l - 16)),
      hslToHex(h, s, l),
      hslToHex(h, s, Math.min(88, l + 22)),
      hslToHex(h + 180, s, l),
      hslToHex(h + 180, s, Math.max(22, l - 14)),
    ];
  }
  if (scheme === "analogous") {
    return [-60, -30, 0, 30, 60].map((d) => hslToHex(h + d, s, l));
  }
  if (scheme === "triadic") {
    return [
      hslToHex(h, s, l),
      hslToHex(h + 120, s, l),
      hslToHex(h + 240, s, l),
      hslToHex(h, s, Math.min(88, l + 20)),
      hslToHex(h + 120, s, Math.max(22, l - 16)),
    ];
  }
  if (scheme === "split") {
    return [
      hslToHex(h, s, Math.max(22, l - 14)),
      hslToHex(h, s, l),
      hslToHex(h + 150, s, l),
      hslToHex(h + 210, s, l),
      hslToHex(h, s, Math.min(90, l + 24)),
    ];
  }
  if (scheme === "tetradic") {
    return [0, 90, 180, 270].map((d) => hslToHex(h + d, s, l));
  }
  return [22, 36, 50, 66, 82].map((lv) => hslToHex(h, s, lv));
}

export default function ColorHarmonyTool() {
  const [hue, setHue] = useState(205);
  const [sat, setSat] = useState(82);
  const [light, setLight] = useState(52);
  const [scheme, setScheme] = useState<Scheme>("analogous");
  const [copied, setCopied] = useState<string | null>(null);

  const colors = useMemo(
    () => buildScheme(hue, sat, light, scheme),
    [hue, sat, light, scheme]
  );

  const copy = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(key);
      setTimeout(() => setCopied(null), 1400);
    } catch {
      // ignore
    }
  };

  const randomize = () => {
    setHue(Math.floor(Math.random() * 360));
    setSat(55 + Math.floor(Math.random() * 38));
    setLight(40 + Math.floor(Math.random() * 22));
  };

  const cssBlock = colors
    .map((c, i) => `  --palette-${i + 1}: ${c};`)
    .join("\n");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["analogous", "Analogous"],
              ["complementary", "Complementary"],
              ["triadic", "Triadic"],
              ["split", "Split Comp."],
              ["tetradic", "Tetradic"],
              ["monochromatic", "Mono"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setScheme(id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                scheme === id
                  ? "bg-brand-600 text-white dark:bg-cyan-500 dark:text-slate-950"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={randomize}
          className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300"
        >
          <Shuffle className="h-3.5 w-3.5" /> Randomize
        </button>
      </div>

      {/* Big Palette Strip */}
      <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-black/[0.06] shadow-md sm:grid-cols-5">
        {colors.map((hex, i) => (
          <button
            key={`${hex}-${i}`}
            type="button"
            onClick={() => copy(hex, hex + i)}
            className="flex h-40 flex-col items-center justify-end p-4 text-center transition hover:opacity-95"
            style={{ backgroundColor: hex }}
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/65 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-white backdrop-blur-sm">
              {copied === hex + i ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied === hex + i ? "Copied" : hex}
            </span>
          </button>
        ))}
      </div>

      {/* HSL Sliders */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-black/[0.06] bg-slate-50/80 p-4 dark:border-cyan-500/20 dark:bg-slate-950/50 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Hue ({hue}°)</span>
          <input
            type="range"
            min={0}
            max={359}
            value={hue}
            onChange={(e) => setHue(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Saturation ({sat}%)</span>
          <input
            type="range"
            min={10}
            max={100}
            value={sat}
            onChange={(e) => setSat(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Lightness ({light}%)</span>
          <input
            type="range"
            min={20}
            max={80}
            value={light}
            onChange={(e) => setLight(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </label>
      </div>

      {/* CSS Export */}
      <div className="rounded-2xl bg-slate-950 p-4 text-xs text-cyan-200">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-bold uppercase tracking-wider text-slate-400">
            CSS Palette Export
          </span>
          <button
            type="button"
            onClick={() => copy(`:root {\n${cssBlock}\n}`, "css")}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20"
          >
            {copied === "css" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied === "css" ? "Copied CSS" : "Copy CSS"}
          </button>
        </div>
        <pre className="font-mono text-[11px]">{`:root {\n${cssBlock}\n}`}</pre>
      </div>
    </div>
  );
}
