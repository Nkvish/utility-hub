"use client";

import React, { useRef, useState } from "react";
import { Upload, Download, Eraser, RotateCcw } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16) || 255,
    parseInt(clean.slice(2, 4), 16) || 255,
    parseInt(clean.slice(4, 6), 16) || 255,
  ];
}

export default function BgRemoverTool() {
  const { trackTool } = useTrackTool();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const origDataRef = useRef<ImageData | null>(null);

  const [fileName, setFileName] = useState("cutout");
  const [hasImage, setHasImage] = useState(false);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [tolerance, setTolerance] = useState(38);
  const [edgeOnly, setEdgeOnly] = useState(true);
  const [previewBg, setPreviewBg] = useState<"checker" | "dark" | "white">("checker");
  const [removedPct, setRemovedPct] = useState(0);

  const processCanvas = (
    colorHex = bgColor,
    tol = tolerance,
    flood = edgeOnly
  ) => {
    const canvas = canvasRef.current;
    const orig = origDataRef.current;
    if (!canvas || !orig) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = orig.width;
    const h = orig.height;
    const out = new ImageData(new Uint8ClampedArray(orig.data), w, h);
    const d = out.data;
    const [tr, tg, tb] = hexToRgb(colorHex);
    const dist = (idx: number) =>
      Math.hypot(d[idx] - tr, d[idx + 1] - tg, d[idx + 2] - tb);

    let cleared = 0;

    if (flood) {
      const visited = new Uint8Array(w * h);
      const stack: number[] = [];
      const pushIfMatch = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const p = y * w + x;
        if (visited[p]) return;
        visited[p] = 1;
        if (dist(p * 4) <= tol) stack.push(p);
      };
      for (let x = 0; x < w; x++) {
        pushIfMatch(x, 0);
        pushIfMatch(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        pushIfMatch(0, y);
        pushIfMatch(w - 1, y);
      }
      while (stack.length > 0) {
        const p = stack.pop()!;
        const idx = p * 4;
        const delta = dist(idx);
        if (delta > tol * 0.72) {
          d[idx + 3] = Math.round(
            d[idx + 3] * ((delta - tol * 0.72) / (tol * 0.28))
          );
        } else {
          d[idx + 3] = 0;
        }
        cleared++;
        const x = p % w;
        const y = (p - x) / w;
        pushIfMatch(x + 1, y);
        pushIfMatch(x - 1, y);
        pushIfMatch(x, y + 1);
        pushIfMatch(x, y - 1);
      }
    } else {
      for (let p = 0; p < w * h; p++) {
        const idx = p * 4;
        const delta = dist(idx);
        if (delta <= tol) {
          if (delta > tol * 0.75) {
            d[idx + 3] = Math.round(
              d[idx + 3] * ((delta - tol * 0.75) / (tol * 0.25))
            );
          } else {
            d[idx + 3] = 0;
          }
          cleared++;
        }
      }
    }

    ctx.putImageData(out, 0, 0);
    setRemovedPct(Math.round((cleared / (w * h)) * 100));
  };

  const handleFile = (file: File) => {
    setFileName(file.name.replace(/\.[^.]+$/, "") || "cutout");
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1200;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h);
        origDataRef.current = data;

        // Auto-sample top-left corner as default background color
        const toHex = (v: number) => v.toString(16).padStart(2, "0");
        const autoHex = `#${toHex(data.data[0])}${toHex(data.data[1])}${toHex(data.data[2])}`;
        setBgColor(autoHex);
        setHasImage(true);
        processCanvas(autoHex, tolerance, edgeOnly);
        trackTool("bg-remover", "image");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const pickColorFromCanvas = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const orig = origDataRef.current;
    if (!canvas || !orig) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(orig.width - 1, Math.floor(((e.clientX - rect.left) / rect.width) * orig.width)));
    const y = Math.max(0, Math.min(orig.height - 1, Math.floor(((e.clientY - rect.top) / rect.height) * orig.height)));
    const idx = (y * orig.width + x) * 4;
    const toHex = (v: number) => v.toString(16).padStart(2, "0");
    const hex = `#${toHex(orig.data[idx])}${toHex(orig.data[idx + 1])}${toHex(orig.data[idx + 2])}`;
    setBgColor(hex);
    processCanvas(hex, tolerance, edgeOnly);
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${fileName}-transparent.png`;
    a.click();
  };

  const bgClass =
    previewBg === "dark"
      ? "bg-slate-900"
      : previewBg === "white"
      ? "bg-white"
      : "bg-[linear-gradient(45deg,#e2e8f0_25%,transparent_25%),linear-gradient(-45deg,#e2e8f0_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e2e8f0_75%),linear-gradient(-45deg,transparent_75%,#e2e8f0_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0]";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950">
          <Upload className="h-4 w-4" />
          <span>{hasImage ? "Replace Image" : "Upload Image"}</span>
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

        {hasImage && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {removedPct}% background cleared
            </span>
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-black/[0.06] bg-slate-50/80 p-4 dark:border-cyan-500/20 dark:bg-slate-950/50 sm:grid-cols-4">
        <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Target Color</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => {
                setBgColor(e.target.value);
                processCanvas(e.target.value, tolerance, edgeOnly);
              }}
              className="h-9 w-12 cursor-pointer rounded-lg border border-black/10"
            />
            <code className="text-[11px]">{bgColor}</code>
          </div>
        </label>

        <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Tolerance ({tolerance})</span>
          <input
            type="range"
            min={5}
            max={120}
            value={tolerance}
            onChange={(e) => {
              const v = Number(e.target.value);
              setTolerance(v);
              processCanvas(bgColor, v, edgeOnly);
            }}
            className="w-full accent-brand-600"
          />
        </label>

        <div className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Removal Mode</span>
          <button
            type="button"
            onClick={() => {
              const next = !edgeOnly;
              setEdgeOnly(next);
              processCanvas(bgColor, tolerance, next);
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <Eraser className="h-3.5 w-3.5 text-brand-600 dark:text-cyan-400" />
            {edgeOnly ? "Edges Only (Flood)" : "Global Color Key"}
          </button>
        </div>

        <div className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Preview Backdrop</span>
          <div className="flex gap-1.5">
            {(["checker", "dark", "white"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPreviewBg(m)}
                className={`flex-1 rounded-lg py-2 text-[11px] font-semibold capitalize ${
                  previewBg === m
                    ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                    : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-400"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`flex min-h-[280px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-black/[0.08] p-4 dark:border-slate-700 ${bgClass}`}
      >
        <canvas
          ref={canvasRef}
          onClick={pickColorFromCanvas}
          className={`max-h-[460px] max-w-full cursor-crosshair rounded-lg shadow ${
            hasImage ? "block" : "hidden"
          }`}
        />
        {!hasImage && (
          <div className="text-center text-slate-500 dark:text-slate-400">
            <p className="text-sm font-semibold">
              Upload a photo, logo, or product shot to remove its background locally.
            </p>
            <p className="mt-1 text-xs">
              Works best on solid or clean backgrounds. Click anywhere on the preview to sample a color to erase!
            </p>
          </div>
        )}
      </div>

      {hasImage && (
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Tip: Click any background area in the image to re-sample the target color.</span>
          <button
            type="button"
            onClick={() => {
              setTolerance(38);
              setEdgeOnly(true);
              processCanvas(bgColor, 38, true);
            }}
            className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline dark:text-cyan-400"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Settings
          </button>
        </div>
      )}
    </div>
  );
}
