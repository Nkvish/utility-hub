"use client";

import React, { useState } from "react";
import { Upload, Download, Loader2, Lock, Unlock } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob, formatBytes } from "@/lib/utils";

export default function ImageResizerTool() {
  const { executeWithAuth } = useTrackTool();
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockAspect, setLockAspect] = useState(true);
  const [aspect, setAspect] = useState(4 / 3);
  const [mode, setMode] = useState<"exact-kb" | "quality">("exact-kb");
  const [targetKb, setTargetKb] = useState(100);
  const [quality, setQuality] = useState(0.85);
  const [format, setFormat] = useState<"image/jpeg" | "image/webp">("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResultMsg(null);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setAspect(img.naturalWidth / img.naturalHeight);
    };
    img.src = URL.createObjectURL(f);
  };

  const handleWidthChange = (val: number) => {
    setWidth(val);
    if (lockAspect && aspect > 0) {
      setHeight(Math.max(1, Math.round(val / aspect)));
    }
  };

  const handleHeightChange = (val: number) => {
    setHeight(val);
    if (lockAspect && aspect > 0) {
      setWidth(Math.max(1, Math.round(val * aspect)));
    }
  };

  const canvasToBlob = (
    canvas: HTMLCanvasElement,
    mime: string,
    q: number
  ): Promise<Blob> =>
    new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Blob creation failed"))),
        mime,
        q
      );
    });

  const handleProcess = async () => {
    if (!imgEl || !file) return;
    await executeWithAuth(
      "image-resizer",
      "image",
      async () => {
        setBusy(true);
        setResultMsg(null);
        try {
          let curW = Math.max(1, width);
          let curH = Math.max(1, height);

          const render = (w: number, h: number) => {
            const c = document.createElement("canvas");
            c.width = w;
            c.height = h;
            const ctx = c.getContext("2d")!;
            if (format === "image/jpeg") {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, w, h);
            }
            ctx.drawImage(imgEl, 0, 0, w, h);
            return c;
          };

          let finalBlob: Blob;

          if (mode === "quality") {
            const canvas = render(curW, curH);
            finalBlob = await canvasToBlob(canvas, format, quality);
          } else {
            const targetBytes = targetKb * 1024;
            let bestBlob: Blob | null = null;

            // Binary search quality first, then scale down if still above targetBytes
            for (let scaleAttempt = 0; scaleAttempt < 5; scaleAttempt++) {
              const canvas = render(curW, curH);
              let lo = 0.05;
              let hi = 0.98;
              let candidate = await canvasToBlob(canvas, format, lo);

              for (let iter = 0; iter < 8; iter++) {
                const mid = (lo + hi) / 2;
                const b = await canvasToBlob(canvas, format, mid);
                if (b.size <= targetBytes) {
                  candidate = b;
                  lo = mid;
                } else {
                  hi = mid;
                }
              }

              bestBlob = candidate;
              if (candidate.size <= targetBytes) break;

              curW = Math.max(32, Math.round(curW * 0.8));
              curH = Math.max(32, Math.round(curH * 0.8));
            }

            finalBlob = bestBlob!;
          }

          const ext = format === "image/webp" ? "webp" : "jpg";
          downloadBlob(finalBlob, `resized-${curW}x${curH}.${ext}`);
          setResultMsg(
            `Exported ${curW}×${curH}px (${formatBytes(finalBlob.size)} vs original ${formatBytes(
              file.size
            )}).`
          );
        } finally {
          setBusy(false);
        }
      },
      { width, height, mode, targetKb }
    );
  };

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold">
          {file ? `${file.name} (${formatBytes(file.size)})` : "Upload an image to resize & compress"}
        </span>
        {imgEl && (
          <span className="mt-1 text-xs text-slate-500">
            Original dimensions: {imgEl.naturalWidth} × {imgEl.naturalHeight} px
          </span>
        )}
        <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
      </label>

      <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
        <div className="flex items-end gap-2 sm:col-span-2">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-semibold">Width (px)</label>
            <input
              type="number"
              min={1}
              value={width}
              onChange={(e) => handleWidthChange(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="button"
            onClick={() => setLockAspect(!lockAspect)}
            className="mb-0.5 rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Lock aspect ratio"
          >
            {lockAspect ? <Lock className="h-4 w-4 text-brand-600" /> : <Unlock className="h-4 w-4" />}
          </button>
          <div className="flex-1">
            <label className="mb-1 block text-xs font-semibold">Height (px)</label>
            <input
              type="number"
              min={1}
              value={height}
              onChange={(e) => handleHeightChange(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Compression Mode</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("exact-kb")}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold ${
                mode === "exact-kb"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Target Max KB
            </button>
            <button
              type="button"
              onClick={() => setMode("quality")}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold ${
                mode === "quality"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Fixed Quality %
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Output Format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as "image/jpeg" | "image/webp")}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="image/jpeg">JPG (Universal)</option>
            <option value="image/webp">WebP (Smallest size)</option>
          </select>
        </div>

        {mode === "exact-kb" ? (
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">
              Target Maximum Size (KB)
            </label>
            <input
              type="number"
              min={10}
              max={10000}
              value={targetKb}
              onChange={(e) => setTargetKb(Number(e.target.value))}
              className="w-full max-w-xs rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        ) : (
          <div className="sm:col-span-2">
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span>Quality</span>
              <span>{Math.round(quality * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-brand-600"
            />
          </div>
        )}
      </div>

      {resultMsg && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {resultMsg}
        </p>
      )}

      <button
        type="button"
        disabled={busy || !imgEl}
        onClick={handleProcess}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        <span>Resize & Download Image</span>
      </button>
    </div>
  );
}
