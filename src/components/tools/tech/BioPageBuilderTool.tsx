"use client";

import React, { useState } from "react";
import { Plus, Trash2, Download, Copy, Check } from "lucide-react";

interface BioLink {
  id: string;
  label: string;
  url: string;
}

const THEMES = {
  cyber: { name: "Neon Cyber", bg: "#090f24", card: "#111c3a", text: "#f8fafc", btn: "#22d3ee", btnText: "#082f49" },
  minimal: { name: "Minimal Light", bg: "#f8fafc", card: "#ffffff", text: "#0f172a", btn: "#0f172a", btnText: "#ffffff" },
  sunset: { name: "Sunset", bg: "#2e1065", card: "#4c1d95", text: "#fff7ed", btn: "#fb7185", btnText: "#ffffff" },
};

export default function BioPageBuilderTool() {
  const [displayName, setDisplayName] = useState("Your Name");
  const [bio, setBio] = useState("Creator • Builder • Free browser tools & games");
  const [themeKey, setThemeKey] = useState<keyof typeof THEMES>("cyber");
  const [links, setLinks] = useState<BioLink[]>([
    { id: "1", label: "🎮 Play 21 Free Browser Games", url: "https://example.com/games" },
    { id: "2", label: "📺 YouTube Channel", url: "https://youtube.com" },
    { id: "3", label: "🐦 Follow on X", url: "https://x.com" },
  ]);
  const [copied, setCopied] = useState(false);

  const theme = THEMES[themeKey];

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${displayName}</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;background:${theme.bg};color:${theme.text};padding:24px}
  .wrap{width:100%;max-width:420px;background:${theme.card};padding:32px;border-radius:24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.25)}
  h1{margin:0 0 8px;font-size:24px}
  p{margin:0 0 24px;opacity:.8;font-size:14px}
  a{display:block;padding:13px 16px;margin:10px 0;border-radius:14px;background:${theme.btn};color:${theme.btnText};font-weight:700;text-decoration:none;font-size:14px}
</style>
</head>
<body>
  <main class="wrap">
    <h1>${displayName}</h1>
    <p>${bio}</p>
    ${links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`).join("\n    ")}
  </main>
</body>
</html>`;

  const downloadHtml = () => {
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "index.html";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const copyHtml = async () => {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-semibold">
            <span>Display Name</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <div className="space-y-1 text-xs font-semibold">
            <span>Theme</span>
            <div className="flex gap-1.5">
              {(Object.keys(THEMES) as (keyof typeof THEMES)[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setThemeKey(k)}
                  className={`flex-1 rounded-xl py-2 text-[11px] font-bold ${
                    themeKey === k
                      ? "bg-brand-600 text-white dark:bg-cyan-500 dark:text-slate-950"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {THEMES[k].name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="block space-y-1 text-xs font-semibold">
          <span>Bio</span>
          <input
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </label>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Links
            </span>
            <button
              type="button"
              onClick={() =>
                setLinks((prev) => [
                  ...prev,
                  { id: String(Date.now()), label: "New Link", url: "https://" },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold dark:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" /> Add Link
            </button>
          </div>
          {links.map((l) => (
            <div key={l.id} className="flex gap-2">
              <input
                type="text"
                value={l.label}
                onChange={(e) =>
                  setLinks((prev) =>
                    prev.map((x) =>
                      x.id === l.id ? { ...x, label: e.target.value } : x
                    )
                  )
                }
                placeholder="Label"
                className="w-1/2 rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                type="text"
                value={l.url}
                onChange={(e) =>
                  setLinks((prev) =>
                    prev.map((x) =>
                      x.id === l.id ? { ...x, url: e.target.value } : x
                    )
                  )
                }
                placeholder="https://..."
                className="w-1/2 rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={() => setLinks((prev) => prev.filter((x) => x.id !== l.id))}
                className="rounded-lg p-2 text-slate-400 hover:text-rose-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={downloadHtml}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
          >
            <Download className="h-4 w-4" /> Download index.html
          </button>
          <button
            type="button"
            onClick={copyHtml}
            className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-900"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy HTML"}
          </button>
        </div>
      </div>

      {/* Mobile Preview */}
      <div
        className="flex min-h-[380px] items-center justify-center rounded-3xl p-6 shadow-inner lg:col-span-6"
        style={{ backgroundColor: theme.bg, color: theme.text }}
      >
        <div
          className="w-full max-w-[300px] rounded-3xl p-6 text-center shadow-2xl"
          style={{ backgroundColor: theme.card }}
        >
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-xl font-extrabold">
            {displayName.slice(0, 1).toUpperCase() || "?"}
          </div>
          <h3 className="text-lg font-extrabold">{displayName}</h3>
          <p className="mt-1 text-xs opacity-80">{bio}</p>
          <div className="mt-5 space-y-2.5">
            {links.map((l) => (
              <a
                key={l.id}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition hover:opacity-90"
                style={{ backgroundColor: theme.btn, color: theme.btnText }}
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
