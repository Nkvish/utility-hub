"use client";

import React, { useMemo, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const GRID = 8;

type Shape = { cells: [number, number][]; color: string };

const SHAPES: Shape[] = [
  { cells: [[0, 0]], color: "bg-cyan-500" },
  { cells: [[0, 0], [0, 1]], color: "bg-sky-500" },
  { cells: [[0, 0], [1, 0]], color: "bg-sky-500" },
  { cells: [[0, 0], [0, 1], [0, 2]], color: "bg-emerald-500" },
  { cells: [[0, 0], [1, 0], [2, 0]], color: "bg-emerald-500" },
  { cells: [[0, 0], [0, 1], [0, 2], [0, 3]], color: "bg-indigo-500" },
  { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: "bg-indigo-500" },
  { cells: [[0, 0], [0, 1], [1, 0], [1, 1]], color: "bg-amber-500" },
  { cells: [[0, 0], [1, 0], [1, 1]], color: "bg-rose-500" },
  { cells: [[0, 0], [0, 1], [1, 0]], color: "bg-fuchsia-500" },
  { cells: [[0, 0], [0, 1], [0, 2], [1, 1]], color: "bg-violet-500" },
  { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: "bg-orange-500" },
  {
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    color: "bg-teal-500",
  },
];

function randomTray(): (Shape | null)[] {
  return Array.from({ length: 3 }, () => {
    const idx = Math.floor(Math.random() * SHAPES.length);
    return SHAPES[idx];
  });
}

function emptyGrid(): (string | null)[][] {
  return Array.from({ length: GRID }, () => Array(GRID).fill(null));
}

function canPlace(
  grid: (string | null)[][],
  shape: Shape,
  r0: number,
  c0: number
): boolean {
  for (const [dr, dc] of shape.cells) {
    const r = r0 + dr;
    const c = c0 + dc;
    if (r < 0 || c < 0 || r >= GRID || c >= GRID) return false;
    if (grid[r][c] !== null) return false;
  }
  return true;
}

function hasAnyMove(
  grid: (string | null)[][],
  tray: (Shape | null)[]
): boolean {
  for (const shape of tray) {
    if (!shape) continue;
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if (canPlace(grid, shape, r, c)) return true;
      }
    }
  }
  return false;
}

