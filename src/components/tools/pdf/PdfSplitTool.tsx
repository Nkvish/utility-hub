"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { Upload, Scissors, Loader2, Archive } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob, formatBytes } from "@/lib/utils";

function parsePageRanges(input: string, maxPages: number): number[] {
  const pages = new Set<number>();
  const parts = input
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-");
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end)) {
        const lo = Math.max(1, Math.min(start, end));
        const hi = Math.min(maxPages, Math.max(start, end));
        for (let i = lo; i <= hi; i++) pages.add(i);
      }
    } else {
      const p = parseInt(part, 10);
      if (!isNaN(p) && p >= 1 && p <= maxPages) pages.add(p);
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}

export default function PdfSplitTool() {
  const { executeWithAuth } = useTrackTool();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [rangeInput, setRangeInput] = useState("1");
  const [mode, setMode] = useState<"extract" | "split-all">("extract");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setMessage(null);
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const total = doc.getPageCount();
      setFile(f);
      setPageCount(total);
      setRangeInput(total > 1 ? `1-${Math.min(2, total)}` : "1");
    } catch {
      setError("Could not read PDF. It may be corrupted or encrypted.");
    }
  };

  const handleRun = async () => {
    if (!file) {
      setError("Please upload a PDF file first.");
      return;
    }

    await executeWithAuth(
      "pdf-split",
      "pdf",
      async () => {
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
          const bytes = await file.arrayBuffer();
          const srcDoc = await PDFDocument.load(bytes);

          if (mode === "extract") {
            const pages = parsePageRanges(rangeInput, pageCount);
            if (pages.length === 0) {
              setError(`Enter valid page numbers between 1 and ${pageCount}.`);
              setBusy(false);
              return;
            }
            const outDoc = await PDFDocument.create();
            const copied = await outDoc.copyPages(
              srcDoc,
              pages.map((p) => p - 1)
            );
            copied.forEach((p) => outDoc.addPage(p));
            const outBytes = await outDoc.save();
            const blob = new Blob([new Uint8Array(outBytes)], {
              type: "application/pdf",
            });
            downloadBlob(blob, `extracted-pages-${file.name}`);
            setMessage(
              `Extracted ${pages.length} page(s) (${formatBytes(blob.size)}).`
            );
          } else {
            const zip = new JSZip();
            for (let i = 0; i < pageCount; i++) {
              const singleDoc = await PDFDocument.create();
              const [copied] = await singleDoc.copyPages(srcDoc, [i]);
              singleDoc.addPage(copied);
              const outBytes = await singleDoc.save();
              zip.file(`page-${i + 1}.pdf`, outBytes);
            }
            const zipBlob = await zip.generateAsync({ type: "blob" });
            downloadBlob(zipBlob, `${file.name.replace(/\.pdf$/i, "")}-pages.zip`);
            setMessage(
              `Split ${pageCount} pages into a ZIP (${formatBytes(zipBlob.size)}).`
            );
          }
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Failed to split PDF."
          );
        } finally {
          setBusy(false);
        }
      },
      { mode, pageCount }
    );
  };

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {file ? file.name : "Upload a PDF file to split or extract"}
        </span>
        {file && (
          <span className="mt-1 text-xs text-slate-500">
            {pageCount} pages • {formatBytes(file.size)}
          </span>
        )}
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFile}
          className="hidden"
        />
      </label>

      {file && (
        <div className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setMode("extract")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                mode === "extract"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Extract Specific Pages (PDF)
            </button>
            <button
              type="button"
              onClick={() => setMode("split-all")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                mode === "split-all"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Split Every Page (ZIP)
            </button>
          </div>

          {mode === "extract" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Page ranges (1 to {pageCount}) — e.g. <code>1-3, 5, 8</code>
              </label>
              <input
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={handleRun}
        disabled={busy || !file}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : mode === "extract" ? (
          <Scissors className="h-4 w-4" />
        ) : (
          <Archive className="h-4 w-4" />
        )}
        <span>
          {mode === "extract" ? "Extract & Download PDF" : "Split All into ZIP"}
        </span>
      </button>
    </div>
  );
}
