"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const W = 640;
const H = 340;
const TRACK_LEN = 3800;

function groundY(x: number): number {
  return (
    248 +
    Math.sin(x * 0.008) * 34 +
    Math.sin(x * 0.019) * 18 +
    Math.cos(x * 0.004) * 20
  );
}

export default function StuntBikeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { best, submitScore } = useHighScore("stunt-bike");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [score, setScore] = useState(0);
  const [flips, setFlips] = useState(0);
  const [progress, setProgress] = useState(0);

  const keysRef = useRef({ gas: false, brake: false, left: false, right: false });

  const ref = useRef({
    phase: "idle" as "idle" | "playing" | "won" | "crashed",
    x: 60,
    y: groundY(60) - 18,
    vx: 0,
    vy: 0,
    angle: 0,
    angVel: 0,
    grounded: true,
    rotAccum: 0,
    flips: 0,
    score: 0,
    tick: 0,
  });

  const reset = useCallback(() => {
    ref.current = {
      phase: "playing",
      x: 60,
      y: groundY(60) - 18,
      vx: 0,
      vy: 0,
      angle: 0,
      angVel: 0,
      grounded: true,
      rotAccum: 0,
      flips: 0,
      score: 0,
      tick: 0,
    };
    setScore(0);
    setFlips(0);
    setProgress(0);
    sfxRef.current.click();
  }, []);

  useEffect(() => {
    const setK = (e: KeyboardEvent, val: boolean) => {
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") {
        if (val) e.preventDefault();
        keysRef.current.gas = val;
      } else if (k === "arrowdown" || k === "s") {
        if (val) e.preventDefault();
        keysRef.current.brake = val;
      } else if (k === "arrowleft" || k === "a") {
        if (val) e.preventDefault();
        keysRef.current.left = val;
      } else if (k === "arrowright" || k === "d") {
        if (val) e.preventDefault();
        keysRef.current.right = val;
      } else if (e.code === "Space" && val && ref.current.phase !== "playing") {
        e.preventDefault();
        reset();
      }
    };
    const down = (e: KeyboardEvent) => setK(e, true);
    const up = (e: KeyboardEvent) => setK(e, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [reset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      const s = ref.current;
      s.tick++;

      if (s.phase === "playing") {
        const k = keysRef.current;
        if (k.gas) s.vx = Math.min(9.5, s.vx + (s.grounded ? 0.22 : 0.05));
        if (k.brake) s.vx = Math.max(-2.5, s.vx - 0.16);
        if (!k.gas && !k.brake) s.vx *= s.grounded ? 0.985 : 0.996;

        // Air tilt & flips
        if (k.left) s.angVel -= s.grounded ? 0.008 : 0.014;
        if (k.right) s.angVel += s.grounded ? 0.008 : 0.014;
        s.angVel *= 0.88;

        s.vy += 0.34; // gravity
        s.x += s.vx;
        s.y += s.vy;
        s.x = Math.max(20, s.x);

        const gY = groundY(s.x) - 18;
        const slope = Math.atan2(
          groundY(s.x + 8) - groundY(s.x - 8),
          16
        );

        if (s.y >= gY) {
          // Check landing angle for crash
          let diff = s.angle - slope;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;

          if (!s.grounded && Math.abs(diff) > 1.75) {
            s.phase = "crashed";
            submitScore(Math.floor(s.score));
            sfxRef.current.fail();
          } else {
            s.y = gY;
            if (s.vy > 2 && slope < -0.15) s.vy = -s.vy * 0.2;
            else s.vy = Math.sin(slope) * s.vx;
            s.angle += (slope - s.angle) * 0.3;
            s.grounded = true;
            s.rotAccum = 0;
          }
        } else {
          s.grounded = false;
          s.angle += s.angVel;
          s.rotAccum += s.angVel;
          if (Math.abs(s.rotAccum) >= Math.PI * 1.85) {
            s.flips++;
            s.score += 250;
            s.rotAccum = 0;
            setFlips(s.flips);
            setScore(Math.floor(s.score));
            submitScore(Math.floor(s.score));
            sfxRef.current.coin();
          }
        }

        s.score = Math.max(s.score, s.x / 4 + s.flips * 250);
        if (s.tick % 5 === 0) {
          setScore(Math.floor(s.score));
          setProgress(Math.min(100, Math.round((s.x / TRACK_LEN) * 100)));
        }

        if (s.x >= TRACK_LEN) {
          s.phase = "won";
          s.score += 500;
          setScore(Math.floor(s.score));
          submitScore(Math.floor(s.score));
          sfxRef.current.win();
        }
      }

      // Camera offset
      const camX = Math.max(0, s.x - 180);

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#0c1222");
      sky.addColorStop(1, "#1e293b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Terrain
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let sx = 0; sx <= W; sx += 8) {
        ctx.lineTo(sx, groundY(sx + camX));
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let sx = 0; sx <= W; sx += 8) {
        const y = groundY(sx + camX);
        if (sx === 0) ctx.moveTo(sx, y);
        else ctx.lineTo(sx, y);
      }
      ctx.stroke();

      // Finish line flag
      const fx = TRACK_LEN - camX;
      if (fx > -20 && fx < W + 20) {
        const fy = groundY(TRACK_LEN);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(fx, fy - 76, 5, 76);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(fx + 5, fy - 74, 34, 22);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.fillText("END", fx + 10, fy - 59);
      }

      // Draw Stunt Bike
      ctx.save();
      ctx.translate(s.x - camX, s.y);
      ctx.rotate(s.angle);

      // Wheels
      ctx.strokeStyle = "#0f172a";
      ctx.fillStyle = "#334155";
      ctx.lineWidth = 4;
      for (const wx of [-17, 17]) {
        ctx.beginPath();
        ctx.arc(wx, 8, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Frame
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-17, 8);
      ctx.lineTo(-4, -4);
      ctx.lineTo(14, -2);
      ctx.lineTo(17, 8);
      ctx.stroke();

      // Rider
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(-7, -20, 12, 16);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(1, -26, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (s.phase !== "playing") {
        ctx.fillStyle = "rgba(2,6,23,0.6)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.font = "bold 26px system-ui, sans-serif";
        ctx.fillText(
          s.phase === "idle"
            ? "Stunt Moto X"
            : s.phase === "won"
            ? "Course Cleared! 🏆"
            : "Wipeout! Try Again",
          W / 2,
          H / 2 - 14
        );
        ctx.font = "600 13px system-ui, sans-serif";
        ctx.fillStyle = "#67e8f9";
        ctx.fillText(
          "↑/W Gas • ↓/S Brake • ←/→ Tilt & Flip in Mid-Air • Space to Ride",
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
        { label: "Flips", value: flips },
        { label: "Track", value: `${progress}%` },
      ]}
      best={best}
      onReset={reset}
      resetLabel="Ride!"
      muted={muted}
      onToggleMute={toggleMute}
      hint="Inspired by stunt dirt-bike physics games: Accelerate with ↑ / W, lean back/forward with ← / → to land flips without wiping out!"
    >
      <div className="flex w-full max-w-[640px] flex-col items-center gap-3">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onClick={() => {
            if (ref.current.phase !== "playing") reset();
          }}
          className="w-full cursor-pointer rounded-2xl border border-emerald-500/30 shadow-lg"
        />
        <div className="grid w-full max-w-sm grid-cols-4 gap-2 sm:hidden">
          <button
            type="button"
            onTouchStart={() => (keysRef.current.left = true)}
            onTouchEnd={() => (keysRef.current.left = false)}
            className="rounded-xl bg-slate-800 py-3 text-xs font-bold text-white"
          >
            ↺ Flip
          </button>
          <button
            type="button"
            onTouchStart={() => (keysRef.current.right = true)}
            onTouchEnd={() => (keysRef.current.right = false)}
            className="rounded-xl bg-slate-800 py-3 text-xs font-bold text-white"
          >
            ↻ Lean
          </button>
          <button
            type="button"
            onTouchStart={() => (keysRef.current.brake = true)}
            onTouchEnd={() => (keysRef.current.brake = false)}
            className="rounded-xl bg-rose-500 py-3 text-xs font-bold text-white"
          >
            Brake
          </button>
          <button
            type="button"
            onTouchStart={() => (keysRef.current.gas = true)}
            onTouchEnd={() => (keysRef.current.gas = false)}
            className="rounded-xl bg-emerald-500 py-3 text-xs font-bold text-slate-950"
          >
            Gas
          </button>
        </div>
      </div>
    </GameFrame>
  );
}
