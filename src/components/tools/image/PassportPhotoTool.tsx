"use client";

import React, { useEffect, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { Upload, Download, Printer, ZoomIn } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob, downloadDataUrl } from "@/lib/utils";

interface Preset {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
}

const PRESETS: Preset[] = [
  { id: "us-2x2", label: "2 × 2 inch (51 × 51 mm) — US / India Visa", widthMm: 51, heightMm: 51 },
  { id: "eu-35x45", label: "35 × 45 mm — UK / EU / Schengen / India", widthMm: 35, heightMm: 45 },
  { id: "sq-35x35", label: "35 × 35 mm — Standard ID", widthMm: 35, heightMm: 35 },
  { id: "custom", label: "Custom Dimensions (mm)", widthMm: 40, heightMm: 50 },
];

const BG_SWATCHES = ["#ffffff", "#e0f2fe", "#dbeafe", "#f1f5f9", "#fee2e2"];

export default function PassportPhotoTool() {
  const { executeWithAuth } = useTrackTool();
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [presetId, setPresetId] = useState("eu-35x45");
  const [customW, setCustomW] = useState(40);
  const [customH, setCustomH] = useState(50);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [copies, setCopies] = useState(8);
  const [cutGuides, setCutGuides] = useState(true);
  const [replaceBgTolerance, setReplaceBgTolerance] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[1];
  const widthMm = presetId === "custom" ? customW : activePreset.widthMm;
  const heightMm = presetId === "custom" ? customH : activePreset.heightMm;

  // 300 DPI conversion: 1 inch = 25.4 mm
  const pxW = Math.max(100, Math.round((widthMm / 25.4) * 300));
  const pxH = Math.max(100, Math.round((heightMm / 25.4) * 300));

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setZoom(1.1);
      setOffsetX(0);
      setOffsetY(0);
    };
    img.src = url;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = pxW;
    canvas.height = pxH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, pxW, pxH);

    if (imgEl) {
      const baseScale = Math.max(pxW / imgEl.naturalWidth, pxH / imgEl.naturalHeight);
      const drawW = imgEl.naturalWidth * baseScale * zoom;
      const drawH = imgEl.naturalHeight * baseScale * zoom;
      const x = (pxW - drawW) / 2 + (offsetX / 100) * pxW;
      const y = (pxH - drawH) / 2 + (offsetY / 100) * pxH;
      ctx.drawImage(imgEl, x, y, drawW, drawH);

      if (replaceBgTolerance > 0) {
        const imgData = ctx.getImageData(0, 0, pxW, pxH);
        const data = imgData.data;
        // Sample top-left & top-right corner average as backdrop color
        const tlIdx = 0;
        const trIdx = (pxW - 1) * 4;
        const sampleR = Math.round((data[tlIdx] + data[trIdx]) / 2);
        const sampleG = Math.round((data[tlIdx + 1] + data[trIdx + 1]) / 2);
        const sampleB = Math.round((data[tlIdx + 2] + data[trIdx + 2]) / 2);

        const bgInt = parseInt(bgColor.replace("#", ""), 16);
        const targetR = (bgInt >> 16) & 255;
        const targetG = (bgInt >> 8) & 255;
        const targetB = bgInt & 255;
        const maxDist = replaceBgTolerance * 2.5;

        for (let i = 0; i < data.length; i += 4) {
          const dr = data[i] - sampleR;
          const dg = data[i + 1] - sampleG;
          const db = data[i + 2] - sampleB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          if (dist <= maxDist) {
            data[i] = targetR;
            data[i + 1] = targetG;
            data[i + 2] = targetB;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
    } else {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Upload Photo", pxW / 2, pxH / 2);
    }
  }, [imgEl, pxW, pxH, bgColor, zoom, offsetX, offsetY, replaceBgTolerance]);

  const exportSinglePng = async () => {
    if (!imgEl || !canvasRef.current) return;
    await executeWithAuth(
      "passport-photo",
      "image",
      () => {
        const dataUrl = canvasRef.current!.toDataURL("image/png");
        downloadDataUrl(dataUrl, `passport-${widthMm}x${heightMm}mm.png`);
      },
      { exportType: "single-png", widthMm, heightMm }
    );
  };

  const exportA4SheetPdf = async () => {
    if (!imgEl || !canvasRef.current) return;
    await executeWithAuth(
      "passport-photo",
      "image",
      () => {
        const photoData = canvasRef.current!.toDataURL("image/jpeg", 0.96);
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageW = 210;
        const pageH = 297;
        const margin = 10;
        const gap = 4;

        const cols = Math.max(1, Math.floor((pageW - margin * 2 + gap) / (widthMm + gap)));
        const rows = Math.max(1, Math.floor((pageH - margin * 2 + gap) / (heightMm + gap)));
        const maxFit = cols * rows;
        const total = Math.min(copies, maxFit);

        const totalGridW = Math.min(cols, total) * widthMm + (Math.min(cols, total) - 1) * gap;
        const startX = (pageW - totalGridW) / 2;
        const startY = margin + 8;

        doc.setFontSize(9);
        doc.setTextColor(100);
        doc.text(
          `Passport Sheet (${widthMm} x ${heightMm} mm) • ${total} copies • Print at 100% / Actual Size`,
          pageW / 2,
          margin + 2,
          { align: "center" }
        );

        for (let i = 0; i < total; i++) {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const x = startX + c * (widthMm + gap);
          const y = startY + r * (heightMm + gap);

          doc.addImage(photoData, "JPEG", x, y, widthMm, heightMm);
          if (cutGuides) {
            doc.setDrawColor(180);
            doc.setLineWidth(0.2);
            doc.rect(x, y, widthMm, heightMm);
          }
        }

        const blob = doc.output("blob");
        downloadBlob(blob, `passport-a4-sheet-${total}x.pdf`);
      },
      { exportType: "a4-pdf", copies, widthMm, heightMm }
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-7">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-brand-500 dark:border-slate-700 dark:bg-slate-800/50">
          <Upload className="mb-2 h-7 w-7 text-brand-600 dark:text-brand-400" />
          <span className="text-sm font-semibold">
            {imgEl ? "Change Portrait Photo" : "Upload Portrait Photo (JPG / PNG)"}
          </span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>

        <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold">Size Preset</label>
            <select
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {presetId === "custom" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold">Width (mm)</label>
                <input
                  type="number"
                  min={15}
                  max={100}
                  value={customW}
                  onChange={(e) => setCustomW(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Height (mm)</label>
                <input
                  type="number"
                  min={15}
                  max={100}
                  value={customH}
                  onChange={(e) => setCustomH(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Backdrop Fill Color</label>
            <div className="flex items-center gap-2">
              {BG_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setBgColor(swatch)}
                  className={`h-7 w-7 rounded-full border ${
                    bgColor === swatch ? "ring-2 ring-brand-600 ring-offset-2" : "border-slate-300"
                  }`}
                  style={{ backgroundColor: swatch }}
                  aria-label={`Set background ${swatch}`}
                />
              ))}
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-7 w-8 cursor-pointer rounded border-0 bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Copies on A4 Sheet ({copies})
            </label>
            <input
              type="range"
              min={1}
              max={24}
              value={copies}
              onChange={(e) => setCopies(Number(e.target.value))}
              className="w-full accent-brand-600"
            />
          </div>

          <div className="sm:col-span-2 space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span className="inline-flex items-center gap-1">
                  <ZoomIn className="h-3.5 w-3.5" /> Zoom
                </span>
                <span>{zoom.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>Horizontal Pan</span>
                  <span>{offsetX}%</span>
                </div>
                <input
                  type="range"
                  min={-50}
                  max={50}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>Vertical Pan</span>
                  <span>{offsetY}%</span>
                </div>
                <input
                  type="range"
                  min={-50}
                  max={50}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={cutGuides}
                onChange={(e) => setCutGuides(e.target.checked)}
                className="rounded accent-brand-600"
              />
              <span>Include scissor cut border lines on A4 sheet</span>
            </label>
            <div className="pt-1">
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>Auto-Replace Plain Backdrop (Tolerance)</span>
                <span>{replaceBgTolerance === 0 ? "Off" : replaceBgTolerance}</span>
              </div>
              <input
                type="range"
                min={0}
                max={45}
                value={replaceBgTolerance}
                onChange={(e) => setReplaceBgTolerance(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-5">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            300 DPI Print Preview ({pxW} × {pxH} px)
          </p>
        </div>

        <canvas
          ref={canvasRef}
          className="max-h-72 w-auto rounded-lg border border-slate-300 shadow-md dark:border-slate-700"
        />

        <div className="flex w-full flex-col gap-2.5">
          <button
            type="button"
            disabled={!imgEl}
            onClick={exportA4SheetPdf}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
          >
            <Printer className="h-4 w-4" />
            <span>Download A4 Printable Sheet (PDF)</span>
          </button>
          <button
            type="button"
            disabled={!imgEl}
            onClick={exportSinglePng}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-4 w-4" />
            <span>Download Single Photo (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
