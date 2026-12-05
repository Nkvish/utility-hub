"use client";

import React, { useState } from "react";
import { PaintRoller } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function PaintTileTool() {
  const { executeWithAuth } = useTrackTool();
  const [tab, setTab] = useState<"paint" | "tile">("paint");

  // Paint inputs
  const [roomL, setRoomL] = useState(14);
  const [roomW, setRoomW] = useState(12);
  const [wallH, setWallH] = useState(10);
  const [includeCeiling, setIncludeCeiling] = useState(false);
  const [doors, setDoors] = useState(1);
  const [windows, setWindows] = useState(2);
  const [coats, setCoats] = useState(2);
  const [coverageSqFtPerL, setCoverageSqFtPerL] = useState(110);

  // Tile inputs
  const [floorL, setFloorL] = useState(15);
  const [floorW, setFloorW] = useState(12);
  const [tileLIn, setTileLIn] = useState(24);
  const [tileWIn, setTileWIn] = useState(24);
  const [wastagePct, setWastagePct] = useState(10);
  const [tilesPerBox, setTilesPerBox] = useState(4);

  const [paintRes, setPaintRes] = useState<{
    paintableArea: number;
    litersNeeded: number;
  } | null>(null);

  const [tileRes, setTileRes] = useState<{
    floorAreaSqFt: number;
    tilesNeeded: number;
    boxesNeeded: number;
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "paint-tile-calc",
      "health-home",
      () => {
        if (tab === "paint") {
          const wallArea = 2 * (roomL + roomW) * wallH;
          const ceilingArea = includeCeiling ? roomL * roomW : 0;
          const openings = doors * 21 + windows * 15; // standard ft² deductions
          const paintableArea = Math.max(0, wallArea + ceilingArea - openings);
          const litersNeeded =
            (paintableArea * coats) / Math.max(1, coverageSqFtPerL);
          setPaintRes({ paintableArea, litersNeeded });
        } else {
          const floorAreaSqFt = floorL * floorW;
          const tileSqFt = (tileLIn / 12) * (tileWIn / 12);
          const rawTiles = floorAreaSqFt / Math.max(0.01, tileSqFt);
          const tilesNeeded = Math.ceil(rawTiles * (1 + wastagePct / 100));
          const boxesNeeded = Math.ceil(tilesNeeded / Math.max(1, tilesPerBox));
          setTileRes({ floorAreaSqFt, tilesNeeded, boxesNeeded });
        }
      },
      { tab }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid max-w-md grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setTab("paint")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            tab === "paint"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Room Paint Estimator
        </button>
        <button
          type="button"
          onClick={() => setTab("tile")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            tab === "tile"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Tile / Flooring Box Calc
        </button>
      </div>

      {tab === "paint" ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Room Length (ft)</label>
              <input
                type="number"
                value={roomL}
                onChange={(e) => setRoomL(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Room Width (ft)</label>
              <input
                type="number"
                value={roomW}
                onChange={(e) => setRoomW(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Wall Height (ft)</label>
              <input
                type="number"
                value={wallH}
                onChange={(e) => setWallH(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Coats</label>
              <input
                type="number"
                min={1}
                max={4}
                value={coats}
                onChange={(e) => setCoats(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Doors Count</label>
              <input
                type="number"
                min={0}
                value={doors}
                onChange={(e) => setDoors(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Windows Count</label>
              <input
                type="number"
                min={0}
                value={windows}
                onChange={(e) => setWindows(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Coverage (sq ft / Liter)
              </label>
              <input
                type="number"
                min={20}
                value={coverageSqFtPerL}
                onChange={(e) => setCoverageSqFtPerL(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={includeCeiling}
              onChange={(e) => setIncludeCeiling(e.target.checked)}
              className="rounded accent-brand-600"
            />
            <span>Include Ceiling Area</span>
          </label>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Floor Length (ft)</label>
            <input
              type="number"
              value={floorL}
              onChange={(e) => setFloorL(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Floor Width (ft)</label>
            <input
              type="number"
              value={floorW}
              onChange={(e) => setFloorW(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Wastage (%)</label>
            <input
              type="number"
              min={0}
              max={30}
              value={wastagePct}
              onChange={(e) => setWastagePct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Tile Length (in)</label>
            <input
              type="number"
              value={tileLIn}
              onChange={(e) => setTileLIn(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Tile Width (in)</label>
            <input
              type="number"
              value={tileWIn}
              onChange={(e) => setTileWIn(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Tiles Per Box</label>
            <input
              type="number"
              min={1}
              value={tilesPerBox}
              onChange={(e) => setTilesPerBox(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleCalculate}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <PaintRoller className="h-4 w-4" />
        <span>Calculate Estimate</span>
      </button>

      {tab === "paint" && paintRes && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Net Paintable Area</p>
            <p className="mt-1 text-2xl font-bold">
              {paintRes.paintableArea.toFixed(0)} sq ft
            </p>
          </div>
          <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/30">
            <p className="text-xs text-brand-700 dark:text-brand-300">
              Paint Required ({coats} coats)
            </p>
            <p className="mt-1 text-2xl font-bold text-brand-700 dark:text-brand-300">
              {paintRes.litersNeeded.toFixed(1)} Liters (
              {(paintRes.litersNeeded / 3.785).toFixed(1)} US gal)
            </p>
          </div>
        </div>
      )}

      {tab === "tile" && tileRes && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Floor Area</p>
            <p className="mt-1 text-2xl font-bold">{tileRes.floorAreaSqFt} sq ft</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Tiles Needed (incl. {wastagePct}%)</p>
            <p className="mt-1 text-2xl font-bold">{tileRes.tilesNeeded} tiles</p>
          </div>
          <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/30">
            <p className="text-xs text-brand-700 dark:text-brand-300">Boxes to Order</p>
            <p className="mt-1 text-2xl font-bold text-brand-700 dark:text-brand-300">
              {tileRes.boxesNeeded} boxes
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
