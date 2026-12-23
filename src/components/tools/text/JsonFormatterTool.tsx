"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Minimize2, Sparkles, ArrowDownAZ } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort()) {
      out[k] = sortKeysDeep((value as Record<string, unknown>)[k]);
    }
    return out;
  }
  return value;
}

export default function JsonFormatterTool() {
  const { trackTool } = useTrackTool();
  const [input, setInput] = useState(
    '{"app":"UtilityHub","games":21,"privacyFirst":true,"tags":["pdf","image","arcade"]}'
  );
  const [indent, setIndent] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const run = (mode: "format" | "minify" | "sort") => {
    try {
      const parsed = JSON.parse(input);
      const result =
        mode === "minify"
          ? JSON.stringify(parsed)
          : mode === "sort"
          ? JSON.stringify(sortKeysDeep(parsed), null, indent)
          : JSON.stringify(parsed, null, indent);
      setInput(result);
      setError(null);
      trackTool("json-formatter", "text");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON syntax");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  const download = () => {
    const blob = new Blob([input], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "formatted.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => run("format")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
          >
            <Sparkles className="h-3.5 w-3.5" /> Format / Validate
          </button>
          <button
            type="button"
            onClick={() => run("minify")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Minify
          </button>
          <button
            type="button"
            onClick={() => run("sort")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <ArrowDownAZ className="h-3.5 w-3.5" /> Sort Keys
          </button>
          <select
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={download}
            className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <Download className="h-3.5 w-3.5" /> .json
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          Syntax Error: {error}
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300">
          {input.length.toLocaleString()} bytes • Ready to validate &amp; format locally
        </div>
      )}

      <textarea
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setError(null);
        }}
        rows={16}
        spellCheck={false}
        className="w-full rounded-2xl border border-black/[0.08] bg-slate-950 p-4 font-mono text-xs leading-relaxed text-cyan-200 outline-none focus:border-cyan-400"
      />
    </div>
  );
}
