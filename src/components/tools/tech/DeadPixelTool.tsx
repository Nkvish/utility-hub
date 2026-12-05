"use client";

import React, { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const TEST_SLIDES = [
  { id: "red", label: "Pure Red", color: "#ff0000" },
  { id: "green", label: "Pure Green", color: "#00ff00" },
  { id: "blue", label: "Pure Blue", color: "#0000ff" },
  { id: "white", label: "Pure White", color: "#ffffff" },
  { id: "black", label: "Pure Black", color: "#000000" },
  { id: "cyan", label: "Cyan", color: "#00ffff" },
  { id: "magenta", label: "Magenta", color: "#ff00ff" },
  { id: "yellow", label: "Yellow", color: "#ffff00" },
];

export default function DeadPixelTool() {
  const { executeWithAuth } = useTrackTool();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!document.fullscreenElement) return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % TEST_SLIDES.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex(
          (prev) => (prev - 1 + TEST_SLIDES.length) % TEST_SLIDES.length
        );
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const startFullscreenTest = async () => {
    await executeWithAuth(
      "dead-pixel-tester",
      "tech",
      async () => {
        if (stageRef.current && !document.fullscreenElement) {
          await stageRef.current.requestFullscreen();
        }
      },
      { slide: TEST_SLIDES[activeIndex].id }
    );
  };

  const slide = TEST_SLIDES[activeIndex];

  return (
    <div className="space-y-6">
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Select a solid primary color below and launch full-screen mode to spot
        stuck or dead sub-pixels. In full-screen, click anywhere or press{" "}
        <code>Space</code> / <code>Arrow Keys</code> to cycle colors, and{" "}
        <code>Esc</code> to exit.
      </p>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {TEST_SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 text-[11px] font-semibold transition ${
              activeIndex === idx
                ? "border-brand-600 ring-2 ring-brand-500/30"
                : "border-slate-200 dark:border-slate-800"
            }`}
          >
            <span
              className="h-7 w-full rounded-lg border border-slate-300"
              style={{ backgroundColor: s.color }}
            />
            <span className="truncate">{s.label.replace("Pure ", "")}</span>
          </button>
        ))}
      </div>

      <div
        ref={stageRef}
        onClick={() => {
          if (isFullscreen) {
            setActiveIndex((prev) => (prev + 1) % TEST_SLIDES.length);
          }
        }}
        className="relative flex h-64 w-full cursor-pointer items-center justify-center rounded-2xl border border-slate-300 transition-colors"
        style={{ backgroundColor: slide.color }}
      >
        {!isFullscreen ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              startFullscreenTest();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900/85 px-5 py-3 text-sm font-semibold text-white shadow-lg backdrop-blur hover:bg-slate-900"
          >
            <Maximize2 className="h-4 w-4" />
            <span>Launch Fullscreen Pixel Test ({slide.label})</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              document.exitFullscreen();
            }}
            className="fixed bottom-4 right-4 inline-flex items-center gap-1.5 rounded-xl bg-black/50 px-3 py-1.5 text-xs font-semibold text-white opacity-30 transition hover:opacity-100"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>Exit (Esc) • Click to Next</span>
          </button>
        )}
      </div>
    </div>
  );
}
