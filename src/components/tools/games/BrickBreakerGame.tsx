"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const W = 560;
const H = 380;
const ROWS = 5;
const COLS = 8;
const ROW_COLORS = ["#f43f5e", "#f97316", "#facc15", "#10b981", "#22d3ee"];

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  color: string;
}

function makeBricks(level: number): Brick[] {
  const list: Brick[] = [];
  const gap = 6;
  const bw = (W - 40 - gap * (COLS - 1)) / COLS;
  const bh = 20;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      list.push({
        x: 20 + c * (bw + gap),
        y: 44 + r * (bh + gap),
        w: bw,
        h: bh,
        hp: r === 0 && level > 1 ? 2 : 1,
        color: ROW_COLORS[r],
      });
    }
  }
  return list;
}

export default function BrickBreakerGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { best, submitScore } = useHighScore("brick-breaker");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);

  const stateRef = useRef({
    phase: "idle" as "idle" | "playing" | "over",
    paddleX: W / 2 - 48,
    paddleW: 96,
    bx: W / 2,
    by: H - 56,
    vx: 3.6,
    vy: -4.2,
    score: 0,
    lives: 3,
    level: 1,
    left: false,
    right: false,
    bricks: makeBricks(1),
  });

  const start = useCallback(() => {
    const s = stateRef.current;
    s.phase = "playing";
    s.paddleX = W / 2 - 48;
    s.bx = W / 2;
    s.by = H - 56;
    s.vx = (Math.random() < 0.5 ? -1 : 1) * 3.6;
    s.vy = -4.3;
    s.score = 0;
    s.lives = 3;
    s.level = 1;
    s.bricks = makeBricks(1);
    setScore(0);
    setLives(3);
    setLevel(1);
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") stateRef.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d")
        stateRef.current.right = true;
      if (e.code === "Space" && stateRef.current.phase !== "playing") {
        e.preventDefault();
        start();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") stateRef.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d")
        stateRef.current.right = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [start]);

  const movePaddleToClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    stateRef.current.paddleX = Math.max(
      0,
      Math.min(W - stateRef.current.paddleW, x - stateRef.current.paddleW / 2)
    );
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      const s = stateRef.current;
      ctx.fillStyle = "#090f24";
      ctx.fillRect(0, 0, W, H);

      if (s.phase === "playing") {
        if (s.left) s.paddleX = Math.max(0, s.paddleX - 7);
        if (s.right) s.paddleX = Math.min(W - s.paddleW, s.paddleX + 7);

        s.bx += s.vx;
        s.by += s.vy;

        if (s.bx - 8 < 0 || s.bx + 8 > W) {
          s.vx *= -1;
          sfxRef.current.click();
        }
        if (s.by - 8 < 0) {
          s.vy *= -1;
          sfxRef.current.click();
        }

        // Paddle bounce
        if (
          s.vy > 0 &&
          s.by + 8 >= H - 28 &&
          s.by - 8 <= H - 14 &&
          s.bx >= s.paddleX &&
          s.bx <= s.paddleX + s.paddleW
        ) {
          const hit = (s.bx - (s.paddleX + s.paddleW / 2)) / (s.paddleW / 2);
          s.vx = hit * 5.2;
          s.vy = -Math.abs(s.vy);
          sfxRef.current.hit();
        }

        // Brick collision
        for (const b of s.bricks) {
          if (b.hp <= 0) continue;
          if (
            s.bx + 8 > b.x &&
            s.bx - 8 < b.x + b.w &&
            s.by + 8 > b.y &&
            s.by - 8 < b.y + b.h
          ) {
            b.hp--;
            s.vy *= -1;
            s.score += b.hp === 0 ? 15 : 5;
            setScore(s.score);
            submitScore(s.score);
            sfxRef.current.score();
            break;
          }
        }

        // Next level
        if (s.bricks.every((b) => b.hp <= 0)) {
          s.level++;
          setLevel(s.level);
          s.bricks = makeBricks(s.level);
          s.bx = W / 2;
          s.by = H - 56;
          s.vy = -Math.min(6.2, 4.2 + s.level * 0.35);
          sfxRef.current.win();
        }

        // Missed ball
        if (s.by > H + 10) {
          s.lives--;
          setLives(s.lives);
          if (s.lives <= 0) {
            s.phase = "over";
            sfxRef.current.fail();
          } else {
            s.bx = s.paddleX + s.paddleW / 2;
            s.by = H - 48;
            s.vx = (Math.random() < 0.5 ? -1 : 1) * 3.5;
            s.vy = -4.2;
            sfxRef.current.fail();
          }
        }
      }

      // Draw bricks
      for (const b of s.bricks) {
        if (b.hp <= 0) continue;
        ctx.fillStyle = b.hp === 2 ? "#e2e8f0" : b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 5);
        ctx.fill();
      }

      // Paddle
      ctx.fillStyle = "#22d3ee";
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.roundRect(s.paddleX, H - 26, s.paddleW, 12, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Ball
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s.bx, s.by, 8, 0, Math.PI * 2);
      ctx.fill();

      if (s.phase !== "playing") {
        ctx.fillStyle = "rgba(2,6,23,0.6)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.font = "bold 24px system-ui, sans-serif";
        ctx.fillText(
          s.phase === "idle" ? "Brick Breaker Arcade" : "Game Over",
          W / 2,
          H / 2 - 12
        );
        ctx.font = "600 14px system-ui, sans-serif";
        ctx.fillStyle = "#67e8f9";
        ctx.fillText(
          s.phase === "idle"
            ? "Click / Tap or Space to Launch"
            : `Score: ${s.score} • Click or Space to Retry`,
          W / 2,
          H / 2 + 16
        );
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [submitScore]);

  return (
    <GameFrame
      stats={[
        { label: "Score", value: score, highlight: true },
        { label: "Level", value: level },
        { label: "Lives", value: "❤".repeat(Math.max(0, lives)) || "0" },
      ]}
      best={best}
      onReset={start}
      resetLabel="New Game"
      muted={muted}
      onToggleMute={toggleMute}
      hint="Move your mouse/finger over the canvas or press ← / → (A/D) to bounce the ball."
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onMouseMove={(e) => movePaddleToClientX(e.clientX)}
        onTouchMove={(e) => {
          if (e.touches[0]) movePaddleToClientX(e.touches[0].clientX);
        }}
        onClick={() => {
          if (stateRef.current.phase !== "playing") start();
        }}
        className="w-full max-w-[560px] cursor-pointer touch-none rounded-2xl border border-cyan-500/30 shadow-lg"
      />
    </GameFrame>
  );
}
