"use client";

import React, { useState } from "react";
import { FileDown } from "lucide-react";
import { jsPDF } from "jspdf";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function TextToPdfTool() {
  const { trackTool } = useTrackTool();
  const [title, setTitle] = useState("Meeting Notes");
  const [body, setBody] = useState(
    "Paste any notes, essays, scripts, or plain text here.\n\nThis tool converts your text into a clean, multi-page printable PDF directly in your browser without uploading a single byte."
  );
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [fontSize, setFontSize] = useState(11);
  const [margin, setMargin] = useState(18);
  const [pageNumbers, setPageNumbers] = useState(true);

  const exportPdf = () => {
    const doc = new jsPDF({ unit: "mm", format: pageSize });
    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();
    const usableW = pw - margin * 2;
    let y = margin;

    if (title.trim()) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(fontSize + 6);
      doc.text(title.trim(), margin, y + 4);
      y += 12;
      doc.setDrawColor(210);
      doc.line(margin, y - 4, pw - margin, y - 4);
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(fontSize);
    const lineH = fontSize * 0.48 + 1.8;
    const lines = doc.splitTextToSize(body, usableW) as string[];

    for (const ln of lines) {
      if (y + lineH > ph - margin - 6) {
        doc.addPage();
        y = margin;
      }
      doc.text(ln, margin, y);
      y += lineH;
    }

    if (pageNumbers) {
      const total = doc.getNumberOfPages();
      doc.setFontSize(9);
      doc.setTextColor(120);
      for (let i = 1; i <= total; i++) {
        doc.setPage(i);
        doc.text(`Page ${i} of ${total}`, pw / 2, ph - 8, { align: "center" });
      }
    }

    const safe = (title.trim() || "document")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    doc.save(`${safe}.pdf`);
    trackTool("text-to-pdf", "pdf");
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300 sm:col-span-2">
          <span>Document Title (Optional)</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm text-slate-900 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-white"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Page Size</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as "a4" | "letter")}
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm dark:border-cyan-500/25 dark:bg-slate-900 dark:text-white"
          >
            <option value="a4">A4</option>
            <option value="letter">US Letter</option>
          </select>
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Font Size ({fontSize}pt)</span>
          <input
            type="number"
            min={8}
            max={22}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value) || 11)}
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm dark:border-cyan-500/25 dark:bg-slate-900 dark:text-white"
          />
        </label>
      </div>

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={14}
        placeholder="Paste or type your text here..."
        className="w-full rounded-2xl border border-black/[0.08] bg-white p-4 font-mono text-sm leading-relaxed text-slate-900 outline-none focus:border-brand-600 dark:border-cyan-500/25 dark:bg-slate-950 dark:text-slate-100"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <label className="inline-flex items-center gap-2">
            <span>Margin ({margin}mm)</span>
            <input
              type="range"
              min={10}
              max={35}
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="w-24 accent-brand-600"
            />
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={pageNumbers}
              onChange={(e) => setPageNumbers(e.target.checked)}
              className="rounded accent-brand-600"
            />
            Add page numbers
          </label>
        </div>

        <button
          type="button"
          onClick={exportPdf}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
        >
          <FileDown className="h-4 w-4" />
          Export Printable PDF
        </button>
      </div>
    </div>
  );
}
