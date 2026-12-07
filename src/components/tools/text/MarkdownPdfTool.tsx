"use client";

import React, { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { Download, Copy, Check } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob } from "@/lib/utils";

function escapeHtml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function markdownToHtml(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inList = false;

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith("### ")) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h3 class="text-base font-bold mt-4 mb-1">${escapeHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith("## ")) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h2 class="text-lg font-bold mt-5 mb-2">${escapeHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith("# ")) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h1 class="text-2xl font-extrabold mt-2 mb-3">${escapeHtml(line.slice(2))}</h1>`);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!inList) { out.push('<ul class="list-disc pl-5 space-y-1 my-2">'); inList = true; }
      out.push(`<li>${inlineFormat(line.slice(2))}</li>`);
    } else if (line.trim() === "") {
      if (inList) { out.push("</ul>"); inList = false; }
    } else {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<p class="my-2 leading-relaxed">${inlineFormat(line)}</p>`);
    }
  }
  if (inList) out.push("</ul>");
  return out.join("\n");
}

function inlineFormat(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, '<code class="rounded bg-slate-200 dark:bg-slate-700 px-1 py-0.5 text-xs">$1</code>');
}

export default function MarkdownPdfTool() {
  const { executeWithAuth } = useTrackTool();
  const [markdown, setMarkdown] = useState(
    `# Project Summary\n\nWelcome to **UtilityHub Markdown Studio**.\n\n## Key Highlights\n- 100% browser-side rendering\n- Clean **HTML** copy and **A4 PDF** export\n- Supports *headings*, *lists*, and \`inline code\`\n\n## Next Steps\nWrite or paste your notes on the left and export anytime.`
  );
  const [copiedHtml, setCopiedHtml] = useState(false);

  const htmlPreview = useMemo(() => markdownToHtml(markdown), [markdown]);

  const handleCopyHtml = async () => {
    await executeWithAuth("markdown-pdf", "text", async () => {
      await navigator.clipboard.writeText(htmlPreview);
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 1500);
    });
  };

  const handleExportPdf = async () => {
    await executeWithAuth("markdown-pdf", "text", () => {
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      let y = 20;
      const pageH = 280;

      for (const line of markdown.split("\n")) {
        let fontSize = 11;
        let text = line;
        let bold = false;

        if (line.startsWith("# ")) {
          fontSize = 18;
          text = line.slice(2);
          bold = true;
          y += 2;
        } else if (line.startsWith("## ")) {
          fontSize = 14;
          text = line.slice(3);
          bold = true;
          y += 2;
        } else if (line.startsWith("### ")) {
          fontSize = 12;
          text = line.slice(4);
          bold = true;
        } else if (line.startsWith("- ") || line.startsWith("* ")) {
          text = `• ${line.slice(2)}`;
        }

        text = text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/`(.+?)`/g, "$1");
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(fontSize);

        const wrapped = doc.splitTextToSize(text || " ", 170);
        if (y + wrapped.length * (fontSize * 0.45) > pageH) {
          doc.addPage("a4");
          y = 20;
        }
        doc.text(wrapped, 20, y);
        y += wrapped.length * (fontSize * 0.45) + 2;
      }

      downloadBlob(doc.output("blob"), `markdown-document-${Date.now()}.pdf`);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={handleCopyHtml}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
        >
          {copiedHtml ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiedHtml ? "Copied HTML" : "Copy HTML"}</span>
        </button>
        <button
          type="button"
          onClick={handleExportPdf}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export A4 PDF</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <textarea
          rows={15}
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 p-4 font-mono text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800"
        />
        <div
          className="min-h-[340px] rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          dangerouslySetInnerHTML={{ __html: htmlPreview }}
        />
      </div>
    </div>
  );
}
