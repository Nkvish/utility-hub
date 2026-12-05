"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { jsPDF } from "jspdf";
import { Upload, Minimize2, Loader2 } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { loadPdfJs } from "@/lib/pdfjs";
import { downloadBlob, formatBytes } from "@/lib/utils";

export default function PdfCompressTool() {
  const { executeWithAuth } = useTrackTool();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"lossless" | "rasterize">("rasterize");
  const [quality, setQuality] = useState(0.65);
  const [scale, setScale] = useState(1.25);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{
    original: number;
    compressed: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setResultInfo(null);
    setProgress(null);
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const handleCompress = async () => {
    if (!file) return;

    await executeWithAuth(
      "pdf-compress",
      "pdf",
      async () => {
        setBusy(true);
        setError(null);
        setResultInfo(null);

        try {
          const bytes = await file.arrayBuffer();

          if (mode === "lossless") {
            setProgress("Optimizing PDF object streams...");
            const doc = await PDFDocument.load(bytes);
            const outBytes = await doc.save({ useObjectStreams: true });
            const blob = new Blob([new Uint8Array(outBytes)], {
              type: "application/pdf",
            });
            downloadBlob(blob, `compressed-${file.name}`);
            setResultInfo({ original: file.size, compressed: blob.size });
          } else {
            const pdfjs = await loadPdfJs();
            const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes) })
              .promise;
            const total = pdf.numPages;

            let doc: jsPDF | null = null;

            for (let i = 1; i <= total; i++) {
              setProgress(`Compressing page ${i} of ${total}...`);
              const page = await pdf.getPage(i);
              const viewport = page.getViewport({ scale });
              const canvas = document.createElement("canvas");
              canvas.width = Math.floor(viewport.width);
              canvas.height = Math.floor(viewport.height);
              const ctx = canvas.getContext("2d");
              if (!ctx) throw new Error("Canvas context unavailable");

              await page.render({ canvasContext: ctx, viewport }).promise;
              const imgData = canvas.toDataURL("image/jpeg", quality);
              const orientation =
                viewport.width > viewport.height ? "landscape" : "portrait";
              const ptWidth = (viewport.width / scale) * 0.75;
              const ptHeight = (viewport.height / scale) * 0.75;

              if (!doc) {
                doc = new jsPDF({
                  orientation,
                  unit: "pt",
                  format: [ptWidth, ptHeight],
                  compress: true,
                });
              } else {
                doc.addPage([ptWidth, ptHeight], orientation);
              }
              doc.addImage(imgData, "JPEG", 0, 0, ptWidth, ptHeight);
            }

            if (!doc) throw new Error("PDF had no pages");
            const outBlob = doc.output("blob");
            downloadBlob(outBlob, `compressed-${file.name}`);
            setResultInfo({ original: file.size, compressed: outBlob.size });
          }
          setProgress(null);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Failed to compress PDF."
          );
          setProgress(null);
        } finally {
          setBusy(false);
        }
      },
      { mode, quality, scale }
    );
  };

  const savingsPct =
    resultInfo && resultInfo.original > 0
      ? Math.round(
          ((resultInfo.original - resultInfo.compressed) / resultInfo.original) *
            100
        )
      : 0;

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {file ? file.name : "Upload a PDF to compress"}
        </span>
        {file && (
          <span className="mt-1 text-xs text-slate-500">
            Original size: {formatBytes(file.size)}
          </span>
        )}
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFile}
          className="hidden"
        />
      </label>

      <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Compression Mode
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("rasterize")}
              className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                mode === "rasterize"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Strong (Scan/Image DPI)
            </button>
            <button
              type="button"
              onClick={() => setMode("lossless")}
              className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                mode === "lossless"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Lossless (Keep Vector Text)
            </button>
          </div>
        </div>

        {mode === "rasterize" && (
          <div className="space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>JPEG Quality</span>
                <span>{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={0.9}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>Render Scale (Resolution)</span>
                <span>{scale.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.75}
                max={2}
                step={0.25}
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
          </div>
        )}
      </div>

      {progress && (
        <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
          {progress}
        </p>
      )}
      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}
      {resultInfo && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          Original: <strong>{formatBytes(resultInfo.original)}</strong> →
          Compressed: <strong>{formatBytes(resultInfo.compressed)}</strong> (
          {savingsPct >= 0
            ? `${savingsPct}% smaller`
            : `${Math.abs(savingsPct)}% larger — try Lossless or lower quality`}
          )
        </div>
      )}

      <button
        type="button"
        onClick={handleCompress}
        disabled={busy || !file}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Minimize2 className="h-4 w-4" />
        )}
        <span>Compress & Download PDF</span>
      </button>
    </div>
  );
}
