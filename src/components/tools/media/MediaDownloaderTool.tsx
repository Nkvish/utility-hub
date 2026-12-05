"use client";

import React, { useState } from "react";
import {
  DownloadCloud,
  ExternalLink,
  Loader2,
  ServerCog,
  AlertCircle,
} from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const MEDIA_API_URL = process.env.NEXT_PUBLIC_MEDIA_API_URL ?? "";

export default function MediaDownloaderTool() {
  const { executeWithAuth } = useTrackTool();
  const [mediaUrl, setMediaUrl] = useState("");
  const [format, setFormat] = useState<"mp4" | "mp3">("mp4");
  const [quality, setQuality] = useState<"1080" | "720" | "480">("720");
  const [busy, setBusy] = useState(false);
  const [downloadResult, setDownloadResult] = useState<{
    url: string;
    filename?: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isConfigured = Boolean(MEDIA_API_URL.trim());

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaUrl.trim()) return;

    await executeWithAuth(
      "media-downloader",
      "media",
      async () => {
        setError(null);
        setDownloadResult(null);

        if (!isConfigured) {
          setError(
            "No external media worker endpoint is configured. Set NEXT_PUBLIC_MEDIA_API_URL in your environment variables."
          );
          return;
        }

        setBusy(true);
        try {
          const response = await fetch(MEDIA_API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              url: mediaUrl.trim(),
              downloadMode: format === "mp3" ? "audio" : "auto",
              videoQuality: quality,
            }),
          });

          const data = await response.json();
          if (!response.ok || !data?.url) {
            throw new Error(
              data?.error?.code ?? data?.message ?? "API returned no download URL."
            );
          }

          setDownloadResult({
            url: data.url,
            filename: data.filename,
          });
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Failed to reach media API."
          );
        } finally {
          setBusy(false);
        }
      },
      { format, quality }
    );
  };

  return (
    <div className="space-y-6">
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 text-xs ${
          isConfigured
            ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
            : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
        }`}
      >
        <ServerCog className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="space-y-1">
          <p className="font-semibold">
            {isConfigured
              ? `Connected to External Media API: ${MEDIA_API_URL}`
              : "Modular External API Integration (NEXT_PUBLIC_MEDIA_API_URL)"}
          </p>
          <p className="opacity-90">
            Because serverless free-tier hosting forbids heavy video transcoding
            on-server, this card posts directly from the browser to your own
            CORS-enabled external worker (e.g., self-hosted Cobalt or yt-dlp
            micro-worker) configured via <code>NEXT_PUBLIC_MEDIA_API_URL</code>.
          </p>
        </div>
      </div>

      <form onSubmit={handleFetch} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold">
            Media Page URL
          </label>
          <input
            type="url"
            required
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as "mp4" | "mp3")}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="mp4">Video (MP4)</option>
              <option value="mp3">Audio Only (MP3)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Preferred Quality
            </label>
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value as "1080" | "720" | "480")}
              disabled={format === "mp3"}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="1080">1080p HD</option>
              <option value="720">720p</option>
              <option value="480">480p</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={busy || !mediaUrl.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <DownloadCloud className="h-4 w-4" />
          )}
          <span>Fetch Media Download Link</span>
        </button>
      </form>

      {downloadResult && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/40">
          <p className="mb-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
            Ready to Download
          </p>
          <a
            href={downloadResult.url}
            target="_blank"
            rel="noopener noreferrer"
            download={downloadResult.filename}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Download {downloadResult.filename ?? "Media File"}</span>
          </a>
        </div>
      )}
    </div>
  );
}
