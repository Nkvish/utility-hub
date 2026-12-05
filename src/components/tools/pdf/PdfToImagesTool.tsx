"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { Upload, FileImage, Download, Loader2, Archive } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { loadPdfJs } from "@/lib/pdfjs";
import { downloadBlob, downloadDataUrl } from "@/lib/utils";

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
}

export default function PdfToImagesTool() {
  const { executeWithAuth } = useTrackTool();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [scale, setScale] = useState(2);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setPages([]);
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const handleRender = async () => {
    if (!file) return;
    await executeWithAuth(
      "pdf-to-images",
      "pdf",
      async () => {
        setBusy(true);
        setError(null);
        setPages([]);
        try {
          const pdfjs = await loadPdfJs();
          const bytes = await file.arrayBuffer();
          const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes) })
            .promise;
          const rendered: RenderedPage[] = [];
          const mime = format === "png" ? "image/png" : "image/jpeg";

          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale });
            const canvas = document.createElement("canvas");
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas context failed");
            if (format === "jpeg") {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            await page.render({ canvasContext: ctx, viewport }).promise;
            rendered.push({
              pageNumber: i,
              dataUrl: canvas.toDataURL(mime, 0.92),
            });
          }

          setPages(rendered);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Failed to render PDF pages."
          );
        } finally {
          setBusy(false);
        }
      },
      { format, scale }
    );
  };

  const handleDownloadAllZip = async () => {
    if (pages.length === 0) return;
    const zip = new JSZip();
    for (const p of pages) {
      const base64 = p.dataUrl.split(",")[1];
      zip.file(`page-${p.pageNumber}.${format === "png" ? "png" : "jpg"}`, base64, {
        base64: true,
      });
    }
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, `${file?.name.replace(/\.pdf$/i, "") ?? "pdf"}-images.zip`);
  };

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {file ? file.name : "Upload a PDF to convert pages to images"}
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFile}
          className="hidden"
        />
      </label>

      <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold">Output Format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as "png" | "jpeg")}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="png">PNG (Lossless)</option>
            <option value="jpeg">JPG (Smaller file size)</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold">
            Resolution Scale ({scale}x)
          </label>
          <select
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value={1}>1x (72 DPI — Fast)</option>
            <option value={1.5}>1.5x (108 DPI)</option>
            <option value={2}>2x (144 DPI — Sharp)</option>
            <option value={3}>3x (216 DPI — Print)</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleRender}
          disabled={busy || !file}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileImage className="h-4 w-4" />
          )}
          <span>Render PDF Pages</span>
        </button>

        {pages.length > 1 && (
          <button
            type="button"
            onClick={handleDownloadAllZip}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <Archive className="h-4 w-4" />
            <span>Download All ({pages.length}) as ZIP</span>
          </button>
        )}
      </div>

      {pages.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <div
              key={p.pageNumber}
              className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
            >
              <img
                src={p.dataUrl}
                alt={`Page ${p.pageNumber}`}
                className="mb-3 max-h-64 w-full rounded-lg border border-slate-100 object-contain dark:border-slate-800"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Page {p.pageNumber}</span>
                <button
                  type="button"
                  onClick={() =>
                    downloadDataUrl(
                      p.dataUrl,
                      `page-${p.pageNumber}.${format === "png" ? "png" : "jpg"}`
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
