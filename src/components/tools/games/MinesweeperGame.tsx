"use client";

import React, { useEffect, useState } from "react";
import { Flag, Bomb, Pickaxe } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

type Difficulty = "easy" | "medium" | "hard";

const DIFF_CONFIG: Record<
  Difficulty,
  { rows: number; cols: number; mines: number; label: string }
> = {
  easy: { rows: 8, cols: 8, mines: 10, label: "8×8 (10)" },
  medium: { rows: 10, cols: 10, mines: 18, label: "10×10 (18)" },
  hard: { rows: 12, cols: 12, mines: 28, label: "12×12 (28)" },
};

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
}

function createEmptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );
}

function plantMines(
  board: Cell[][],
  rows: number,
  cols: number,
  mines: number,
  safeR: number,
  safeC: number
): Cell[][] {
  const next = board.map((row) => row.map((c) => ({ ...c })));
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (
      next[r][c].mine ||
      (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)
    ) {
      continue;
    }
    next[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && next[nr][nc].mine) {
            count++;
          }
        }
      }
      next[r][c].adjacent = count;
    }
  }
  return next;
}

function floodReveal(board: Cell[][], r0: number, c0: number) {
  const rows = board.length;
  const cols = board[0].length;
  const stack: [number, number][] = [[r0, c0]];
  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    const cell = board[r][c];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.adjacent === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nc >= 0 && nr < rows && nc < cols) {
            if (!board[nr][nc].revealed) stack.push([nr, nc]);
          }
        }
      }
    }
  }
}

const NUM_COLORS = [
  "",
  "text-blue-600 dark:text-cyan-400",
  "text-emerald-600 dark:text-emerald-400",
  "text-rose-600 dark:text-rose-400",
  "text-indigo-700 dark:text-indigo-400",
  "text-amber-700 dark:text-amber-400",
  "text-teal-600 dark:text-teal-300",
  "text-slate-800 dark:text-slate-200",
  "text-slate-500",
];

export default function MinesweeperGame() {
  const [diff, setDiff] = useState<Difficulty>("easy");
  const cfg = DIFF_CONFIG[diff];
  const { best, submitScore } = useHighScore(`minesweeper_${diff}`, true);
  const { muted, toggleMute, sfx } = useGameSound();

  const [board, setBoard] = useState<Cell[][]>(() =>
    createEmptyBoard(cfg.rows, cfg.cols)
  );
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!started || status !== "playing") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, status]);

  const reset = (newDiff: Difficulty = diff) => {
    const c = DIFF_CONFIG[newDiff];
    setDiff(newDiff);
    setBoard(createEmptyBoard(c.rows, c.cols));
    setStarted(false);
    setStatus("playing");
    setSeconds(0);
    setFlagMode(false);
  };

  const flagsUsed = board.flat().filter((c) => c.flagged).length;

  const reveal = (r: number, c: number) => {
    if (status !== "playing") return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }
    let work = board.map((row) => row.map((cell) => ({ ...cell })));
    if (!started) {
      work = plantMines(work, cfg.rows, cfg.cols, cfg.mines, r, c);
      setStarted(true);
    }
    const cell = work[r][c];
    if (cell.revealed || cell.flagged) return;

    if (cell.mine) {
      for (const row of work) {
        for (const item of row) {
          if (item.mine) item.revealed = true;
        }
      }
      setBoard(work);
      setStatus("lost");
      sfx.fail();
      return;
    }

    floodReveal(work, r, c);
    const unrevealedSafe = work
      .flat()
      .filter((item) => !item.mine && !item.revealed).length;

    setBoard(work);
    if (unrevealedSafe === 0) {
      setStatus("won");
      submitScore(Math.max(1, seconds));
      sfx.win();
    } else {
      sfx.click();
    }
  };

  const toggleFlag = (r: number, c: number) => {
    if (status !== "playing" || board[r][c].revealed) return;
    const work = board.map((row) => row.map((cell) => ({ ...cell })));
    work[r][c].flagged = !work[r][c].flagged;
    setBoard(work);
    sfx.click();
  };

  return (
    <GameFrame
      stats={[
        { label: "Mines Left", value: cfg.mines - flagsUsed, highlight: true },
        { label: "Time", value: `${seconds}s` },
      ]}
      best={best > 0 ? `${best}s` : "—"}
      bestLabel="Best Time"
      onReset={() => reset(diff)}
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <div className="flex flex-wrap items-center gap-1.5">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => reset(d)}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                diff === d
                  ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                  : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {DIFF_CONFIG[d].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFlagMode((f) => !f)}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
              flagMode
                ? "bg-rose-500 text-white"
                : "bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            {flagMode ? (
              <>
                <Flag className="h-3.5 w-3.5" /> Flag
              </>
            ) : (
              <>
                <Pickaxe className="h-3.5 w-3.5" /> Dig
              </>
            )}
          </button>
        </div>
      }
      hint="Click/tap to dig (right-click or toggle Flag mode on mobile to mark mines). First click is always safe!"
    >
      <div className="w-full overflow-x-auto pb-1">
        <div className="mx-auto flex w-fit flex-col items-center gap-3">
          <div
            className="grid gap-1 rounded-2xl bg-slate-200/80 p-2 dark:bg-slate-900 dark:ring-1 dark:ring-cyan-500/20"
            style={{
              gridTemplateColumns: `repeat(${cfg.cols}, minmax(28px, 34px))`,
            }}
          >
            {board.map((row, r) =>
              row.map((cell, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => reveal(r, c)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    toggleFlag(r, c);
                  }}
                  className={`flex aspect-square items-center justify-center rounded-md text-xs font-extrabold transition ${
                    cell.revealed
                      ? cell.mine
                        ? "bg-rose-500 text-white"
                        : "bg-white text-slate-800 dark:bg-slate-950"
                      : "bg-slate-400/50 hover:bg-slate-400/70 dark:bg-slate-700 dark:hover:bg-slate-600"
                  }`}
                >
                  {cell.revealed ? (
                    cell.mine ? (
                      <Bomb className="h-3.5 w-3.5" />
                    ) : cell.adjacent > 0 ? (
                      <span className={NUM_COLORS[cell.adjacent]}>
                        {cell.adjacent}
                      </span>
                    ) : null
                  ) : cell.flagged ? (
                    <Flag className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  ) : null}
                </button>
              ))
            )}
          </div>

          {status !== "playing" && (
            <div
              className={`rounded-2xl px-5 py-3 text-center text-sm font-bold ${
                status === "won"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
              }`}
            >
              {status === "won"
                ? `Cleared in ${seconds}s! 🎉`
                : "Boom! You hit a mine."}
            </div>
          )}
        </div>
      </div>
    </GameFrame>
  );
}
