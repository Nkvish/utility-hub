"use client";

import React, { useState } from "react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { Upload, Stamp, Loader2 } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob, formatBytes } from "@/lib/utils";

export default function PdfWatermarkTool() {
  const { executeWithAuth } = useTrackTool();
  const [file, setFile] = useState<File | null>(null);
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(0.25);
  const [fontSize, setFontSize] = useState(44);
  const [colorHex, setColorHex] = useState("#64748b");
  const [addPageNumbers, setAddPageNumbers] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hexToRgb01 = (hex: string): [number, number, number] => {
    const n = parseInt(hex.replace("#", ""), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  };

  const handleApply = async () => {
    if (!file) return;
    await executeWithAuth(
      "pdf-watermark",
      "pdf",
      async () => {
        setBusy(true);
        setError(null);
        setStatus(null);
        try {
          const bytes = await file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(bytes);
          const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
          const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
          const pages = pdfDoc.getPages();
          const [r, g, b] = hexToRgb01(colorHex);

          pages.forEach((page, idx) => {
            const { width, height } = page.getSize();
            if (watermarkText.trim()) {
              const textWidth = font.widthOfTextAtSize(
                watermarkText.trim(),
                fontSize
              );
              page.drawText(watermarkText.trim(), {
                x: Math.max(20, width / 2 - textWidth * 0.35),
                y: height / 2 - fontSize * 0.25,
                size: fontSize,
                font,
                color: rgb(r, g, b),
                opacity,
                rotate: degrees(45),
              });
            }

            if (addPageNumbers) {
              const label = `Page ${idx + 1} of ${pages.length}`;
              const labelW = regularFont.widthOfTextAtSize(label, 10);
              page.drawText(label, {
                x: width / 2 - labelW / 2,
                y: 18,
                size: 10,
                font: regularFont,
                color: rgb(0.35, 0.38, 0.45),
              });
            }
          });

          const outBytes = await pdfDoc.save();
          const blob = new Blob([new Uint8Array(outBytes)], {
            type: "application/pdf",
          });
          downloadBlob(blob, `watermarked-${file.name}`);
          setStatus(
            `Processed ${pages.length} pages (${formatBytes(blob.size)}).`
          );
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Failed to watermark PDF."
          );
        } finally {
          setBusy(false);
        }
      },
      { hasWatermark: Boolean(watermarkText.trim()), addPageNumbers }
    );
  };

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold">
          {file ? `${file.name} (${formatBytes(file.size)})` : "Upload PDF to stamp watermark or page numbers"}
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => {
            setError(null);
            setStatus(null);
            const f = e.target.files?.[0];
            if (f) setFile(f);
          }}
          className="hidden"
        />
      </label>

      <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            Watermark Text (leave blank for page numbers only)
          </label>
          <input
            type="text"
            value={watermarkText}
            onChange={(e) => setWatermarkText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Watermark Color</label>
          <input
            type="color"
            value={colorHex}
            onChange={(e) => setColorHex(e.target.value)}
            className="h-10 w-24 cursor-pointer rounded-lg border border-slate-200"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs font-semibold">
            <span>Opacity</span>
            <span>{Math.round(opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={0.8}
            step={0.05}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs font-semibold">
            <span>Font Size</span>
            <span>{fontSize} pt</span>
          </div>
          <input
            type="range"
            min={18}
            max={96}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </div>
        <label className="flex items-center gap-2 text-xs font-medium sm:col-span-2">
          <input
            type="checkbox"
            checked={addPageNumbers}
            onChange={(e) => setAddPageNumbers(e.target.checked)}
            className="rounded accent-brand-600"
          />
          <span>Add &quot;Page X of Y&quot; footer numbers</span>
        </label>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
      {status && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700">
          {status}
        </p>
      )}

      <button
        type="button"
        disabled={busy || !file}
        onClick={handleApply}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Stamp className="h-4 w-4" />}
        <span>Apply & Download PDF</span>
      </button>
    </div>
  );
}
