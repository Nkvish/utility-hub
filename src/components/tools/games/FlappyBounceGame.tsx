"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const W = 420;
const H = 500;
const PIPE_W = 62;
const GAP = 148;
const GRAVITY = 0.42;
const FLAP = -7.6;

interface Pipe {
  x: number;
  topH: number;
  passed: boolean;
}

export default function FlappyBounceGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { best, submitScore } = useHighScore("flappy-bounce");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [score, setScore] = useState(0);
  const stateRef = useRef({
    phase: "idle" as "idle" | "playing" | "over",
    y: H / 2,
    vy: 0,
    score: 0,
    tick: 0,
    pipes: [] as Pipe[],
  });

  const flap = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== "playing") {
      s.phase = "playing";
      s.y = H / 2;
      s.vy = FLAP;
      s.score = 0;
      s.tick = 0;
      s.pipes = [];
      setScore(0);
      sfxRef.current.jump();
      return;
    }
    s.vy = FLAP;
    sfxRef.current.jump();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key === "ArrowUp") {
        e.preventDefault();
        flap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      const s = stateRef.current;
      s.tick++;

      // Sky background
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#0b1120");
      grad.addColorStop(1, "#172554");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 97 - s.tick * 0.4) % W + W) % W;
        const sy = (i * 61) % (H - 40);
        ctx.fillRect(sx, sy, 2, 2);
      }

      const bx = 110;
      const r = 14;

      if (s.phase === "playing") {
        s.vy += GRAVITY;
        s.y += s.vy;

        if (s.tick % 96 === 10) {
          const topH = 60 + Math.random() * (H - GAP - 140);
          s.pipes.push({ x: W + 20, topH, passed: false });
        }

        const speed = Math.min(4.2, 2.7 + s.score * 0.04);
        for (const p of s.pipes) {
          p.x -= speed;
          if (!p.passed && p.x + PIPE_W < bx) {
            p.passed = true;
            s.score++;
            setScore(s.score);
            submitScore(s.score);
            sfxRef.current.coin();
          }
          // Collision
          const hitX = bx + r - 2 > p.x && bx - r + 2 < p.x + PIPE_W;
          const hitY = s.y - r + 2 < p.topH || s.y + r - 2 > p.topH + GAP;
          if (hitX && hitY) {
            s.phase = "over";
            sfxRef.current.fail();
          }
        }
        s.pipes = s.pipes.filter((p) => p.x + PIPE_W > -10);

        if (s.y + r >= H || s.y - r <= 0) {
          s.phase = "over";
          sfxRef.current.fail();
        }
      } else if (s.phase === "idle") {
        s.y = H / 2 + Math.sin(s.tick * 0.06) * 14;
      }

      // Draw pipes
      for (const p of s.pipes) {
        ctx.fillStyle = "#10b981";
        ctx.strokeStyle = "#6ee7b7";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, 0, PIPE_W, p.topH);
        ctx.strokeRect(p.x, 0, PIPE_W, p.topH);
        const botY = p.topH + GAP;
        ctx.fillRect(p.x, botY, PIPE_W, H - botY);
        ctx.strokeRect(p.x, botY, PIPE_W, H - botY);
      }

      // Draw Jet / Bird
      ctx.save();
      ctx.translate(bx, s.y);
      ctx.rotate(Math.max(-0.5, Math.min(0.8, s.vy * 0.06)));
      ctx.fillStyle = "#22d3ee";
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(5, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(6.5, -4, 2, 0, Math.PI * 2);
      ctx.fill();
      // Wing
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.ellipse(-6, 3, 7, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Big score
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.textAlign = "center";
      ctx.font = "extrabold 40px system-ui, sans-serif";
      if (s.phase === "playing") {
        ctx.fillText(String(s.score), W / 2, 56);
      }

      if (s.phase !== "playing") {
        ctx.fillStyle = "rgba(2,6,23,0.55)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 26px system-ui, sans-serif";
        ctx.fillText(
          s.phase === "idle" ? "Flappy Neon Jet" : "Game Over",
          W / 2,
          H / 2 - 16
        );
        ctx.font = "600 14px system-ui, sans-serif";
        ctx.fillStyle = "#67e8f9";
        ctx.fillText(
          s.phase === "idle"
            ? "Tap / Click / Space to Fly"
            : `Score: ${s.score} • Tap or Space to Retry`,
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
      stats={[{ label: "Score", value: score, highlight: true }]}
      best={best}
      onReset={() => {
        stateRef.current.phase = "idle";
        flap();
      }}
      resetLabel="Play"
      muted={muted}
      onToggleMute={toggleMute}
      hint="Tap anywhere on the canvas or press Space / ↑ to boost through the glowing gates."
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onClick={flap}
        className="w-full max-w-[380px] cursor-pointer touch-none rounded-2xl border border-cyan-500/30 shadow-lg"
      />
    </GameFrame>
  );
}
