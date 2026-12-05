"use client";

import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import {
  Upload,
  ArrowUp,
  ArrowDown,
  Trash2,
  Download,
  Loader2,
  FileText,
} from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob, formatBytes } from "@/lib/utils";

interface PdfItem {
  id: string;
  file: File;
}

export default function PdfMergeTool() {
  const { executeWithAuth } = useTrackTool();
  const [files, setFiles] = useState<PdfItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setStatus(null);
    const selected = Array.from(e.target.files ?? []).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (selected.length === 0) return;

    setFiles((prev) => [
      ...prev,
      ...selected.map((file) => ({
        id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
        file,
      })),
    ]);
    e.target.value = "";
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeItem = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError("Please select at least 2 PDF files to merge.");
      return;
    }

    await executeWithAuth(
      "pdf-merge",
      "pdf",
      async () => {
        setBusy(true);
        setError(null);
        setStatus("Merging PDFs locally in memory...");
        try {
          const mergedPdf = await PDFDocument.create();
          for (const item of files) {
            const bytes = await item.file.arrayBuffer();
            const doc = await PDFDocument.load(bytes);
            const copiedPages = await mergedPdf.copyPages(
              doc,
              doc.getPageIndices()
            );
            copiedPages.forEach((page) => mergedPdf.addPage(page));
          }

          const mergedBytes = await mergedPdf.save();
          const blob = new Blob([new Uint8Array(mergedBytes)], {
            type: "application/pdf",
          });
          downloadBlob(blob, `merged-${Date.now()}.pdf`);
          setStatus(
            `Merged ${files.length} PDFs (${mergedPdf.getPageCount()} pages, ${formatBytes(
              blob.size
            )}).`
          );
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to merge PDFs. Ensure none are password-locked."
          );
        } finally {
          setBusy(false);
        }
      },
      { fileCount: files.length }
    );
  };

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 hover:bg-brand-50/30 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-brand-500">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Click to select PDF files
        </span>
        <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Select 2 or more PDFs. Files never leave your browser.
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>Selected Files ({files.length}) — Drag order via arrows</span>
            <button
              type="button"
              onClick={() => setFiles([])}
              className="text-rose-600 hover:underline dark:text-rose-400"
            >
              Clear all
            </button>
          </div>
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {files.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {idx + 1}
                  </span>
                  <FileText className="h-4 w-4 shrink-0 text-rose-500" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800 dark:text-slate-200">
                      {item.file.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === files.length - 1}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    aria-label="Remove file"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}

      {status && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {status}
        </p>
      )}

      <button
        type="button"
        onClick={handleMerge}
        disabled={busy || files.length < 2}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        <span>Merge & Download PDF</span>
      </button>
    </div>
  );
}
