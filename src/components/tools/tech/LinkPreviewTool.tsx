"use client";

import React, { useState } from "react";
import { Copy, Check, Globe } from "lucide-react";

export default function LinkPreviewTool() {
  const [url, setUrl] = useState("https://utilityhub.vercel.app/games");
  const [title, setTitle] = useState("UtilityHub — 21 Free Browser Games & 55+ Tools");
  const [description, setDescription] = useState(
    "Play instant HTML5 puzzles, kart arena, rhythm, alchemy craft, and stunt bike games—plus privacy-first PDF & image tools."
  );
  const [image, setImage] = useState("");
  const [rawHtml, setRawHtml] = useState("");
  const [copied, setCopied] = useState(false);

  const parseHead = () => {
    const pickMeta = (re: RegExp) => rawHtml.match(re)?.[1]?.trim() ?? "";
    const t =
      pickMeta(/property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
      pickMeta(/<title[^>]*>([^<]+)<\/title>/i);
    const d =
      pickMeta(/property=["']og:description["'][^>]*content=["']([^"']+)["']/i) ||
      pickMeta(/name=["']description["'][^>]*content=["']([^"']+)["']/i);
    const img = pickMeta(
      /property=["']og:image["'][^>]*content=["']([^"']+)["']/i
    );
    const u = pickMeta(/property=["']og:url["'][^>]*content=["']([^"']+)["']/i);
    if (t) setTitle(t);
    if (d) setDescription(d);
    if (img) setImage(img);
    if (u) setUrl(u);
  };

  let host = "example.com";
  try {
    host = new URL(url).hostname;
  } catch {
    host = url || "example.com";
  }

  const tags = `<meta property="og:type" content="website" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />${
    image ? `\n<meta property="og:image" content="${image}" />` : ""
  }
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${description}" />`;

  const copyTags = async () => {
    try {
      await navigator.clipboard.writeText(tags);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <label className="block space-y-1 text-xs font-semibold">
            <span>Page URL</span>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="block space-y-1 text-xs font-semibold">
            <span>OG Title ({title.length}/60)</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="block space-y-1 text-xs font-semibold">
            <span>OG Description ({description.length}/160)</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-black/[0.08] bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="block space-y-1 text-xs font-semibold">
            <span>OG Image URL (optional)</span>
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://example.com/og.png"
              className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </label>

          <div className="space-y-1.5 rounded-2xl border border-black/[0.06] bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/50">
            <p className="text-[11px] font-bold text-slate-500">
              Paste raw &lt;head&gt; HTML to inspect tags locally (no CORS proxy)
            </p>
            <textarea
              value={rawHtml}
              onChange={(e) => setRawHtml(e.target.value)}
              rows={2}
              placeholder='<meta property="og:title" content="..." />'
              className="w-full rounded-xl border border-black/[0.08] bg-white p-2 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-900"
            />
            <button
              type="button"
              onClick={parseHead}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white dark:bg-cyan-500 dark:text-slate-950"
            >
              Parse Meta Tags
            </button>
          </div>
        </div>

        {/* Live Previews */}
        <div className="space-y-4 lg:col-span-6">
          {/* Social Card */}
          <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt="OG preview"
                className="h-40 w-full object-cover"
              />
            ) : (
              <div className="flex h-36 items-center justify-center bg-gradient-to-br from-brand-600 to-cyan-500 text-xs font-bold text-white">
                1200×630 Social Share Card Preview
              </div>
            )}
            <div className="space-y-1 p-4">
              <p className="flex items-center gap-1 text-[11px] uppercase text-slate-400">
                <Globe className="h-3 w-3" /> {host}
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {title}
              </p>
              <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                {description}
              </p>
            </div>
          </div>

          {/* Generated HTML Meta Tags */}
          <div className="rounded-2xl bg-slate-950 p-4 text-xs text-cyan-200">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-400">
                Generated OG Meta Tags
              </span>
              <button
                type="button"
                onClick={copyTags}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copied" : "Copy Tags"}
              </button>
            </div>
            <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed">
              {tags}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
