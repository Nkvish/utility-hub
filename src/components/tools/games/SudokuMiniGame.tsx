"use client";

import React, { useMemo, useState } from "react";
import { Eraser, Lightbulb } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

type Difficulty = "easy" | "medium" | "hard";

// Base valid solved Sudoku grid — shuffled via row/col/digit permutations for infinite unique puzzles
const BASE_SOLUTION: number[][] = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generatePuzzle(diff: Difficulty): {
  solution: number[][];
  puzzle: number[][];
} {
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const bandRows = shuffle([0, 1, 2]).flatMap((b) =>
    shuffle([0, 1, 2]).map((r) => b * 3 + r)
  );
  const stackCols = shuffle([0, 1, 2]).flatMap((s) =>
    shuffle([0, 1, 2]).map((c) => s * 3 + c)
  );

  const solution = bandRows.map((r) =>
    stackCols.map((c) => digits[BASE_SOLUTION[r][c] - 1])
  );
  const puzzle = solution.map((row) => [...row]);

  const removeCount = diff === "easy" ? 34 : diff === "medium" ? 44 : 52;
  const positions = shuffle(Array.from({ length: 81 }, (_, i) => i));
  for (let i = 0; i < removeCount; i++) {
    const pos = positions[i];
    puzzle[Math.floor(pos / 9)][pos % 9] = 0;
  }

  return { solution, puzzle };
}

export default function SudokuMiniGame() {
  const [diff, setDiff] = useState<Difficulty>("easy");
  const { best, submitScore } = useHighScore(`sudoku_${diff}`);
  const { muted, toggleMute, sfx } = useGameSound();

  const [data, setData] = useState(() => generatePuzzle("easy"));
  const [grid, setGrid] = useState<number[][]>(() =>
    data.puzzle.map((r) => [...r])
  );
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(3);

  const solved = useMemo(() => {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] !== data.solution[r][c]) return false;
      }
    }
    return true;
  }, [grid, data.solution]);

  const newGame = (nextDiff: Difficulty = diff) => {
    const fresh = generatePuzzle(nextDiff);
    setDiff(nextDiff);
    setData(fresh);
    setGrid(fresh.puzzle.map((r) => [...r]));
    setSelected(null);
    setMistakes(0);
    setHints(3);
  };

  const setCell = (num: number) => {
    if (!selected || solved) return;
    const [r, c] = selected;
    if (data.puzzle[r][c] !== 0) return;

    const next = grid.map((row) => [...row]);
    next[r][c] = num;
    setGrid(next);

    if (num !== 0 && num !== data.solution[r][c]) {
      setMistakes((m) => m + 1);
      sfx.fail();
    } else if (num !== 0) {
      sfx.click();
      const done = next.every((row, ri) =>
        row.every((v, ci) => v === data.solution[ri][ci])
      );
      if (done) {
        sfx.win();
        submitScore(best + 1);
      }
    }
  };

  const useHint = () => {
    if (hints <= 0 || solved) return;
    const empties: [number, number][] = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] !== data.solution[r][c]) empties.push([r, c]);
      }
    }
    if (empties.length === 0) return;
    const pick =
      selected && grid[selected[0]][selected[1]] !== data.solution[selected[0]][selected[1]]
        ? selected
        : empties[Math.floor(Math.random() * empties.length)];
    const [r, c] = pick;
    const next = grid.map((row) => [...row]);
    next[r][c] = data.solution[r][c];
    setGrid(next);
    setHints((h) => h - 1);
    setSelected([r, c]);
    sfx.coin();
  };

  return (
    <GameFrame
      stats={[
        { label: "Mistakes", value: mistakes, highlight: true },
        { label: "Hints", value: hints },
      ]}
      best={best}
      bestLabel="Solved"
      onReset={() => newGame(diff)}
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <div className="flex items-center gap-1.5">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => newGame(d)}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold capitalize ${
                diff === d
                  ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                  : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      }
      hint="Select a blank cell and pick a number (1–9). Wrong entries highlight in red."
    >
      <div className="flex w-full max-w-[390px] flex-col items-center gap-4">
        <div className="grid w-full grid-cols-9 overflow-hidden rounded-2xl border-2 border-slate-800 bg-white dark:border-cyan-400/50 dark:bg-slate-950">
          {grid.map((row, r) =>
            row.map((val, c) => {
              const given = data.puzzle[r][c] !== 0;
              const isSel = selected?.[0] === r && selected?.[1] === c;
              const wrong = val !== 0 && val !== data.solution[r][c];
              const sameBox =
                selected &&
                Math.floor(selected[0] / 3) === Math.floor(r / 3) &&
                Math.floor(selected[1] / 3) === Math.floor(c / 3);
              const highlight =
                selected && (selected[0] === r || selected[1] === c || sameBox);

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => setSelected([r, c])}
                  className={`flex aspect-square items-center justify-center text-sm font-bold transition sm:text-base ${
                    (c + 1) % 3 === 0 && c < 8
                      ? "border-r-2 border-r-slate-700 dark:border-r-cyan-400/40"
                      : "border-r border-r-slate-200 dark:border-r-slate-800"
                  } ${
                    (r + 1) % 3 === 0 && r < 8
                      ? "border-b-2 border-b-slate-700 dark:border-b-cyan-400/40"
                      : "border-b border-b-slate-200 dark:border-b-slate-800"
                  } ${
                    isSel
                      ? "bg-brand-600 text-white dark:bg-cyan-500 dark:text-slate-950"
                      : wrong
                      ? "bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300"
                      : highlight
                      ? "bg-brand-50/70 dark:bg-slate-900"
                      : ""
                  } ${
                    !isSel && !wrong
                      ? given
                        ? "font-extrabold text-slate-900 dark:text-white"
                        : "text-brand-600 dark:text-cyan-300"
                      : ""
                  }`}
                >
                  {val === 0 ? "" : val}
                </button>
              );
            })
          )}
        </div>

        {/* Number Pad */}
        <div className="grid w-full grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setCell(n)}
              className="rounded-xl border border-black/[0.08] bg-white py-2.5 text-sm font-extrabold text-slate-800 shadow-sm hover:bg-brand-50 dark:border-cyan-500/20 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCell(0)}
            className="flex items-center justify-center rounded-xl border border-black/[0.08] bg-slate-100 py-2.5 text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            title="Clear cell"
          >
            <Eraser className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={useHint}
          disabled={hints <= 0 || solved}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-700 hover:bg-amber-500/25 disabled:opacity-40 dark:text-amber-300"
        >
          <Lightbulb className="h-3.5 w-3.5" />
          Use Hint ({hints} left)
        </button>

        {solved && (
          <div className="w-full rounded-2xl bg-emerald-50 px-5 py-3 text-center text-sm font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            Puzzle Solved! Great job! 🎉
          </div>
        )}
      </div>
    </GameFrame>
  );
}
