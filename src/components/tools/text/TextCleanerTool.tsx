"use client";

import React, { useState } from "react";
import { Copy, Check, Trash2 } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function TextCleanerTool() {
  const { trackTool } = useTrackTool();
  const [text, setText] = useState(
    "Hello   world!!\u200B\n\n\nThis   has   “smart quotes”   and\nextra   line breaks.\nDuplicate line\nDuplicate line"
  );
  const [copied, setCopied] = useState(false);

  const clean = (action: string) => {
    let next = text;
    if (action === "all") {
      next = next
        .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, " ")
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .split("\n")
        .map((l) => l.trim())
        .join("\n")
        .trim();
    } else if (action === "spaces") {
      next = next.replace(/[ \t]+/g, " ").trim();
    } else if (action === "lines") {
      next = next.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();
    } else if (action === "empty-lines") {
      next = next
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .join("\n");
    } else if (action === "dedupe") {
      const seen = new Set<string>();
      next = next
        .split(/\r?\n/)
        .filter((l) => {
          const k = l.trim();
          if (!k) return true;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        })
        .join("\n");
    } else if (action === "unicode") {
      next = next
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        .replace(/\u00A0/g, " ")
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/[–—]/g, "-")
        .replace(/…/g, "...");
    } else if (action === "html") {
      next = next.replace(/<[^>]*>/g, "");
    } else if (action === "urls") {
      next = next.replace(/https?:\/\/\S+/g, "").replace(/[ \t]{2,}/g, " ");
    }
    setText(next);
    trackTool("text-cleaner", "text");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          ["all", "✨ One-Click Clean"],
          ["spaces", "Collapse Spaces"],
          ["lines", "Remove Line Breaks"],
          ["empty-lines", "Strip Blank Lines"],
          ["dedupe", "Remove Duplicate Lines"],
          ["unicode", "Fix Weird Unicode"],
          ["html", "Strip HTML Tags"],
          ["urls", "Remove URLs"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => clean(id)}
            className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
              id === "all"
                ? "bg-brand-600 text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        className="w-full rounded-2xl border border-black/[0.08] bg-white p-4 text-sm leading-relaxed text-slate-900 outline-none focus:border-brand-600 dark:border-cyan-500/25 dark:bg-slate-950 dark:text-slate-100"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {text.length} chars · {text.split(/\r?\n/).length} lines
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setText("")}
            className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 py-1.5 font-semibold hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-1.5 font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy Cleaned Text"}
          </button>
        </div>
      </div>
    </div>
  );
}
