"use client";

import React, { useRef, useState } from "react";
import { Upload, Scissors, Download, Loader2, Film, Music } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob, formatBytes } from "@/lib/utils";

function encodeWav(buffer: AudioBuffer, mono: boolean): Blob {
  const numChannels = mono ? 1 : buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    if (mono) {
      let sum = 0;
      for (let c = 0; c < channels.length; c++) sum += channels[c][i];
      const sample = Math.max(-1, Math.min(1, sum / channels.length));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    } else {
      for (let c = 0; c < numChannels; c++) {
        const sample = Math.max(-1, Math.min(1, channels[c][i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

export default function MediaTrimmerTool() {
  const { executeWithAuth } = useTrackTool();
  const [file, setFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<"audio" | "video" | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [startSec, setStartSec] = useState<number>(0);
  const [endSec, setEndSec] = useState<number>(10);

  // Compression options
  const [monoAudio, setMonoAudio] = useState(false);
  const [videoScale, setVideoScale] = useState<number>(0.75);
  const [videoBitrateMbps, setVideoBitrateMbps] = useState<number>(1.5);

  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setStatus(null);
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setFile(f);
    setMediaUrl(url);
    if (f.type.startsWith("audio/")) {
      setMediaKind("audio");
    } else if (f.type.startsWith("video/")) {
      setMediaKind("video");
    } else {
      setError("Unsupported file type. Upload an audio or video file.");
    }
  };

  const handleLoadedMetadata = (dur: number) => {
    if (!isNaN(dur) && dur > 0) {
      setDuration(dur);
      setStartSec(0);
      setEndSec(Number(dur.toFixed(1)));
    }
  };

  const processAudio = async () => {
    if (!file) return;
    const arrayBuffer = await file.arrayBuffer();
    const audioCtx = new AudioContext();
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    const sr = decoded.sampleRate;
    const startSample = Math.max(0, Math.floor(startSec * sr));
    const endSample = Math.min(decoded.length, Math.floor(endSec * sr));
    const frameCount = Math.max(1, endSample - startSample);

    const outBuffer = audioCtx.createBuffer(
      decoded.numberOfChannels,
      frameCount,
      sr
    );
    for (let c = 0; c < decoded.numberOfChannels; c++) {
      const src = decoded.getChannelData(c).subarray(startSample, endSample);
      outBuffer.copyToChannel(src, c);
    }

    const wavBlob = encodeWav(outBuffer, monoAudio);
    await audioCtx.close();
    downloadBlob(wavBlob, `trimmed-${file.name.replace(/\.[^.]+$/, "")}.wav`);
    setStatus(
      `Exported trimmed audio WAV (${formatBytes(wavBlob.size)}, ${(
        endSec - startSec
      ).toFixed(1)}s).`
    );
  };

  const processVideo = async () => {
    if (!file || !mediaUrl) return;
    const video = document.createElement("video");
    video.src = mediaUrl;
    video.muted = false;
    video.playsInline = true;
    await new Promise<void>((res, rej) => {
      video.onloadedmetadata = () => res();
      video.onerror = () => rej(new Error("Could not load video metadata."));
    });

    const outW = Math.max(160, Math.round(video.videoWidth * videoScale));
    const outH = Math.max(120, Math.round(video.videoHeight * videoScale));
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d")!;

    const canvasStream = canvas.captureStream(30);
    // Attempt to attach audio track if browser supports captureStream on video
    const videoWithCapture = video as HTMLVideoElement & {
      captureStream?: () => MediaStream;
    };
    if (typeof videoWithCapture.captureStream === "function") {
      try {
        const vStream = videoWithCapture.captureStream();
        vStream.getAudioTracks().forEach((t) => canvasStream.addTrack(t));
      } catch {
        // fallback to video-only stream
      }
    }

    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";

    const recorder = new MediaRecorder(canvasStream, {
      mimeType,
      videoBitsPerSecond: videoBitrateMbps * 1_000_000,
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: "video/webm" }));
      };
    });

    video.currentTime = startSec;
    await new Promise<void>((res) => {
      video.onseeked = () => res();
    });

    setStatus("Recording & compressing clip in real time...");
    recorder.start(250);
    await video.play();

    let rafId = 0;
    const drawFrame = () => {
      if (video.currentTime >= endSec || video.ended) {
        video.pause();
        recorder.stop();
        cancelAnimationFrame(rafId);
        return;
      }
      ctx.drawImage(video, 0, 0, outW, outH);
      rafId = requestAnimationFrame(drawFrame);
    };
    rafId = requestAnimationFrame(drawFrame);

    const outBlob = await donePromise;
    downloadBlob(
      outBlob,
      `trimmed-${file.name.replace(/\.[^.]+$/, "")}.webm`
    );
    setStatus(
      `Exported compressed WebM (${outW}×${outH}, ${formatBytes(
        outBlob.size
      )} vs ${formatBytes(file.size)}).`
    );
  };

  const handleRun = async () => {
    if (!file || !mediaKind) return;
    if (endSec <= startSec) {
      setError("End time must be greater than start time.");
      return;
    }

    await executeWithAuth(
      "media-trimmer",
      "media",
      async () => {
        setBusy(true);
        setError(null);
        setStatus("Processing media in browser...");
        try {
          if (mediaKind === "audio") await processAudio();
          else await processVideo();
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Media processing failed."
          );
        } finally {
          setBusy(false);
        }
      },
      { mediaKind, startSec, endSec }
    );
  };

  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
        <Upload className="mb-2 h-8 w-8 text-brand-600 dark:text-brand-400" />
        <span className="text-sm font-semibold">
          {file ? `${file.name} (${formatBytes(file.size)})` : "Upload Audio (MP3/WAV/OGG) or Video (MP4/WebM)"}
        </span>
        <input
          type="file"
          accept="audio/*,video/*"
          onChange={handleFile}
          className="hidden"
        />
      </label>

      {mediaUrl && mediaKind === "audio" && (
        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Music className="h-4 w-4 text-sky-500" />
            <span>Audio Preview</span>
          </div>
          <audio
            controls
            src={mediaUrl}
            onLoadedMetadata={(e) => handleLoadedMetadata(e.currentTarget.duration)}
            className="w-full"
          />
        </div>
      )}

      {mediaUrl && mediaKind === "video" && (
        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Film className="h-4 w-4 text-sky-500" />
            <span>Video Preview</span>
          </div>
          <video
            ref={videoRef}
            controls
            src={mediaUrl}
            onLoadedMetadata={(e) => handleLoadedMetadata(e.currentTarget.duration)}
            className="max-h-72 w-full rounded-lg bg-black"
          />
        </div>
      )}

      {file && duration > 0 && (
        <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Start Time (sec) — max {duration.toFixed(1)}s
            </label>
            <input
              type="number"
              min={0}
              max={duration}
              step={0.1}
              value={startSec}
              onChange={(e) => setStartSec(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              End Time (sec) — max {duration.toFixed(1)}s
            </label>
            <input
              type="number"
              min={0.1}
              max={duration}
              step={0.1}
              value={endSec}
              onChange={(e) => setEndSec(Math.min(duration, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          {mediaKind === "audio" ? (
            <label className="flex items-center gap-2 text-xs font-medium sm:col-span-2">
              <input
                type="checkbox"
                checked={monoAudio}
                onChange={(e) => setMonoAudio(e.target.checked)}
                className="rounded accent-brand-600"
              />
              <span>Convert to Mono (50% smaller WAV size)</span>
            </label>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Output Scale ({Math.round(videoScale * 100)}%)
                </label>
                <select
                  value={videoScale}
                  onChange={(e) => setVideoScale(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value={1}>100% Original Resolution</option>
                  <option value={0.75}>75% Scale</option>
                  <option value={0.5}>50% Scale (Compact)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Target Video Bitrate ({videoBitrateMbps} Mbps)
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={5}
                  step={0.25}
                  value={videoBitrateMbps}
                  onChange={(e) => setVideoBitrateMbps(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </div>
            </>
          )}
        </div>
      )}

      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
      {status && (
        <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {status}
        </p>
      )}

      <button
        type="button"
        disabled={busy || !file || duration <= 0}
        onClick={handleRun}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : mediaKind === "audio" ? (
          <Scissors className="h-4 w-4" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        <span>
          {mediaKind === "audio"
            ? "Trim & Export WAV"
            : "Trim, Compress & Export WebM"}
        </span>
      </button>
    </div>
  );
}
