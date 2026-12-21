"use client";

import React, { useEffect, useRef, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const W = 560;
const H = 360;
const GOAL_LEFT = 120;
const GOAL_RIGHT = 440;
const GOAL_TOP = 64;
const GOAL_BOTTOM = 174;
const BALL_START_X = W / 2;
const BALL_START_Y = 304;

export default function PenaltyKickGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { best, submitScore } = useHighScore("penalty-kick");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [goals, setGoals] = useState(0);
  const [shots, setShots] = useState(0);
  const [streak, setStreak] = useState(0);
  const [banner, setBanner] = useState("Click anywhere in the goal to shoot!");

  const ref = useRef({
    aimX: W / 2,
    aimY: 118,
    phase: "aim" as "aim" | "flight" | "result",
    progress: 0,
    targetX: W / 2,
    targetY: 118,
    keeperX: W / 2,
    keeperTargetX: W / 2,
    goals: 0,
    shots: 0,
    streak: 0,
    resultText: "",
    tick: 0,
  });

  const reset = () => {
    const s = ref.current;
    s.phase = "aim";
    s.progress = 0;
    s.keeperX = W / 2;
    s.goals = 0;
    s.shots = 0;
    s.streak = 0;
    s.resultText = "";
    setGoals(0);
    setShots(0);
    setStreak(0);
    setBanner("Click anywhere in the goal to shoot!");
  };

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: W / 2, y: 120 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H,
    };
  };

  const shoot = (clientX: number, clientY: number) => {
    const s = ref.current;
    if (s.phase !== "aim") return;
    const pt = getCanvasPoint(clientX, clientY);
    const tx = Math.max(GOAL_LEFT + 10, Math.min(GOAL_RIGHT - 10, pt.x));
    const ty = Math.max(GOAL_TOP + 10, Math.min(GOAL_BOTTOM - 10, pt.y));

    s.targetX = tx;
    s.targetY = ty;
    // Keeper guesses a zone
    const zones = [GOAL_LEFT + 52, W / 2, GOAL_RIGHT - 52];
    const smartChance = Math.min(0.45, 0.15 + s.goals * 0.03);
    s.keeperTargetX =
      Math.random() < smartChance
        ? tx
        : zones[Math.floor(Math.random() * zones.length)];
    s.phase = "flight";
    s.progress = 0;
    sfxRef.current.jump();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      const s = ref.current;
      s.tick++;

      // Stadium sky & pitch
      const sky = ctx.createLinearGradient(0, 0, 0, GOAL_BOTTOM);
      sky.addColorStop(0, "#0f172a");
      sky.addColorStop(1, "#1e293b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, GOAL_BOTTOM);

      const turf = ctx.createLinearGradient(0, GOAL_BOTTOM, 0, H);
      turf.addColorStop(0, "#15803d");
      turf.addColorStop(1, "#166534");
      ctx.fillStyle = turf;
      ctx.fillRect(0, GOAL_BOTTOM, W, H - GOAL_BOTTOM);

      // Pitch stripes
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      for (let i = 0; i < 6; i += 2) {
        ctx.fillRect(0, GOAL_BOTTOM + i * 32, W, 32);
      }

      // Goal net
      ctx.fillStyle = "rgba(15,23,42,0.5)";
      ctx.fillRect(GOAL_LEFT, GOAL_TOP, GOAL_RIGHT - GOAL_LEFT, GOAL_BOTTOM - GOAL_TOP);
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 1;
      for (let x = GOAL_LEFT; x <= GOAL_RIGHT; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, GOAL_TOP);
        ctx.lineTo(x, GOAL_BOTTOM);
        ctx.stroke();
      }
      for (let y = GOAL_TOP; y <= GOAL_BOTTOM; y += 18) {
        ctx.beginPath();
        ctx.moveTo(GOAL_LEFT, y);
        ctx.lineTo(GOAL_RIGHT, y);
        ctx.stroke();
      }

      // Goal frame
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 6;
      ctx.strokeRect(GOAL_LEFT, GOAL_TOP, GOAL_RIGHT - GOAL_LEFT, GOAL_BOTTOM - GOAL_TOP);

      if (s.phase === "aim") {
        s.keeperX = W / 2 + Math.sin(s.tick * 0.045) * 75;
        // Aim reticle
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.aimX, s.aimY, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s.aimX - 20, s.aimY);
        ctx.lineTo(s.aimX + 20, s.aimY);
        ctx.moveTo(s.aimX, s.aimY - 20);
        ctx.lineTo(s.aimX, s.aimY + 20);
        ctx.stroke();
      } else if (s.phase === "flight") {
        s.progress += 0.055;
        s.keeperX += (s.keeperTargetX - s.keeperX) * 0.16;
        if (s.progress >= 1) {
          s.progress = 1;
          s.shots++;
          const saved =
            Math.abs(s.targetX - s.keeperX) < 38 && s.targetY > GOAL_TOP + 20;
          if (saved) {
            s.streak = 0;
            s.resultText = "SAVED! 🧤";
            setBanner("Keeper saved it! Click goal to shoot again.");
            sfxRef.current.fail();
          } else {
            s.goals++;
            s.streak++;
            s.resultText = "GOAL! ⚽";
            setBanner("GOAL! Awesome shot — aim for the next one!");
            submitScore(s.streak);
            sfxRef.current.win();
          }
          setGoals(s.goals);
          setShots(s.shots);
          setStreak(s.streak);
          s.phase = "result";
          setTimeout(() => {
            if (ref.current.phase === "result") {
              ref.current.phase = "aim";
              ref.current.progress = 0;
            }
          }, 950);
        }
      }

      // Draw Goalkeeper
      const kx = s.keeperX;
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.roundRect(kx - 20, GOAL_BOTTOM - 64, 40, 48, 8);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(kx, GOAL_BOTTOM - 74, 11, 0, Math.PI * 2);
      ctx.fill();
      // Gloves
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(kx - 26, GOAL_BOTTOM - 52, 8, 0, Math.PI * 2);
      ctx.arc(kx + 26, GOAL_BOTTOM - 52, 8, 0, Math.PI * 2);
      ctx.fill();

      // Draw Ball
      const t = s.phase === "aim" ? 0 : s.progress;
      const bx = BALL_START_X + (s.targetX - BALL_START_X) * t;
      const arc = Math.sin(t * Math.PI) * 32;
      const by = BALL_START_Y + (s.targetY - BALL_START_Y) * t - arc;
      const br = 17 - t * 8;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(bx, by + br + 4, br * 0.9, br * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (s.phase === "result") {
        ctx.fillStyle = "rgba(2,6,23,0.45)";
        ctx.fillRect(0, 210, W, 56);
        ctx.fillStyle = s.resultText.startsWith("GOAL") ? "#4ade80" : "#fb7185";
        ctx.textAlign = "center";
        ctx.font = "extrabold 30px system-ui, sans-serif";
        ctx.fillText(s.resultText, W / 2, 248);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [submitScore]);

  return (
    <GameFrame
      stats={[
        { label: "Goals", value: `${goals}/${shots}`, highlight: true },
        { label: "Streak", value: streak },
      ]}
      best={best}
      bestLabel="Best Streak"
      onReset={reset}
      muted={muted}
      onToggleMute={toggleMute}
      hint={banner}
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        onMouseMove={(e) => {
          const pt = getCanvasPoint(e.clientX, e.clientY);
          ref.current.aimX = Math.max(GOAL_LEFT + 8, Math.min(GOAL_RIGHT - 8, pt.x));
          ref.current.aimY = Math.max(GOAL_TOP + 8, Math.min(GOAL_BOTTOM - 8, pt.y));
        }}
        onClick={(e) => shoot(e.clientX, e.clientY)}
        className="w-full max-w-[560px] cursor-crosshair touch-none rounded-2xl border border-emerald-500/30 shadow-lg"
      />
    </GameFrame>
  );
}
