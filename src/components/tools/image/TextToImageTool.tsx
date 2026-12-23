"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const THEMES = [
  { name: "Neon Ocean", from: "#0f172a", to: "#0ea5e9", text: "#f8fafc", accent: "#67e8f9" },
  { name: "Sunset Glow", from: "#4c1d95", to: "#f43f5e", text: "#fff7ed", accent: "#fde68a" },
  { name: "Emerald Night", from: "#022c22", to: "#10b981", text: "#ecfdf5", accent: "#6ee7b7" },
  { name: "Minimal Paper", from: "#ffffff", to: "#e2e8f0", text: "#0f172a", accent: "#2563eb" },
  { name: "Amber Luxe", from: "#1c1917", to: "#d97706", text: "#fef3c7", accent: "#fbbf24" },
];

const RATIOS = [
  { id: "1:1", label: "Square (1080×1080)", w: 1080, h: 1080 },
  { id: "16:9", label: "Banner (1200×675)", w: 1200, h: 675 },
  { id: "4:5", label: "Portrait (1080×1350)", w: 1080, h: 1350 },
];

export default function TextToImageTool() {
  const { trackTool } = useTrackTool();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [text, setText] = useState(
    "Consistency beats intensity. Ship something small every single day."
  );
  const [author, setAuthor] = useState("— UtilityHub");
  const [themeIdx, setThemeIdx] = useState(0);
  const [ratioIdx, setRatioIdx] = useState(0);
  const [fontSize, setFontSize] = useState(52);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = RATIOS[ratioIdx];
    const theme = THEMES[themeIdx];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, theme.from);
    grad.addColorStop(1, theme.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle glass frame
    const pad = 76;
    ctx.fillStyle =
      theme.name === "Minimal Paper"
        ? "rgba(255,255,255,0.65)"
        : "rgba(15,23,42,0.28)";
    ctx.beginPath();
    ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 42);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Word wrap quote
    ctx.fillStyle = theme.text;
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const maxWidth = w - pad * 2 - 120;
    const paragraphs = text.split("\n");
    const lines: string[] = [];
    for (const para of paragraphs) {
      const words = para.split(" ");
      let line = "";
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      lines.push(line);
    }

    const lineH = fontSize * 1.32;
    const startY = h / 2 - ((lines.length - 1) * lineH) / 2 - (author ? 24 : 0);
    lines.forEach((ln, i) => ctx.fillText(ln, w / 2, startY + i * lineH));

    if (author.trim()) {
      ctx.fillStyle = theme.accent;
      ctx.font = `600 ${Math.round(fontSize * 0.56)}px system-ui, sans-serif`;
      ctx.fillText(author, w / 2, startY + lines.length * lineH + 34);
    }
  }, [text, author, themeIdx, ratioIdx, fontSize]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `text-card-${RATIOS[ratioIdx].id.replace(":", "x")}.png`;
    a.click();
    trackTool("text-to-image", "image");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <label className="block space-y-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Card Text</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-black/[0.08] bg-white p-3 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-white"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Subtitle / Handle</span>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-white"
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Gradient Theme
          </span>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((t, i) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setThemeIdx(i)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  themeIdx === i
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:border-cyan-400 dark:bg-cyan-500/15 dark:text-cyan-200"
                    : "border-black/[0.06] bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Size / Ratio
          </span>
          <div className="flex flex-wrap gap-2">
            {RATIOS.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRatioIdx(i)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  ratioIdx === i
                    ? "bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Font Size ({fontSize}px)</span>
          <input
            type="range"
            min={28}
            max={84}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </label>

        <button
          type="button"
          onClick={download}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
        >
          <Download className="h-4 w-4" />
          Download PNG Card
        </button>
      </div>

      <div className="flex items-center justify-center rounded-2xl border border-black/[0.06] bg-slate-100 p-4 dark:border-slate-800 dark:bg-slate-950/60 lg:col-span-7">
        <canvas
          ref={canvasRef}
          className="max-h-[460px] max-w-full rounded-xl shadow-xl"
        />
      </div>
    </div>
  );
}
