"use client";

import React, { useState } from "react";
import { Upload, Copy, Check } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

interface Swatch {
  hex: string;
  rgb: string;
  pct: number;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

function extractPalette(img: HTMLImageElement, count: number): Swatch[] {
  const canvas = document.createElement("canvas");
  const w = 120;
  const h = Math.max(40, Math.round((img.height / img.width) * w));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
  let total = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const qr = Math.round(data[i] / 24) * 24;
    const qg = Math.round(data[i + 1] / 24) * 24;
    const qb = Math.round(data[i + 2] / 24) * 24;
    const key = `${qr},${qg},${qb}`;
    const entry = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    entry.r += data[i];
    entry.g += data[i + 1];
    entry.b += data[i + 2];
    entry.n++;
    buckets.set(key, entry);
    total++;
  }

  const sorted = [...buckets.values()].sort((a, b) => b.n - a.n);
  const chosen: { r: number; g: number; b: number; n: number }[] = [];

  for (const item of sorted) {
    const r = item.r / item.n;
    const g = item.g / item.n;
    const b = item.b / item.n;
    const tooClose = chosen.some(
      (c) => Math.hypot(c.r - r, c.g - g, c.b - b) < 42
    );
    if (!tooClose) chosen.push({ r, g, b, n: item.n });
    if (chosen.length >= count) break;
  }

  return chosen.map((c) => ({
    hex: rgbToHex(c.r, c.g, c.b),
    rgb: `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`,
    pct: Math.max(1, Math.round((c.n / Math.max(1, total)) * 100)),
  }));
}

export default function ColorPaletteExtractorTool() {
  const { trackTool } = useTrackTool();
  const [preview, setPreview] = useState<string | null>(null);
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [count, setCount] = useState(6);

  const handleFile = (file: File, nextCount = count) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      setPreview(src);
      const img = new Image();
      img.onload = () => {
        setSwatches(extractPalette(img, nextCount));
        trackTool("color-palette-extractor", "image");
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const reExtract = (nextCount: number) => {
    setCount(nextCount);
    if (!preview) return;
    const img = new Image();
    img.onload = () => setSwatches(extractPalette(img, nextCount));
    img.src = preview;
  };

  const copyText = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // ignore
    }
  };

  const cssVars = swatches
    .map((s, i) => `  --color-${i + 1}: ${s.hex};`)
    .join("\n");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950">
          <Upload className="h-4 w-4" />
          <span>{preview ? "Upload Another Image" : "Upload Image"}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </label>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>Colors:</span>
          {[4, 6, 8, 10].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => reExtract(n)}
              className={`rounded-lg px-2.5 py-1.5 ${
                count === n
                  ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {preview ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex items-center justify-center rounded-2xl border border-black/[0.06] bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60 lg:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Uploaded preview"
              className="max-h-72 rounded-xl object-contain"
            />
          </div>

          <div className="space-y-3 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {swatches.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  onClick={() => copyText(s.hex, s.hex)}
                  className="group overflow-hidden rounded-2xl border border-black/[0.06] bg-white text-left shadow-sm transition hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-900"
                >
                  <div
                    className="h-20 w-full"
                    style={{ backgroundColor: s.hex }}
                  />
                  <div className="flex items-center justify-between p-2.5">
                    <div>
                      <p className="font-mono text-xs font-bold uppercase text-slate-900 dark:text-white">
                        {copied === s.hex ? "Copied!" : s.hex}
                      </p>
                      <p className="text-[10px] text-slate-500">{s.pct}% sample</p>
                    </div>
                    {copied === s.hex ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-400 group-hover:text-brand-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-black/[0.06] bg-slate-950 p-3 text-xs text-cyan-200">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-slate-400">
                  CSS Variables
                </span>
                <button
                  type="button"
                  onClick={() => copyText(`:root {\n${cssVars}\n}`, "css")}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-semibold hover:bg-white/20"
                >
                  {copied === "css" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied === "css" ? "Copied" : "Copy CSS"}
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-[11px]">
                {`:root {\n${cssVars}\n}`}
              </pre>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Upload any photo, logo, or UI screenshot to pull out its dominant color palette locally in one click.
        </div>
      )}
    </div>
  );
}
