"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const CELLS = 18;
type Pt = { x: number; y: number };

function randomFood(snake: Pt[]): Pt {
  let pt: Pt;
  do {
    pt = {
      x: Math.floor(Math.random() * CELLS),
      y: Math.floor(Math.random() * CELLS),
    };
  } while (snake.some((s) => s.x === pt.x && s.y === pt.y));
  return pt;
}

export default function SnakeArenaGame() {
  const { best, submitScore } = useHighScore("snake-arena");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [wrapWalls, setWrapWalls] = useState(true);
  const [speedMs, setSpeedMs] = useState(125);
  const [snake, setSnake] = useState<Pt[]>([
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
  ]);
  const [food, setFood] = useState<Pt>({ x: 13, y: 9 });
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");

  const dirRef = useRef<Pt>({ x: 1, y: 0 });
  const nextDirRef = useRef<Pt>({ x: 1, y: 0 });
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const changeDir = useCallback((dx: number, dy: number) => {
    const cur = dirRef.current;
    if (cur.x === -dx && cur.y === -dy) return;
    nextDirRef.current = { x: dx, y: dy };
    setPhase((p) => (p === "idle" ? "playing" : p));
  }, []);

  const reset = () => {
    const start = [
      { x: 9, y: 9 },
      { x: 8, y: 9 },
      { x: 7, y: 9 },
    ];
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    setSnake(start);
    setFood(randomFood(start));
    setScore(0);
    setPhase("playing");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w") {
        e.preventDefault();
        changeDir(0, -1);
      } else if (e.key === "ArrowDown" || e.key === "s") {
        e.preventDefault();
        changeDir(0, 1);
      } else if (e.key === "ArrowLeft" || e.key === "a") {
        e.preventDefault();
        changeDir(-1, 0);
      } else if (e.key === "ArrowRight" || e.key === "d") {
        e.preventDefault();
        changeDir(1, 0);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [changeDir]);

  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => {
      setSnake((prev) => {
        dirRef.current = nextDirRef.current;
        const head = { ...prev[0] };
        head.x += dirRef.current.x;
        head.y += dirRef.current.y;

        if (wrapWalls) {
          head.x = (head.x + CELLS) % CELLS;
          head.y = (head.y + CELLS) % CELLS;
        } else if (
          head.x < 0 ||
          head.y < 0 ||
          head.x >= CELLS ||
          head.y >= CELLS
        ) {
          setPhase("over");
          sfxRef.current.fail();
          return prev;
        }

        if (prev.some((p) => p.x === head.x && p.y === head.y)) {
          setPhase("over");
          sfxRef.current.fail();
          return prev;
        }

        const next = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore((sc) => {
            const val = sc + 10;
            submitScore(val);
            return val;
          });
          setFood(randomFood(next));
          sfxRef.current.coin();
          return next;
        }
        next.pop();
        return next;
      });
    }, speedMs);
    return () => clearInterval(id);
  }, [phase, food, wrapWalls, speedMs, submitScore]);

  const snakeSet = new Set(snake.map((p) => `${p.x},${p.y}`));
  const headKey = `${snake[0].x},${snake[0].y}`;

  return (
    <GameFrame
      stats={[
        { label: "Score", value: score, highlight: true },
        { label: "Length", value: snake.length },
      ]}
      best={best}
      onReset={reset}
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWrapWalls((w) => !w)}
            className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold ${
              wrapWalls
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
            }`}
          >
            {wrapWalls ? "Wrap Walls" : "Solid Walls"}
          </button>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="rounded-xl border border-black/[0.08] bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value={170}>Chill</option>
            <option value={125}>Normal</option>
            <option value={85}>Turbo</option>
          </select>
        </div>
      }
      hint="Use Arrow keys / WASD, swipe on the board, or tap the D-pad below."
    >
      <div className="flex w-full max-w-[380px] flex-col items-center gap-4">
        <div
          className="relative grid w-full touch-none rounded-2xl border border-cyan-500/25 bg-slate-950 p-2 shadow-lg"
          style={{ gridTemplateColumns: `repeat(${CELLS}, minmax(0, 1fr))` }}
          onTouchStart={(e) => {
            touchRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchEnd={(e) => {
            const st = touchRef.current;
            if (!st) return;
            const dx = e.changedTouches[0].clientX - st.x;
            const dy = e.changedTouches[0].clientY - st.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
            if (Math.abs(dx) > Math.abs(dy)) changeDir(dx > 0 ? 1 : -1, 0);
            else changeDir(0, dy > 0 ? 1 : -1);
          }}
        >
          {Array.from({ length: CELLS * CELLS }, (_, i) => {
            const x = i % CELLS;
            const y = Math.floor(i / CELLS);
            const k = `${x},${y}`;
            const isHead = k === headKey;
            const isBody = snakeSet.has(k);
            const isFood = x === food.x && y === food.y;
            return (
              <div
                key={k}
                className={`aspect-square rounded-[3px] m-[1px] ${
                  isHead
                    ? "bg-cyan-300 shadow-[0_0_8px_#22d3ee]"
                    : isBody
                    ? "bg-cyan-500"
                    : isFood
                    ? "rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"
                    : "bg-slate-900/80"
                }`}
              />
            );
          })}

          {(phase === "idle" || phase === "over") && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-950/75 text-white backdrop-blur-[2px]">
              <h3 className="text-xl font-extrabold">
                {phase === "idle" ? "Snake Arena" : "Game Over"}
              </h3>
              {phase === "over" && (
                <p className="text-sm text-cyan-300">Score: {score}</p>
              )}
              <button
                type="button"
                onClick={reset}
                className="rounded-xl bg-cyan-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                {phase === "idle" ? "Start Game" : "Play Again"}
              </button>
            </div>
          )}
        </div>

        {/* Touch D-Pad */}
        <div className="grid grid-cols-3 gap-2">
          <div />
          <button
            type="button"
            onClick={() => changeDir(0, -1)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-slate-700 active:scale-95 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300"
            aria-label="Up"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => changeDir(-1, 0)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-slate-700 active:scale-95 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300"
            aria-label="Left"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDir(0, 1)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-slate-700 active:scale-95 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300"
            aria-label="Down"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDir(1, 0)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-slate-700 active:scale-95 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300"
            aria-label="Right"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </GameFrame>
  );
}
