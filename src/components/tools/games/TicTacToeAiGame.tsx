"use client";

import React, { useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

type Cell = "X" | "O" | null;
type Mode = "ai-hard" | "ai-easy" | "pvp";

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: Cell; line: number[] | null } {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: null };
}

function minimax(board: Cell[], isMax: boolean): number {
  const { winner } = checkWinner(board);
  if (winner === "O") return 10;
  if (winner === "X") return -10;
  if (board.every(Boolean)) return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = isMax ? "O" : "X";
    const val = minimax(board, !isMax);
    board[i] = null;
    best = isMax ? Math.max(best, val) : Math.min(best, val);
  }
  return best;
}

function bestAiMove(board: Cell[], hard: boolean): number {
  const empties = board
    .map((c, i) => (c === null ? i : -1))
    .filter((i) => i >= 0);
  if (!hard || Math.random() < 0.08) {
    return empties[Math.floor(Math.random() * empties.length)];
  }
  let bestScore = -Infinity;
  let move = empties[0];
  for (const i of empties) {
    const copy = [...board];
    copy[i] = "O";
    const score = minimax(copy, false);
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

export default function TicTacToeAiGame() {
  const { best, submitScore } = useHighScore("tictactoe-wins");
  const { muted, toggleMute, sfx } = useGameSound();

  const [mode, setMode] = useState<Mode>("ai-hard");
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });

  const { winner, line } = checkWinner(board);
  const draw = !winner && board.every(Boolean);

  const finalize = (nextBoard: Cell[]) => {
    const res = checkWinner(nextBoard);
    if (res.winner === "X") {
      setScores((s) => {
        const next = { ...s, X: s.X + 1 };
        submitScore(next.X);
        return next;
      });
      sfx.win();
      return true;
    }
    if (res.winner === "O") {
      setScores((s) => ({ ...s, O: s.O + 1 }));
      sfx.fail();
      return true;
    }
    if (nextBoard.every(Boolean)) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
      sfx.hit();
      return true;
    }
    return false;
  };

  const play = (idx: number) => {
    if (board[idx] || winner || draw) return;
    const next = [...board];
    next[idx] = turn;
    setBoard(next);
    sfx.click();

    if (finalize(next)) return;

    if (mode === "pvp") {
      setTurn(turn === "X" ? "O" : "X");
      return;
    }

    // AI move
    setTimeout(() => {
      const aiIdx = bestAiMove(next, mode === "ai-hard");
      if (aiIdx === undefined) return;
      const withAi = [...next];
      withAi[aiIdx] = "O";
      setBoard(withAi);
      finalize(withAi);
    }, 220);
  };

  const resetRound = () => {
    setBoard(Array(9).fill(null));
    setTurn("X");
  };

  return (
    <GameFrame
      stats={[
        { label: mode === "pvp" ? "Player X" : "You (X)", value: scores.X, highlight: true },
        { label: mode === "pvp" ? "Player O" : "AI (O)", value: scores.O },
        { label: "Draws", value: scores.draws },
      ]}
      best={best}
      bestLabel="Total X Wins"
      onReset={resetRound}
      resetLabel="Next Round"
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <select
          value={mode}
          onChange={(e) => {
            setMode(e.target.value as Mode);
            resetRound();
          }}
          className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="ai-hard">Vs Hard AI</option>
          <option value="ai-easy">Vs Easy AI</option>
          <option value="pvp">2-Player Local</option>
        </select>
      }
      hint={
        winner
          ? `${winner} wins! Tap Next Round to play again.`
          : draw
          ? "It's a draw! Tap Next Round."
          : `Turn: ${turn}`
      }
    >
      <div className="grid w-full max-w-[330px] grid-cols-3 gap-2.5 rounded-2xl bg-slate-200/80 p-3 dark:bg-slate-900 dark:ring-1 dark:ring-cyan-500/20">
        {board.map((cell, idx) => {
          const isWin = line?.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => play(idx)}
              className={`flex aspect-square items-center justify-center rounded-2xl text-5xl font-extrabold transition ${
                isWin
                  ? "bg-emerald-500 text-white shadow-lg"
                  : "bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700"
              } ${
                cell === "X" && !isWin
                  ? "text-brand-600 dark:text-cyan-400"
                  : cell === "O" && !isWin
                  ? "text-rose-500 dark:text-fuchsia-400"
                  : ""
              }`}
            >
              {cell}
            </button>
          );
        })}
      </div>
    </GameFrame>
  );
}
