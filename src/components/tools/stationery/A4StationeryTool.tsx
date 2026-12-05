"use client";

import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { Download, Printer } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob } from "@/lib/utils";

type StationeryType =
  | "ruled"
  | "four-line"
  | "dot-grid"
  | "graph"
  | "music-staff";

export default function A4StationeryTool() {
  const { executeWithAuth } = useTrackTool();
  const [template, setTemplate] = useState<StationeryType>("ruled");
  const [spacingMm, setSpacingMm] = useState(8);
  const [showMargin, setShowMargin] = useState(true);
  const [marginLeftMm, setMarginLeftMm] = useState(25);
  const [topHeaderMm, setTopHeaderMm] = useState(22);
  const [lineColor, setLineColor] = useState("#94a3b8");
  const [marginColor, setMarginColor] = useState("#f43f5e");
  const [pageCount, setPageCount] = useState(1);

  const hexToRgb = (hex: string): [number, number, number] => {
    const clean = hex.replace("#", "");
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  const generatePdf = async () => {
    await executeWithAuth(
      "a4-stationery",
      "stationery",
      () => {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageW = 210;
        const pageH = 297;
        const [lr, lg, lb] = hexToRgb(lineColor);
        const [mr, mg, mb] = hexToRgb(marginColor);

        for (let p = 0; p < pageCount; p++) {
          if (p > 0) doc.addPage("a4", "portrait");

          if (template === "ruled") {
            doc.setDrawColor(lr, lg, lb);
            doc.setLineWidth(0.22);
            for (let y = topHeaderMm; y <= pageH - 15; y += spacingMm) {
              doc.line(10, y, pageW - 10, y);
            }
            if (showMargin) {
              doc.setDrawColor(mr, mg, mb);
              doc.setLineWidth(0.35);
              doc.line(marginLeftMm, 0, marginLeftMm, pageH);
            }
          } else if (template === "four-line") {
            const bandGap = Math.max(4, spacingMm * 0.55);
            const rowGap = spacingMm * 1.4;
            let y = topHeaderMm;
            while (y + bandGap * 3 <= pageH - 14) {
              for (let l = 0; l < 4; l++) {
                const ly = y + l * bandGap;
                if (l === 0 || l === 3) {
                  doc.setDrawColor(mr, mg, mb);
                  doc.setLineWidth(0.25);
                } else {
                  doc.setDrawColor(lr, lg, lb);
                  doc.setLineWidth(0.2);
                }
                doc.line(12, ly, pageW - 12, ly);
              }
              y += bandGap * 3 + rowGap;
            }
          } else if (template === "dot-grid") {
            doc.setFillColor(lr, lg, lb);
            for (let y = 12; y <= pageH - 12; y += spacingMm) {
              for (let x = 12; x <= pageW - 12; x += spacingMm) {
                doc.circle(x, y, 0.35, "F");
              }
            }
          } else if (template === "graph") {
            const step = Math.max(2, spacingMm);
            let idx = 0;
            for (let x = 10; x <= pageW - 10; x += step) {
              const isMajor = idx % 5 === 0;
              doc.setDrawColor(lr, lg, lb);
              doc.setLineWidth(isMajor ? 0.35 : 0.12);
              doc.line(x, 10, x, pageH - 10);
              idx++;
            }
            idx = 0;
            for (let y = 10; y <= pageH - 10; y += step) {
              const isMajor = idx % 5 === 0;
              doc.setDrawColor(lr, lg, lb);
              doc.setLineWidth(isMajor ? 0.35 : 0.12);
              doc.line(10, y, pageW - 10, y);
              idx++;
            }
          } else if (template === "music-staff") {
            const lineGap = 2.2;
            const staffGap = Math.max(10, spacingMm * 1.6);
            doc.setDrawColor(lr, lg, lb);
            doc.setLineWidth(0.22);
            let y = 20;
            while (y + lineGap * 4 <= pageH - 18) {
              for (let l = 0; l < 5; l++) {
                doc.line(15, y + l * lineGap, pageW - 15, y + l * lineGap);
              }
              y += lineGap * 4 + staffGap;
            }
          }
        }

        const blob = doc.output("blob");
        downloadBlob(blob, `a4-${template}-${spacingMm}mm.pdf`);
      },
      { template, spacingMm, showMargin, pageCount }
    );
  };

  // Live SVG A4 preview (210x297 viewBox)
  const renderPreviewSvg = () => {
    const elements: React.ReactNode[] = [];
    if (template === "ruled") {
      for (let y = topHeaderMm; y <= 282; y += spacingMm) {
        elements.push(
          <line key={`r-${y}`} x1={10} y1={y} x2={200} y2={y} stroke={lineColor} strokeWidth={0.4} />
        );
      }
      if (showMargin) {
        elements.push(
          <line key="m" x1={marginLeftMm} y1={0} x2={marginLeftMm} y2={297} stroke={marginColor} strokeWidth={0.6} />
        );
      }
    } else if (template === "four-line") {
      const bandGap = Math.max(4, spacingMm * 0.55);
      const rowGap = spacingMm * 1.4;
      let y = topHeaderMm;
      let k = 0;
      while (y + bandGap * 3 <= 283) {
        for (let l = 0; l < 4; l++) {
          const ly = y + l * bandGap;
          elements.push(
            <line
              key={`f-${k}-${l}`}
              x1={12}
              y1={ly}
              x2={198}
              y2={ly}
              stroke={l === 0 || l === 3 ? marginColor : lineColor}
              strokeWidth={0.35}
            />
          );
        }
        y += bandGap * 3 + rowGap;
        k++;
      }
    } else if (template === "dot-grid") {
      for (let y = 12; y <= 285; y += spacingMm) {
        for (let x = 12; x <= 198; x += spacingMm) {
          elements.push(<circle key={`d-${x}-${y}`} cx={x} cy={y} r={0.55} fill={lineColor} />);
        }
      }
    } else if (template === "graph") {
      const step = Math.max(2, spacingMm);
      let idx = 0;
      for (let x = 10; x <= 200; x += step) {
        elements.push(
          <line
            key={`gx-${x}`}
            x1={x}
            y1={10}
            x2={x}
            y2={287}
            stroke={lineColor}
            strokeWidth={idx % 5 === 0 ? 0.55 : 0.2}
          />
        );
        idx++;
      }
      idx = 0;
      for (let y = 10; y <= 287; y += step) {
        elements.push(
          <line
            key={`gy-${y}`}
            x1={10}
            y1={y}
            x2={200}
            y2={y}
            stroke={lineColor}
            strokeWidth={idx % 5 === 0 ? 0.55 : 0.2}
          />
        );
        idx++;
      }
    } else if (template === "music-staff") {
      const lineGap = 2.2;
      const staffGap = Math.max(10, spacingMm * 1.6);
      let y = 20;
      let k = 0;
      while (y + lineGap * 4 <= 279) {
        for (let l = 0; l < 5; l++) {
          elements.push(
            <line key={`ms-${k}-${l}`} x1={15} y1={y + l * lineGap} x2={195} y2={y + l * lineGap} stroke={lineColor} strokeWidth={0.35} />
          );
        }
        y += lineGap * 4 + staffGap;
        k++;
      }
    }
    return elements;
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-6">
        <div>
          <label className="mb-1.5 block text-xs font-semibold">Paper Template</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(
              [
                ["ruled", "Ruled Lined"],
                ["four-line", "4-Line Handwriting"],
                ["dot-grid", "Dot Grid"],
                ["graph", "Graph / Grid"],
                ["music-staff", "Music Staff"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTemplate(id);
                  if (id === "graph") setSpacingMm(5);
                  else if (id === "dot-grid") setSpacingMm(6);
                  else setSpacingMm(8);
                }}
                className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  template === id
                    ? "bg-brand-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span>Spacing (mm)</span>
              <span>{spacingMm} mm</span>
            </div>
            <input
              type="range"
              min={3}
              max={16}
              step={0.5}
              value={spacingMm}
              onChange={(e) => setSpacingMm(Number(e.target.value))}
              className="w-full accent-brand-600"
            />
          </div>

          {template === "ruled" && (
            <>
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={showMargin}
                  onChange={(e) => setShowMargin(e.target.checked)}
                  className="rounded accent-brand-600"
                />
                <span>Include Left Margin Line</span>
              </label>
              {showMargin && (
                <div>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span>Margin Offset</span>
                    <span>{marginLeftMm} mm</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={45}
                    value={marginLeftMm}
                    onChange={(e) => setMarginLeftMm(Number(e.target.value))}
                    className="w-full accent-brand-600"
                  />
                </div>
              )}
            </>
          )}

          {(template === "ruled" || template === "four-line") && (
            <div>
              <div className="mb-1 flex justify-between text-xs font-semibold">
                <span>Top Header Space</span>
                <span>{topHeaderMm} mm</span>
              </div>
              <input
                type="range"
                min={10}
                max={40}
                value={topHeaderMm}
                onChange={(e) => setTopHeaderMm(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Line/Dot Color</label>
              <input
                type="color"
                value={lineColor}
                onChange={(e) => setLineColor(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Margin/Accent</label>
              <input
                type="color"
                value={marginColor}
                onChange={(e) => setMarginColor(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">PDF Pages</label>
              <input
                type="number"
                min={1}
                max={20}
                value={pageCount}
                onChange={(e) => setPageCount(Math.max(1, Math.min(20, Number(e.target.value))))}
                className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={generatePdf}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <Download className="h-4 w-4" />
          <span>Export Print-Ready A4 PDF ({pageCount} {pageCount === 1 ? "page" : "pages"})</span>
        </button>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-5 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-6">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Printer className="h-3.5 w-3.5" />
          <span>Live A4 Preview (210 × 297 mm)</span>
        </div>
        <svg
          viewBox="0 0 210 297"
          className="aspect-[210/297] w-full max-w-[320px] rounded-md border border-slate-300 bg-white shadow-md"
        >
          {renderPreviewSvg()}
        </svg>
      </div>
    </div>
  );
}
