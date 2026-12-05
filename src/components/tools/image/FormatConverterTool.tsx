"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { Upload, RefreshCw, Loader2 } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob, formatBytes } from "@/lib/utils";

type TargetFmt = "image/webp" | "image/png" | "image/jpeg";

export default function FormatConverterTool() {
  const { executeWithAuth } = useTrackTool();
  const [files, setFiles] = useState<File[]>([]);
  const [targetFormat, setTargetFormat] = useState<TargetFmt>("image/webp");
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStatus(null);
    const list = Array.from(e.target.files ?? []).filter((f) =>
      f.type.startsWith("image/")
    );
    setFiles(list);
  };

  const convertFile = (file: File): Promise<{ name: string; blob: Blob }> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        if (targetFormat === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("Conversion failed"));
            const ext =
              targetFormat === "image/webp"
                ? "webp"
                : targetFormat === "image/png"
                ? "png"
                : "jpg";
            const base = file.name.replace(/\.[^.]+$/, "");
            resolve({ name: `${base}.${ext}`, blob });
          },
          targetFormat,
          quality
        );
      };
      img.onerror = reject;
      img.src = url;
    });

  const handleConvert = async () => {
    if (files.length === 0) return;
    await executeWithAuth(
      "format-converter",
      "image",
      async () => {
        setBusy(true);
        setStatus(null);
        try {
          if (files.length === 1) {
            const { name, blob } = await convertFile(files[0]);
            downloadBlob(blob, name);
            setStatus(`Converted to ${name} (${formatBytes(blob.size)}).`);
          } else {
            const zip = new JSZip();
            for (const f of files) {
              const { name, blob } = await convertFile(f);
              zip.file(name, blob);
            }
            const zipBlob = await zip.generateAsync({ type: "blob" });
            downloadBlob(zipBlob, `converted-images.zip`);
            setStatus(`Converted ${files.length} images into ZIP (${formatBytes(zipBlob.size)}).`);
          }
        } finally {
          setBusy(false);
        }
      },
      { count: files.length, targetFormat }
    );
  };

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold">
          {files.length > 0
            ? `${files.length} image(s) selected`
            : "Select one or multiple images (PNG, JPG, WebP, GIF, BMP)"}
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleSelect}
          className="hidden"
        />
      </label>

      <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold">Target Format</label>
          <select
            value={targetFormat}
            onChange={(e) => setTargetFormat(e.target.value as TargetFmt)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="image/webp">WebP (Modern & Compact)</option>
            <option value="image/png">PNG (Lossless + Transparency)</option>
            <option value="image/jpeg">JPG (Compatible Everywhere)</option>
          </select>
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs font-semibold">
            <span>Quality (JPG / WebP)</span>
            <span>{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            disabled={targetFormat === "image/png"}
            className="w-full accent-brand-600"
          />
        </div>
      </div>

      {status && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {status}
        </p>
      )}

      <button
        type="button"
        disabled={busy || files.length === 0}
        onClick={handleConvert}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        <span>Convert & Download</span>
      </button>
    </div>
  );
}
