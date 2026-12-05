"use client";

import React, { useEffect, useRef, useState } from "react";
import { Video, VideoOff, Camera, Mic } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadDataUrl } from "@/lib/utils";

export default function MicWebcamTool() {
  const { executeWithAuth } = useTrackTool();
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolution, setResolution] = useState<string>("—");
  const [micLevel, setMicLevel] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopDevices = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
    setMicLevel(0);
  };

  useEffect(() => {
    return () => stopDevices();
  }, []);

  const handleStart = async () => {
    await executeWithAuth("mic-webcam-tester", "tech", async () => {
      setError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        const vTrack = stream.getVideoTracks()[0];
        if (vTrack) {
          const settings = vTrack.getSettings();
          setResolution(
            `${settings.width ?? "?"} × ${settings.height ?? "?"} @ ${
              settings.frameRate ? Math.round(settings.frameRate) : "?"
            } fps`
          );
        }

        // Audio volume meter
        const audioCtx = new AudioContext();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length;
          setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
        setActive(true);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Camera or microphone permission was denied."
        );
      }
    });
  };

  const handleSnapshot = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d")!.drawImage(v, 0, 0);
    downloadDataUrl(canvas.toDataURL("image/png"), `webcam-snapshot-${Date.now()}.png`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {!active ? (
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <Video className="h-4 w-4" />
            <span>Start Camera & Mic Test</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={stopDevices}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <VideoOff className="h-4 w-4" />
              <span>Stop Devices</span>
            </button>
            <button
              type="button"
              onClick={handleSnapshot}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700"
            >
              <Camera className="h-4 w-4" />
              <span>Take Snapshot (PNG)</span>
            </button>
          </>
        )}
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 dark:border-slate-800">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="aspect-video w-full object-cover"
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Detected Video Stream: <strong>{resolution}</strong>
          </p>
        </div>

        <div className="flex flex-col justify-center space-y-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-800 lg:col-span-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Mic className="h-4 w-4 text-brand-600" />
            <span>Microphone Level</span>
          </div>
          <div className="h-5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full transition-all duration-75 ${
                micLevel > 75
                  ? "bg-rose-500"
                  : micLevel > 40
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
              style={{ width: `${micLevel}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            {active
              ? `Live input amplitude: ${micLevel}% — speak to verify your mic.`
              : "Start test to inspect microphone input."}
          </p>
        </div>
      </div>
    </div>
  );
}
