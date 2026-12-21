"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const W = 420;
const H = 500;
const LANE_X = [105, 210, 315];

interface Entity {
  lane: 0 | 1 | 2;
  y: number;
  kind: "barrier" | "gem" | "cone";
  hit: boolean;
}

export default function LaneDashGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { best, submitScore } = useHighScore("lane-dash");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [score, setScore] = useState(0);
  const [gems, setGems] = useState(0);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const ref = useRef({
    phase: "idle" as "idle" | "playing" | "over",
    lane: 1 as 0 | 1 | 2,
    px: LANE_X[1],
    jumpTicks: 0,
    speed: 4.8,
    score: 0,
    gems: 0,
    tick: 0,
    entities: [] as Entity[],
  });

  const start = useCallback(() => {
    ref.current = {
      phase: "playing",
      lane: 1,
      px: LANE_X[1],
      jumpTicks: 0,
      speed: 4.8,
      score: 0,
      gems: 0,
      tick: 0,
      entities: [],
    };
    setScore(0);
    setGems(0);
    sfxRef.current.jump();
  }, []);

  const shiftLane = useCallback((dir: -1 | 1) => {
    const s = ref.current;
    if (s.phase !== "playing") return;
    s.lane = Math.max(0, Math.min(2, s.lane + dir)) as 0 | 1 | 2;
    sfxRef.current.click();
  }, []);

  const jump = useCallback(() => {
    const s = ref.current;
    if (s.phase !== "playing") {
      start();
      return;
    }
    if (s.jumpTicks <= 0) {
      s.jumpTicks = 30;
      sfxRef.current.jump();
    }
  }, [start]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") {
        e.preventDefault();
        shiftLane(-1);
      } else if (e.key === "ArrowRight" || e.key === "d") {
        e.preventDefault();
        shiftLane(1);
      } else if (e.key === "ArrowUp" || e.key === "w" || e.code === "Space") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shiftLane, jump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      const s = ref.current;
      s.tick++;

      // Road background
      ctx.fillStyle = "#1e1b4b";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(50, 0, W - 100, H);

      // Scrolling lane dividers
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 4;
      ctx.setLineDash([24, 24]);
      ctx.lineDashOffset = -(s.tick * s.speed * 1.1);
      for (const x of [157, 263]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Side glowing rails
      ctx.fillStyle = "#ec4899";
      ctx.fillRect(46, 0, 6, H);
      ctx.fillRect(W - 52, 0, 6, H);

      if (s.phase === "playing") {
        s.speed = Math.min(11.5, 4.8 + s.score / 500);
        s.score += s.speed * 0.08;
        s.px += (LANE_X[s.lane] - s.px) * 0.25;
        if (s.jumpTicks > 0) s.jumpTicks--;

        if (s.tick % Math.max(24, Math.floor(48 - s.speed * 2)) === 0) {
          const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
          const r = Math.random();
          if (r < 0.42) {
            s.entities.push({ lane, y: -30, kind: "gem", hit: false });
          } else if (r < 0.72) {
            s.entities.push({ lane, y: -30, kind: "cone", hit: false });
          } else {
            s.entities.push({ lane, y: -30, kind: "barrier", hit: false });
          }
        }

        const py = 408;
        for (const e of s.entities) {
          e.y += s.speed;
          if (!e.hit && e.lane === s.lane && Math.abs(e.y - py) < 30) {
            if (e.kind === "gem") {
              e.hit = true;
              s.gems++;
              s.score += 20;
              sfxRef.current.coin();
            } else if (e.kind === "cone" && s.jumpTicks > 0) {
              // Cleared cone with jump!
            } else {
              s.phase = "over";
              const finalScore = Math.floor(s.score);
              setScore(finalScore);
              setGems(s.gems);
              submitScore(finalScore);
              sfxRef.current.fail();
            }
          }
        }
        s.entities = s.entities.filter((e) => !e.hit && e.y < H + 40);

        if (s.tick % 6 === 0) {
          setScore(Math.floor(s.score));
          setGems(s.gems);
        }
      }

      // Draw Entities
      for (const e of s.entities) {
        const ex = LANE_X[e.lane];
        if (e.kind === "gem") {
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.moveTo(ex, e.y - 12);
          ctx.lineTo(ex + 11, e.y);
          ctx.lineTo(ex, e.y + 12);
          ctx.lineTo(ex - 11, e.y);
          ctx.closePath();
          ctx.fill();
        } else if (e.kind === "cone") {
          ctx.fillStyle = "#f97316";
          ctx.fillRect(ex - 26, e.y - 8, 52, 16);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(ex - 22, e.y - 3, 44, 6);
        } else {
          ctx.fillStyle = "#f43f5e";
          ctx.beginPath();
          ctx.roundRect(ex - 30, e.y - 22, 60, 44, 8);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.textAlign = "center";
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.fillText("WALL", ex, e.y + 4);
        }
      }

      // Draw Runner character
      const jumpScale = s.jumpTicks > 0 ? 1 + Math.sin((s.jumpTicks / 30) * Math.PI) * 0.35 : 1;
      ctx.save();
      ctx.translate(s.px, 408);
      ctx.scale(jumpScale, jumpScale);
      ctx.fillStyle = s.jumpTicks > 0 ? "#4ade80" : "#22d3ee";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Eyes
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-6, -4, 3.5, 0, Math.PI * 2);
      ctx.arc(6, -4, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (s.phase !== "playing") {
        ctx.fillStyle = "rgba(2,6,23,0.6)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.font = "bold 26px system-ui, sans-serif";
        ctx.fillText(
          s.phase === "idle" ? "Candy Lane Dash" : "Bonked! Game Over",
          W / 2,
          H / 2 - 14
        );
        ctx.font = "600 13px system-ui, sans-serif";
        ctx.fillStyle = "#67e8f9";
        ctx.fillText(
          "← / → to Switch Lanes • Space / ↑ to Jump Low Barriers",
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
        { label: "Gems", value: gems },
      ]}
      best={best}
      onReset={start}
      resetLabel="Start Run"
      muted={muted}
      onToggleMute={toggleMute}
      hint="Inspired by 3-lane arcade runners: Switch lanes with ← / → (or swipe), jump over orange barriers with ↑ / Space, and dodge red walls!"
    >
      <div className="flex w-full max-w-[400px] flex-col items-center gap-3">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onClick={() => {
            if (ref.current.phase !== "playing") start();
            else jump();
          }}
          onTouchStart={(e) => {
            touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            const st = touchRef.current;
            if (!st) return;
            const dx = e.changedTouches[0].clientX - st.x;
            const dy = e.changedTouches[0].clientY - st.y;
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 20) {
              shiftLane(dx > 0 ? 1 : -1);
            } else if (dy < -20) {
              jump();
            }
          }}
          className="w-full cursor-pointer touch-none rounded-2xl border border-pink-500/30 shadow-lg"
        />
        <div className="grid w-full grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => shiftLane(-1)}
            className="rounded-xl bg-slate-800 py-2.5 text-xs font-bold text-white"
          >
            ◀ Left
          </button>
          <button
            type="button"
            onClick={jump}
            className="rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950"
          >
            ▲ Jump
          </button>
          <button
            type="button"
            onClick={() => shiftLane(1)}
            className="rounded-xl bg-slate-800 py-2.5 text-xs font-bold text-white"
          >
            Right ▶
          </button>
        </div>
      </div>
    </GameFrame>
  );
}