export default function BlockDropGame() {
  const { best, submitScore } = useHighScore("block-drop");
  const { muted, toggleMute, sfx } = useGameSound();
  const [grid, setGrid] = useState<(string | null)[][]>(() => emptyGrid());
  const [tray, setTray] = useState<(Shape | null)[]>(() => randomTray());
  const [selected, setSelected] = useState<number>(0);
  const [hover, setHover] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const activeShape = tray[selected] ?? null;

  const previewSet = useMemo(() => {
    const set = new Set<string>();
    if (!activeShape || !hover) return { set, valid: false };
    const [hr, hc] = hover;
    const valid = canPlace(grid, activeShape, hr, hc);
    for (const [dr, dc] of activeShape.cells) {
      set.add(`${hr + dr},${hc + dc}`);
    }
    return { set, valid };
  }, [activeShape, hover, grid]);

  const placeAt = (r0: number, c0: number) => {
    if (gameOver || !activeShape) return;
    if (!canPlace(grid, activeShape, r0, c0)) {
      sfx.hit();
      return;
    }

    const next = grid.map((row) => [...row]);
    for (const [dr, dc] of activeShape.cells) {
      next[r0 + dr][c0 + dc] = activeShape.color;
    }

    const fullRows: number[] = [];
    const fullCols: number[] = [];
    for (let r = 0; r < GRID; r++) {
      if (next[r].every((cell) => cell !== null)) fullRows.push(r);
    }
    for (let c = 0; c < GRID; c++) {
      let full = true;
      for (let r = 0; r < GRID; r++) {
        if (next[r][c] === null) {
          full = false;
          break;
        }
      }
      if (full) fullCols.push(c);
    }

    for (const r of fullRows) {
      for (let c = 0; c < GRID; c++) next[r][c] = null;
    }
    for (const c of fullCols) {
      for (let r = 0; r < GRID; r++) next[r][c] = null;
    }

    const lines = fullRows.length + fullCols.length;
    const nextCombo = lines > 0 ? combo + 1 : 0;
    const earned =
      activeShape.cells.length +
      lines * GRID * 2 +
      (lines > 1 ? lines * 10 : 0) +
      (nextCombo > 1 ? nextCombo * 8 : 0);

    const nextScore = score + earned;
    setGrid(next);
    setScore(nextScore);
    setCombo(nextCombo);
    submitScore(nextScore);

    if (lines > 0) sfx.coin();
    else sfx.click();

    let nextTray = tray.map((s, idx) => (idx === selected ? null : s));
    if (nextTray.every((s) => s === null)) {
      nextTray = randomTray();
    }
    setTray(nextTray);

    const firstAvail = nextTray.findIndex((s) => s !== null);
    setSelected(firstAvail >= 0 ? firstAvail : 0);
    setHover(null);

    if (!hasAnyMove(next, nextTray)) {
      setGameOver(true);
      sfx.fail();
    }
  };

  const reset = () => {
    const fresh = randomTray();
    setGrid(emptyGrid());
    setTray(fresh);
    setSelected(0);
    setHover(null);
    setScore(0);
    setCombo(0);
    setGameOver(false);
  };

  return (
    <GameFrame
      stats={[
        { label: "Score", value: score, highlight: true },
        { label: "Combo", value: combo > 0 ? `${combo}x` : "—" },
      ]}
      best={best}
      onReset={reset}
      muted={muted}
      onToggleMute={toggleMute}
      hint="Select a block below, then tap/click on the 8×8 grid to place it. Fill any full row or column to clear!"
    >
      <div className="flex w-full max-w-[380px] flex-col items-center gap-4">
        <div
          className="relative grid w-full grid-cols-8 gap-1 rounded-2xl bg-slate-200/80 p-2 dark:bg-slate-900 dark:ring-1 dark:ring-cyan-500/25"
          onMouseLeave={() => setHover(null)}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const key = `${r},${c}`;
              const inPreview = previewSet.set.has(key);
              let cls =
                "bg-white/90 dark:bg-slate-800/80 border border-black/[0.04] dark:border-white/[0.04]";
              if (cell) cls = `${cell} shadow-sm`;
              else if (inPreview) {
                cls = previewSet.valid
                  ? `${activeShape?.color} opacity-55 ring-2 ring-white/70`
                  : "bg-rose-500/40";
              }
              return (
                <button
                  key={key}
                  type="button"
                  onMouseEnter={() => setHover([r, c])}
                  onClick={() => placeAt(r, c)}
                  className={`aspect-square rounded-md transition-colors ${cls}`}
                  aria-label={`Grid cell ${r + 1},${c + 1}`}
                />
              );
            })
          )}

          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-950/80 text-white backdrop-blur-sm">
              <h3 className="text-xl font-extrabold">No More Moves!</h3>
              <p className="text-sm text-slate-300">Score: {score}</p>
              <button
                type="button"
                onClick={reset}
                className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* Shape Tray */}
        <div className="grid w-full grid-cols-3 gap-2.5">
          {tray.map((shape, idx) => {
            if (!shape) {
              return (
                <div
                  key={idx}
                  className="flex h-24 items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700"
                />
              );
            }
            const maxR = Math.max(...shape.cells.map(([r]) => r)) + 1;
            const maxC = Math.max(...shape.cells.map(([, c]) => c)) + 1;
            const filled = new Set(shape.cells.map(([r, c]) => `${r},${c}`));
            const isSel = selected === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelected(idx);
                  sfx.click();
                }}
                className={`flex h-24 items-center justify-center rounded-2xl border p-2 transition ${
                  isSel
                    ? "border-brand-600 bg-brand-50 ring-2 ring-brand-600/30 dark:border-cyan-400 dark:bg-cyan-500/15 dark:ring-cyan-400/30"
                    : "border-black/[0.06] bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
                }`}
              >
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${maxC}, 16px)`,
                    gridTemplateRows: `repeat(${maxR}, 16px)`,
                  }}
                >
                  {Array.from({ length: maxR * maxC }, (_, i) => {
                    const rr = Math.floor(i / maxC);
                    const cc = i % maxC;
                    return (
                      <div
                        key={i}
                        className={`h-4 w-4 rounded-sm ${
                          filled.has(`${rr},${cc}`)
                            ? shape.color
                            : "bg-transparent"
                        }`}
                      />
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </GameFrame>
  );
}
