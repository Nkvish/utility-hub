"use client";

import React, { useEffect, useRef, useState } from "react";
import { Disc3, Plus, Trash2 } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const SLICE_COLORS = [
  "#6366f1",
  "#ec4899",
  "#10b981",
  "#f59e0b",
  "#06b6d4",
  "#8b5cf6",
  "#ef4444",
  "#14b8a6",
];

export default function SpinWheelTool() {
  const { executeWithAuth } = useTrackTool();
  const [items, setItems] = useState<string[]>([
    "Pizza",
    "Tacos",
    "Sushi",
    "Burgers",
    "Pasta",
    "Salad",
  ]);
  const [newItem, setNewItem] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const angleRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const drawWheel = (rot: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 12;

    ctx.clearRect(0, 0, size, size);

    if (items.length === 0) return;
    const arc = (2 * Math.PI) / items.length;

    items.forEach((label, i) => {
      const start = rot + i * arc;
      const end = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = SLICE_COLORS[i % SLICE_COLORS.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(label.slice(0, 18), radius - 16, 5);
      ctx.restore();
    });

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#312e81";
    ctx.stroke();
  };

  useEffect(() => {
    drawWheel(angleRef.current);
  });

  const handleSpin = async () => {
    if (spinning || items.length < 2) return;
    await executeWithAuth(
      "spin-wheel",
      "fun",
      () => {
        setSpinning(true);
        setWinner(null);
        const startAngle = angleRef.current;
        const extraSpins = (5 + Math.random() * 4) * 2 * Math.PI;
        const durationMs = 3600;
        const startTime = performance.now();

        const animate = (now: number) => {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / durationMs);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - t, 3);
          const current = startAngle + extraSpins * eased;
          angleRef.current = current;
          drawWheel(current);

          if (t < 1) {
            requestAnimationFrame(animate);
          } else {
            // Pointer is at top (-Math.PI / 2)
            const arc = (2 * Math.PI) / items.length;
            const norm =
              ((-Math.PI / 2 - current) % (2 * Math.PI) + 2 * Math.PI) %
              (2 * Math.PI);
            const idx = Math.floor(norm / arc) % items.length;
            setWinner(items[idx]);
            setSpinning(false);
          }
        };

        requestAnimationFrame(animate);
      },
      { sliceCount: items.length }
    );
  };

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    setItems([...items, newItem.trim()]);
    setNewItem("");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="flex flex-col items-center justify-center space-y-5 lg:col-span-7">
        <div className="relative">
          {/* Top Pointer */}
          <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1">
            <div className="h-0 w-0 border-x-[12px] border-t-[22px] border-x-transparent border-t-slate-900 dark:border-t-white" />
          </div>
          <canvas
            ref={canvasRef}
            width={360}
            height={360}
            className="max-w-full"
          />
        </div>

        <button
          type="button"
          disabled={spinning || items.length < 2}
          onClick={handleSpin}
          className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-8 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-brand-700 disabled:opacity-50"
        >
          <Disc3 className={`h-5 w-5 ${spinning ? "animate-spin" : ""}`} />
          <span>{spinning ? "Spinning..." : "SPIN THE WHEEL"}</span>
        </button>

        {winner && (
          <div className="w-full max-w-sm rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Selected Winner
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              {winner}
            </p>
            {items.length > 2 && (
              <button
                type="button"
                onClick={() => {
                  setItems(items.filter((i) => i !== winner));
                  setWinner(null);
                }}
                className="mt-2 text-xs font-semibold text-rose-600 hover:underline"
              >
                Remove winner & spin again
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-800 lg:col-span-5">
        <h3 className="text-sm font-bold">Wheel Options ({items.length})</h3>
        <form onSubmit={addItem} className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add option..."
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>

        <ul className="max-h-72 space-y-2 overflow-y-auto">
          {items.map((item, idx) => (
            <li
              key={`${item}-${idx}`}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-800/60"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length],
                  }}
                />
                <span>{item}</span>
              </div>
              <button
                type="button"
                disabled={items.length <= 2}
                onClick={() => setItems(items.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-rose-500 disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
