"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Undo2 } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

type Board = number[][];
type Dir = "left" | "right" | "up" | "down";

const SIZE = 4;

function emptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function cloneBoard(b: Board): Board {
  return b.map((row) => [...row]);
}

function addRandomTile(board: Board): Board {
  const next = cloneBoard(board);
  const empties: [number, number][] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (next[r][c] === 0) empties.push([r, c]);
    }
  }
  if (empties.length === 0) return next;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initBoard(): Board {
  return addRandomTile(addRandomTile(emptyBoard()));
}

function slideRowLeft(row: number[]): { row: number[]; gained: number } {
  const filtered = row.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
      const val = filtered[i] * 2;
      merged.push(val);
      gained += val;
      i++;
    } else {
      merged.push(filtered[i]);
    }
  }
  while (merged.length < SIZE) merged.push(0);
  return { row: merged, gained };
}

function moveBoard(
  board: Board,
  dir: Dir
): { board: Board; moved: boolean; gained: number } {
  let next = emptyBoard();
  let gained = 0;
  let moved = false;

  const rotateRight = (b: Board): Board =>
    Array.from({ length: SIZE }, (_, r) =>
      Array.from({ length: SIZE }, (_, c) => b[SIZE - 1 - c][r])
    );

  const rotations =
    dir === "left" ? 0 : dir === "down" ? 1 : dir === "right" ? 2 : 3;
  let work = cloneBoard(board);
  for (let i = 0; i < rotations; i++) work = rotateRight(work);

  for (let r = 0; r < SIZE; r++) {
    const res = slideRowLeft(work[r]);
    next[r] = res.row;
    gained += res.gained;
  }

  for (let i = 0; i < (4 - rotations) % 4; i++) next = rotateRight(next);

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (next[r][c] !== board[r][c]) moved = true;
    }
  }
  return { board: next, moved, gained };
}

function hasMovesLeft(board: Board): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) return true;
      if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_STYLES: Record<number, string> = {
  0: "bg-slate-200/70 dark:bg-slate-800/70",
  2: "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-100",
  4: "bg-amber-100 text-slate-800 dark:bg-slate-600 dark:text-amber-100",
  8: "bg-orange-400 text-white dark:bg-orange-500",
  16: "bg-orange-500 text-white dark:bg-orange-600",
  32: "bg-rose-500 text-white dark:bg-rose-500",
  64: "bg-rose-600 text-white dark:bg-pink-600",
  128: "bg-amber-400 text-white dark:bg-cyan-500 dark:text-slate-950",
  256: "bg-amber-500 text-white dark:bg-cyan-400 dark:text-slate-950",
  512: "bg-yellow-500 text-white dark:bg-sky-400 dark:text-slate-950",
  1024: "bg-indigo-500 text-white dark:bg-fuchsia-500",
  2048: "bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg",
};

export default function Merge2048Game() {
  const { best, submitScore } = useHighScore("2048");
  const { muted, toggleMute, sfx } = useGameSound();
  const [board, setBoard] = useState<Board>(() => initBoard());
  const [score, setScore] = useState(0);
  const [prevState, setPrevState] = useState<{
    board: Board;
    score: number;
  } | null>(null);
  const [won, setWon] = useState(false);
  const [keepGoing, setKeepGoing] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const performMove = useCallback(
    (dir: Dir) => {
      if (gameOver) return;
      const res = moveBoard(board, dir);
      if (!res.moved) return;

      setPrevState({ board: cloneBoard(board), score });
      const withTile = addRandomTile(res.board);
      const nextScore = score + res.gained;
      setBoard(withTile);
      setScore(nextScore);
      submitScore(nextScore);

      if (res.gained > 0) sfx.coin();
      else sfx.click();

      if (!won && !keepGoing && withTile.some((r) => r.some((v) => v >= 2048))) {
        setWon(true);
        sfx.win();
      } else if (!hasMovesLeft(withTile)) {
        setGameOver(true);
        sfx.fail();
      }
    },
    [board, score, gameOver, won, keepGoing, submitScore, sfx]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down",
        a: "left",
        d: "right",
        w: "up",
        s: "down",
      };
      const dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      performMove(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [performMove]);

  const reset = () => {
    setBoard(initBoard());
    setScore(0);
    setPrevState(null);
    setWon(false);
    setKeepGoing(false);
    setGameOver(false);
  };

  const undo = () => {
    if (!prevState) return;
    setBoard(prevState.board);
    setScore(prevState.score);
    setPrevState(null);
    setGameOver(false);
  };

  const maxTile = Math.max(...board.flat());

  return (
    <GameFrame
      stats={[
        { label: "Score", value: score, highlight: true },
        { label: "Max Tile", value: maxTile },
      ]}
      best={best}
      onReset={reset}
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <button
          type="button"
          onClick={undo}
          disabled={!prevState}
          className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200"
        >
          <Undo2 className="h-3.5 w-3.5" />
          Undo
        </button>
      }
      hint="Use Arrow keys / WASD or swipe inside the grid to merge matching tiles."
    >
      <div
        className="relative w-full max-w-[360px] select-none touch-none rounded-2xl bg-slate-300/80 p-3 shadow-inner dark:bg-slate-900 dark:ring-1 dark:ring-cyan-500/25"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const start = touchStartRef.current;
          if (!start) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - start.x;
          const dy = t.clientY - start.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) {
            performMove(dx > 0 ? "right" : "left");
          } else {
            performMove(dy > 0 ? "down" : "up");
          }
          touchStartRef.current = null;
        }}
      >
        <div className="grid grid-cols-4 gap-2.5">
          {board.map((row, r) =>
            row.map((val, c) => {
              const cls =
                TILE_STYLES[val] ??
                "bg-gradient-to-br from-fuchsia-600 to-amber-500 text-white";
              return (
                <div
                  key={`${r}-${c}`}
                  className={`flex aspect-square items-center justify-center rounded-xl font-extrabold transition-all duration-150 ${cls} ${
                    val >= 1024
                      ? "text-lg sm:text-xl"
                      : val >= 128
                      ? "text-xl sm:text-2xl"
                      : "text-2xl sm:text-3xl"
                  }`}
                >
                  {val === 0 ? "" : val}
                </div>
              );
            })
          )}
        </div>

        {(gameOver || (won && !keepGoing)) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-950/75 p-4 text-center text-white backdrop-blur-sm">
            <h3 className="text-2xl font-extrabold">
              {won && !keepGoing ? "You hit 2048! 🎉" : "Game Over"}
            </h3>
            <p className="text-sm text-slate-300">Final Score: {score}</p>
            <div className="flex gap-2">
              {won && !keepGoing && (
                <button
                  type="button"
                  onClick={() => setKeepGoing(true)}
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-400"
                >
                  Keep Playing
                </button>
              )}
              <button
                type="button"
                onClick={reset}
                className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </GameFrame>
  );
}
