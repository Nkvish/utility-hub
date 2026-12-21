"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const W = 680;
const H = 280;
const GROUND_Y = 232;
const GRAVITY = 0.72;
const JUMP_V = -12.6;

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "block" | "tall" | "drone";
}

interface Coin {
  x: number;
  y: number;
  collected: boolean;
}

export default function NeonRunnerGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { best, submitScore } = useHighScore("neon-runner");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");

  const stateRef = useRef({
    phase: "idle" as "idle" | "playing" | "over",
    y: GROUND_Y - 38,
    vy: 0,
    jumps: 0,
    ducking: false,
    speed: 6,
    score: 0,
    coins: 0,
    tick: 0,
    nextObs: 75,
    obstacles: [] as Obstacle[],
    coinList: [] as Coin[],
  });

  const startOrJump = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== "playing") {
      s.phase = "playing";
      s.y = GROUND_Y - 38;
      s.vy = 0;
      s.jumps = 0;
      s.ducking = false;
      s.speed = 6;
      s.score = 0;
      s.coins = 0;
      s.tick = 0;
      s.nextObs = 65;
      s.obstacles = [];
      s.coinList = [];
      setScore(0);
      setCoins(0);
      setPhase("playing");
      sfxRef.current.jump();
      return;
    }
    if (s.jumps < 2) {
      s.vy = s.jumps === 0 ? JUMP_V : JUMP_V * 0.88;
      s.jumps++;
      sfxRef.current.jump();
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key === "ArrowUp" || e.key === "w") {
        e.preventDefault();
        startOrJump();
      } else if (e.key === "ArrowDown" || e.key === "s") {
        stateRef.current.ducking = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "s") {
        stateRef.current.ducking = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [startOrJump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      const s = stateRef.current;
      s.tick++;

      // Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#090f24");
      bg.addColorStop(1, "#0f172a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle horizon grid lines
      ctx.strokeStyle = "rgba(34,211,238,0.08)";
      ctx.lineWidth = 1;
      const offset = (s.tick * s.speed * 0.4) % 40;
      for (let x = -offset; x < W; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, GROUND_Y);
        ctx.lineTo(x - 30, H);
        ctx.stroke();
      }

      // Ground line
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(W, GROUND_Y);
      ctx.stroke();

      const ph = s.ducking ? 22 : 38;
      const pw = s.ducking ? 38 : 28;
      const px = 76;

      if (s.phase === "playing") {
        s.speed = Math.min(13.5, 6 + s.score / 450);
        s.score += s.speed * 0.08;
        s.vy += GRAVITY;
        s.y += s.vy;
        const floorY = GROUND_Y - ph;
        if (s.y >= floorY) {
          s.y = floorY;
          s.vy = 0;
          s.jumps = 0;
        }

        s.nextObs--;
        if (s.nextObs <= 0) {
          const r = Math.random();
          if (r < 0.35) {
            s.obstacles.push({
              x: W + 20,
              y: GROUND_Y - 56,
              w: 36,
              h: 22,
              kind: "drone",
            });
          } else if (r < 0.7) {
            s.obstacles.push({
              x: W + 20,
              y: GROUND_Y - 34,
              w: 24,
              h: 34,
              kind: "block",
            });
          } else {
            s.obstacles.push({
              x: W + 20,
              y: GROUND_Y - 50,
              w: 26,
              h: 50,
              kind: "tall",
            });
          }
          if (Math.random() < 0.65) {
            s.coinList.push({
              x: W + 110,
              y: GROUND_Y - 55 - Math.random() * 65,
              collected: false,
            });
          }
          s.nextObs = Math.max(42, Math.floor(88 - s.speed * 3 + Math.random() * 35));
        }

        for (const o of s.obstacles) o.x -= s.speed;
        s.obstacles = s.obstacles.filter((o) => o.x + o.w > -20);

        for (const c of s.coinList) c.x -= s.speed;
        s.coinList = s.coinList.filter((c) => !c.collected && c.x > -20);

        // Coin pickup
        for (const c of s.coinList) {
          const dx = px + pw / 2 - c.x;
          const dy = s.y + ph / 2 - c.y;
          if (Math.hypot(dx, dy) < 26) {
            c.collected = true;
            s.coins += 1;
            s.score += 15;
            sfxRef.current.coin();
          }
        }

        // Obstacle collision
        for (const o of s.obstacles) {
          const pad = 4;
          if (
            px + pw - pad > o.x &&
            px + pad < o.x + o.w &&
            s.y + ph - pad > o.y &&
            s.y + pad < o.y + o.h
          ) {
            s.phase = "over";
            const finalScore = Math.floor(s.score);
            setScore(finalScore);
            setCoins(s.coins);
            setPhase("over");
            submitScore(finalScore);
            sfxRef.current.fail();
            break;
          }
        }

        if (s.tick % 5 === 0) {
          setScore(Math.floor(s.score));
          setCoins(s.coins);
        }
      }

      // Draw Coins
      for (const c of s.coinList) {
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw Obstacles
      for (const o of s.obstacles) {
        ctx.fillStyle = o.kind === "drone" ? "#a855f7" : "#f43f5e";
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(o.x, o.y, o.w, o.h, 6);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw Runner
      ctx.fillStyle = "#22d3ee";
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.roundRect(px, s.y, pw, ph, 8);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Visor
      ctx.fillStyle = "#082f49";
      ctx.fillRect(px + pw - 11, s.y + 7, 8, 5);

      // Overlay text when idle or game over
      if (s.phase !== "playing") {
        ctx.fillStyle = "rgba(2, 6, 23, 0.55)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "bold 24px system-ui, sans-serif";
        ctx.fillText(
          s.phase === "idle" ? "Sky Dash Runner" : "Crashed! Game Over",
          W / 2,
          H / 2 - 14
        );
        ctx.font = "600 14px system-ui, sans-serif";
        ctx.fillStyle = "#67e8f9";
        ctx.fillText(
          s.phase === "idle"
            ? "Tap / Click / Space to Start & Double-Jump"
            : `Score: ${Math.floor(s.score)} • Tap or Space to Retry`,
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
        { label: "Coins", value: coins },
      ]}
      best={best}
      onReset={() => {
        stateRef.current.phase = "idle";
        setPhase("idle");
        startOrJump();
      }}
      resetLabel={phase === "playing" ? "Restart" : "Start Run"}
      muted={muted}
      onToggleMute={toggleMute}
      hint="Press Space / ↑ / Tap to jump (double-jump supported). Hold ↓ / S to duck under drones."
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onClick={startOrJump}
        className="w-full max-w-[680px] cursor-pointer touch-none rounded-2xl border border-cyan-500/30 shadow-lg"
      />
    </GameFrame>
  );
}
