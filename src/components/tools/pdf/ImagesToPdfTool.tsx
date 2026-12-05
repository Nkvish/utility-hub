"use client";

import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { Upload, Trash2, Download, Loader2, ArrowUp, ArrowDown } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob, formatBytes } from "@/lib/utils";

interface ImgItem {
  id: string;
  file: File;
  previewUrl: string;
}

export default function ImagesToPdfTool() {
  const { executeWithAuth } = useTrackTool();
  const [images, setImages] = useState<ImgItem[]>([]);
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [marginMm, setMarginMm] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = Array.from(e.target.files ?? []).filter((f) =>
      f.type.startsWith("image/")
    );
    const next = files.map((file) => ({
      id: `${file.name}-${crypto.randomUUID()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...next]);
    e.target.value = "";
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const remove = (id: string) => {
    setImages((prev) => prev.filter((i) => i.id !== id));
  };

  const loadImageEl = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  const handleGenerate = async () => {
    if (images.length === 0) {
      setError("Please add at least one image.");
      return;
    }

    await executeWithAuth(
      "images-to-pdf",
      "pdf",
      async () => {
        setBusy(true);
        setError(null);
        try {
          const doc = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: pageSize,
            compress: true,
          });

          for (let i = 0; i < images.length; i++) {
            if (i > 0) doc.addPage(pageSize, "portrait");
            const img = await loadImageEl(images[i].previewUrl);

            // Convert via canvas to guarantee clean JPEG embedding (works for WebP, PNG, JPG)
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas context failed");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

            const pageW = doc.internal.pageSize.getWidth();
            const pageH = doc.internal.pageSize.getHeight();
            const maxW = pageW - marginMm * 2;
            const maxH = pageH - marginMm * 2;

            const ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
            const drawW = img.naturalWidth * ratio;
            const drawH = img.naturalHeight * ratio;
            const x = (pageW - drawW) / 2;
            const y = (pageH - drawH) / 2;

            doc.addImage(dataUrl, "JPEG", x, y, drawW, drawH);
          }

          const blob = doc.output("blob");
          downloadBlob(blob, `images-bundle-${Date.now()}.pdf`);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Failed to generate PDF."
          );
        } finally {
          setBusy(false);
        }
      },
      { imageCount: images.length, pageSize }
    );
  };

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Select JPG, PNG, or WebP images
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
          <label className="mb-1.5 block text-xs font-semibold">Page Size</label>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as "a4" | "letter")}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="letter">US Letter (8.5 × 11 in)</option>
          </select>
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs font-semibold">
            <span>Page Margin</span>
            <span>{marginMm} mm</span>
          </div>
          <input
            type="range"
            min={0}
            max={25}
            value={marginMm}
            onChange={(e) => setMarginMm(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 p-2 dark:border-slate-800"
            >
              <img
                src={item.previewUrl}
                alt={item.file.name}
                className="h-32 w-full rounded-lg object-cover"
              />
              <p className="mt-1.5 truncate text-xs font-medium">
                {idx + 1}. {item.file.name}
              </p>
              <p className="text-[11px] text-slate-500">
                {formatBytes(item.file.size)}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === images.length - 1}
                    className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="rounded p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleGenerate}
        disabled={busy || images.length === 0}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        <span>Convert to PDF ({images.length})</span>
      </button>
    </div>
  );
}
