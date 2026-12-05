"use client";

import React, { useMemo, useState } from "react";
import { Copy, Check, Trash2 } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function TextAnalyzerTool() {
  const { executeWithAuth } = useTrackTool();
  const [text, setText] = useState(
    "UtilityHub runs fast, private everyday tools directly inside your browser without uploading a single byte to any server."
  );
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, "").length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n+/).filter((p) => p.trim().length > 0).length
      : 0;
    const readMinutes = Math.max(0, Math.ceil((words / 200) * 10) / 10);
    const speakMinutes = Math.max(0, Math.ceil((words / 130) * 10) / 10);
    return {
      words,
      chars,
      charsNoSpace,
      sentences,
      paragraphs,
      readMinutes,
      speakMinutes,
    };
  }, [text]);

  const applyTransform = async (kind: string) => {
    await executeWithAuth(
      "text-analyzer",
      "text",
      () => {
        if (kind === "upper") setText(text.toUpperCase());
        else if (kind === "lower") setText(text.toLowerCase());
        else if (kind === "title") {
          setText(
            text.replace(
              /\w\S*/g,
              (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
            )
          );
        } else if (kind === "sentence") {
          setText(
            text
              .toLowerCase()
              .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())
          );
        } else if (kind === "camel") {
          const words = text
            .trim()
            .replace(/[^a-zA-Z0-9\s]/g, " ")
            .split(/\s+/)
            .filter(Boolean);
          setText(
            words
              .map((w, i) =>
                i === 0
                  ? w.toLowerCase()
                  : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
              )
              .join("")
          );
        } else if (kind === "snake") {
          setText(
            text
              .trim()
              .replace(/[^a-zA-Z0-9\s]/g, " ")
              .split(/\s+/)
              .filter(Boolean)
              .join("_")
              .toLowerCase()
          );
        } else if (kind === "kebab") {
          setText(
            text
              .trim()
              .replace(/[^a-zA-Z0-9\s]/g, " ")
              .split(/\s+/)
              .filter(Boolean)
              .join("-")
              .toLowerCase()
          );
        } else if (kind === "clean") {
          setText(text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim());
        }
      },
      { transform: kind }
    );
  };

  const handleCopy = async () => {
    await executeWithAuth("text-analyzer", "text", async () => {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Words", stats.words],
          ["Characters", stats.chars],
          ["No Spaces", stats.charsNoSpace],
          ["Sentences", stats.sentences],
          ["Paragraphs", stats.paragraphs],
          ["Read Time", `${stats.readMinutes} min`],
        ].map(([label, val]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40"
          >
            <p className="text-[11px] font-medium text-slate-500">{label}</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {val}
            </p>
          </div>
        ))}
      </div>

      <textarea
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text here..."
        className="w-full rounded-2xl border border-slate-200 p-4 text-sm leading-relaxed outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800"
      />

      <div className="flex flex-wrap gap-2">
        {[
          ["upper", "UPPERCASE"],
          ["lower", "lowercase"],
          ["title", "Title Case"],
          ["sentence", "Sentence case"],
          ["camel", "camelCase"],
          ["snake", "snake_case"],
          ["kebab", "kebab-case"],
          ["clean", "Trim Extra Spaces"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => applyTransform(id)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {label}
          </button>
        ))}

        <button
          type="button"
          onClick={handleCopy}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy Text"}</span>
        </button>

        <button
          type="button"
          onClick={() => setText("")}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}
