"use client";

import React, { useState } from "react";
import { createWorker } from "tesseract.js";
import { Upload, ScanText, Copy, Download, Loader2, Check } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadText } from "@/lib/utils";

const LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "spa", label: "Spanish" },
  { code: "fra", label: "French" },
  { code: "deu", label: "German" },
  { code: "hin", label: "Hindi" },
  { code: "ara", label: "Arabic" },
];

export default function ClientOcrTool() {
  const { executeWithAuth } = useTrackTool();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [lang, setLang] = useState("eng");
  const [progress, setProgress] = useState<number>(0);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setText("");
  };

  const handleRunOcr = async () => {
    if (!file) return;
    await executeWithAuth(
      "client-ocr",
      "pdf",
      async () => {
        setBusy(true);
        setError(null);
        setProgress(0);
        setStatusLabel("Initializing Tesseract WASM engine...");
        try {
          const worker = await createWorker(lang, 1, {
            logger: (m) => {
              if (m.status) setStatusLabel(m.status);
              if (typeof m.progress === "number") {
                setProgress(Math.round(m.progress * 100));
              }
            },
          });
          const {
            data: { text: extracted },
          } = await worker.recognize(file);
          await worker.terminate();
          setText(extracted.trim());
          setStatusLabel("OCR completed!");
        } catch (err) {
          setError(err instanceof Error ? err.message : "OCR failed.");
        } finally {
          setBusy(false);
        }
      },
      { lang }
    );
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
            <Upload className="mb-2 h-7 w-7 text-brand-600 dark:text-brand-400" />
            <span className="text-sm font-semibold">
              {file ? file.name : "Upload image (JPG, PNG, WebP) for OCR"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </label>

          {preview && (
            <img
              src={preview}
              alt="OCR source"
              className="max-h-64 w-full rounded-xl border border-slate-200 object-contain dark:border-slate-800"
            />
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Document Language
            </label>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleRunOcr}
            disabled={busy || !file}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ScanText className="h-4 w-4" />
            )}
            <span>Extract Text (OCR)</span>
          </button>

          {busy && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="capitalize">{statusLabel}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full bg-brand-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Extracted Text
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!text}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                disabled={!text}
                onClick={() => downloadText(text, "ocr-extracted.txt")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>.TXT</span>
              </button>
            </div>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Recognized text will appear here..."
            rows={14}
            className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800/60"
          />
        </div>
      </div>
    </div>
  );
}
