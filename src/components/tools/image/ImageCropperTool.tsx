"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Upload,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Download,
} from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadDataUrl } from "@/lib/utils";

type AspectRatioKey = "free" | "1:1" | "16:9" | "4:3" | "9:16";

export default function ImageCropperTool() {
  const { executeWithAuth } = useTrackTool();
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<AspectRatioKey>("free");
  const [cropX, setCropX] = useState(0); // % 0..100
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(100);
  const [cropH, setCropH] = useState(100);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">(
    "image/png"
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setCropX(0);
      setCropY(0);
      setCropW(100);
      setCropH(100);
    };
    img.src = URL.createObjectURL(f);
  };

  const applyAspect = (key: AspectRatioKey) => {
    setAspect(key);
    if (!imgEl || key === "free") {
      setCropX(0);
      setCropY(0);
      setCropW(100);
      setCropH(100);
      return;
    }
    const isSwapped = rotation % 180 !== 0;
    const baseW = isSwapped ? imgEl.naturalHeight : imgEl.naturalWidth;
    const baseH = isSwapped ? imgEl.naturalWidth : imgEl.naturalHeight;
    const [rw, rh] = key.split(":").map(Number);
    const targetRatio = rw / rh;
    const currentRatio = baseW / baseH;

    if (currentRatio > targetRatio) {
      const newW = Math.round((targetRatio / currentRatio) * 100);
      setCropW(newW);
      setCropH(100);
      setCropX(Math.round((100 - newW) / 2));
      setCropY(0);
    } else {
      const newH = Math.round((currentRatio / targetRatio) * 100);
      setCropW(100);
      setCropH(newH);
      setCropX(0);
      setCropY(Math.round((100 - newH) / 2));
    }
  };

  const renderCroppedCanvas = (): HTMLCanvasElement | null => {
    if (!imgEl) return null;
    const isSwapped = rotation % 180 !== 0;
    const fullW = isSwapped ? imgEl.naturalHeight : imgEl.naturalWidth;
    const fullH = isSwapped ? imgEl.naturalWidth : imgEl.naturalHeight;

    // 1. Render transformed full image
    const temp = document.createElement("canvas");
    temp.width = fullW;
    temp.height = fullH;
    const tCtx = temp.getContext("2d")!;
    tCtx.translate(fullW / 2, fullH / 2);
    tCtx.rotate((rotation * Math.PI) / 180);
    tCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    tCtx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2);

    // 2. Crop region
    const sx = Math.round((cropX / 100) * fullW);
    const sy = Math.round((cropY / 100) * fullH);
    const sw = Math.max(10, Math.round((cropW / 100) * fullW));
    const sh = Math.max(10, Math.round((cropH / 100) * fullH));

    const out = document.createElement("canvas");
    out.width = Math.min(sw, fullW - sx);
    out.height = Math.min(sh, fullH - sy);
    const oCtx = out.getContext("2d")!;
    if (format === "image/jpeg") {
      oCtx.fillStyle = "#ffffff";
      oCtx.fillRect(0, 0, out.width, out.height);
    }
    oCtx.drawImage(temp, sx, sy, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  };

  useEffect(() => {
    const preview = canvasRef.current;
    if (!preview || !imgEl) return;
    const out = renderCroppedCanvas();
    if (!out) return;
    preview.width = out.width;
    preview.height = out.height;
    preview.getContext("2d")!.drawImage(out, 0, 0);
  });

  const handleExport = async () => {
    const out = renderCroppedCanvas();
    if (!out) return;
    await executeWithAuth(
      "image-cropper",
      "image",
      () => {
        const ext =
          format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
        downloadDataUrl(out.toDataURL(format, 0.92), `cropped-${out.width}x${out.height}.${ext}`);
      },
      { rotation, aspect, format }
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-6">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
          <Upload className="mb-2 h-7 w-7 text-brand-600 dark:text-brand-400" />
          <span className="text-sm font-semibold">
            {imgEl ? "Change Image" : "Upload Image (PNG, JPG, WebP)"}
          </span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 270) % 360)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Rotate -90°
          </button>
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
          >
            <RotateCw className="h-3.5 w-3.5" /> Rotate +90°
          </button>
          <button
            type="button"
            onClick={() => setFlipH((f) => !f)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
              flipH ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 dark:border-slate-700"
            }`}
          >
            <FlipHorizontal className="h-3.5 w-3.5" /> Flip H
          </button>
          <button
            type="button"
            onClick={() => setFlipV((f) => !f)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
              flipV ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 dark:border-slate-700"
            }`}
          >
            <FlipVertical className="h-3.5 w-3.5" /> Flip V
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Aspect Preset</label>
            <div className="flex flex-wrap gap-2">
              {(["free", "1:1", "16:9", "4:3", "9:16"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => applyAspect(k)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    aspect === k
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {k === "free" ? "Free" : k}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-xs">
                <span>Left Offset</span>
                <span>{cropX}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, 100 - cropW)}
                value={cropX}
                onChange={(e) => setCropX(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span>Top Offset</span>
                <span>{cropY}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, 100 - cropH)}
                value={cropY}
                onChange={(e) => setCropY(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span>Crop Width</span>
                <span>{cropW}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100 - cropX}
                value={cropW}
                onChange={(e) => {
                  setAspect("free");
                  setCropW(Number(e.target.value));
                }}
                className="w-full accent-brand-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span>Crop Height</span>
                <span>{cropH}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100 - cropY}
                value={cropH}
                onChange={(e) => {
                  setAspect("free");
                  setCropH(Number(e.target.value));
                }}
                className="w-full accent-brand-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Output Format</label>
            <select
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as "image/png" | "image/jpeg" | "image/webp")
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Cropped Output Preview
        </p>
        {imgEl ? (
          <canvas
            ref={canvasRef}
            className="max-h-72 max-w-full rounded-xl border border-slate-300 object-contain shadow-sm"
          />
        ) : (
          <div className="flex h-56 w-full items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400">
            Upload an image to preview crop & rotation
          </div>
        )}
        <button
          type="button"
          disabled={!imgEl}
          onClick={handleExport}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          <span>Download Edited Image</span>
        </button>
      </div>
    </div>
  );
}
