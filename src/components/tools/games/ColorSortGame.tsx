"use client";

import React, { useMemo, useState } from "react";
import { Undo2, Sparkles } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const TUBE_CAP = 4;
const COLORS = [
  "#06b6d4", // cyan
  "#f43f5e", // rose
  "#f59e0b", // amber
  "#10b981", // emerald
  "#8b5cf6", // violet
  "#3b82f6", // blue
  "#f97316", // orange
];

type Tube = number[];

function generateLevel(level: number): Tube[] {
  const numColors = Math.min(COLORS.length, 3 + Math.floor((level + 1) / 2));
  const tubes: Tube[] = [];
  for (let c = 0; c < numColors; c++) {
    tubes.push([c, c, c, c]);
  }
  tubes.push([], []);

  // Scramble with valid random pours so every puzzle stays interesting & solvable
  const pool: number[] = [];
  for (let c = 0; c < numColors; c++) {
    for (let k = 0; k < TUBE_CAP; k++) pool.push(c);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const scrambled: Tube[] = [];
  for (let t = 0; t < numColors; t++) {
    scrambled.push(pool.slice(t * TUBE_CAP, (t + 1) * TUBE_CAP));
  }
  scrambled.push([], []);
  return scrambled;
}

function isSolved(tubes: Tube[]): boolean {
  return tubes.every(
    (t) =>
      t.length === 0 ||
      (t.length === TUBE_CAP && t.every((c) => c === t[0]))
  );
}

export default function ColorSortGame() {
  const { best, submitScore } = useHighScore("color-sort");
  const { muted, toggleMute, sfx } = useGameSound();
  const [level, setLevel] = useState(1);
  const [tubes, setTubes] = useState<Tube[]>(() => generateLevel(1));
  const [history, setHistory] = useState<Tube[][]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);

  const solved = useMemo(() => isSolved(tubes), [tubes]);

  const handleTubeClick = (idx: number) => {
    if (solved) return;
    if (selected === null) {
      if (tubes[idx].length > 0) {
        setSelected(idx);
        sfx.click();
      }
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }

    const from = tubes[selected];
    const to = tubes[idx];
    const topColor = from[from.length - 1];
    const canPour =
      from.length > 0 &&
      to.length < TUBE_CAP &&
      (to.length === 0 || to[to.length - 1] === topColor);

    if (!canPour) {
      setSelected(tubes[idx].length > 0 ? idx : null);
      sfx.hit();
      return;
    }

    const next = tubes.map((t) => [...t]);
    const src = next[selected];
    const dst = next[idx];
    let poured = 0;
    while (
      src.length > 0 &&
      dst.length < TUBE_CAP &&
      src[src.length - 1] === topColor
    ) {
      dst.push(src.pop() as number);
      poured++;
    }

    if (poured > 0) {
      setHistory((prev) => [...prev, tubes.map((t) => [...t])]);
      setTubes(next);
      setMoves((m) => m + 1);
      setSelected(null);
      if (isSolved(next)) {
        sfx.win();
        submitScore(level);
      } else {
        sfx.score();
      }
    }
  };

  const undo = () => {
    if (history.length === 0 || solved) return;
    setTubes(history[history.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
    setSelected(null);
    setMoves((m) => Math.max(0, m - 1));
  };

  const startLevel = (lvl: number) => {
    setLevel(lvl);
    setTubes(generateLevel(lvl));
    setHistory([]);
    setSelected(null);
    setMoves(0);
  };

  return (
    <GameFrame
      stats={[
        { label: "Level", value: level, highlight: true },
        { label: "Moves", value: moves },
      ]}
      best={best}
      bestLabel="Top Level"
      onReset={() => startLevel(level)}
      resetLabel="Restart"
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <button
          type="button"
          onClick={undo}
          disabled={history.length === 0 || solved}
          className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200"
        >
          <Undo2 className="h-3.5 w-3.5" />
          Undo
        </button>
      }
      hint="Tap a tube to pick it up, then tap another tube to pour matching colors on top."
    >
      <div className="flex w-full max-w-2xl flex-col items-center gap-6 py-4">
        <div className="flex flex-wrap items-end justify-center gap-4 sm:gap-5">
          {tubes.map((tube, idx) => {
            const isSel = selected === idx;
            const complete =
              tube.length === TUBE_CAP && tube.every((c) => c === tube[0]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleTubeClick(idx)}
                className={`relative flex h-44 w-14 flex-col-reverse overflow-hidden rounded-b-full border-2 bg-slate-100/70 p-1.5 transition-all duration-150 dark:bg-slate-900/70 ${
                  isSel
                    ? "-translate-y-3 border-brand-600 shadow-lg ring-4 ring-brand-600/20 dark:border-cyan-400 dark:ring-cyan-400/20"
                    : complete
                    ? "border-emerald-500 shadow-md"
                    : "border-slate-300 hover:-translate-y-1 dark:border-slate-600"
                }`}
                aria-label={`Tube ${idx + 1}`}
              >
                {Array.from({ length: TUBE_CAP }, (_, slot) => {
                  const colorIdx = tube[slot];
                  const hasLiquid = colorIdx !== undefined;
                  return (
                    <div
                      key={slot}
                      className={`my-0.5 h-1/4 w-full rounded-md transition-all ${
                        hasLiquid ? "shadow-inner" : "bg-transparent"
                      } ${slot === 0 ? "rounded-b-full" : ""}`}
                      style={
                        hasLiquid
                          ? { backgroundColor: COLORS[colorIdx] }
                          : undefined
                      }
                    />
                  );
                })}
              </button>
            );
          })}
        </div>

        {solved && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-4 text-center dark:border-emerald-500/30 dark:bg-emerald-950/40">
            <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-4 w-4" />
              Level {level} Cleared in {moves} moves!
            </div>
            <button
              type="button"
              onClick={() => startLevel(level + 1)}
              className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
            >
              Next Level →
            </button>
          </div>
        )}
      </div>
    </GameFrame>
  );
}
