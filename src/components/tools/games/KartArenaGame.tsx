"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const W = 640;
const H = 400;

interface Kart {
  x: number;
  y: number;
  angle: number;
  speed: number;
  hp: number;
  color: string;
  isPlayer: boolean;
  fireCd: number;
  boost: number;
  shield: number;
  name: string;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  owner: number;
  life: number;
}

interface Crate {
  x: number;
  y: number;
  kind: "rocket" | "shield" | "boost";
  active: boolean;
  respawn: number;
}

function makeKarts(): Kart[] {
  return [
    { x: 120, y: 200, angle: 0, speed: 0, hp: 100, color: "#22d3ee", isPlayer: true, fireCd: 0, boost: 0, shield: 0, name: "YOU" },
    { x: 520, y: 110, angle: Math.PI, speed: 2.3, hp: 100, color: "#f43f5e", isPlayer: false, fireCd: 40, boost: 0, shield: 0, name: "BLAZE" },
    { x: 520, y: 290, angle: Math.PI, speed: 2.1, hp: 100, color: "#facc15", isPlayer: false, fireCd: 60, boost: 0, shield: 0, name: "VOLT" },
    { x: 320, y: 80, angle: Math.PI / 2, speed: 2.2, hp: 100, color: "#a855f7", isPlayer: false, fireCd: 50, boost: 0, shield: 0, name: "NOVA" },
  ];
}

function makeCrates(): Crate[] {
  return [
    { x: 220, y: 110, kind: "boost", active: true, respawn: 0 },
    { x: 420, y: 290, kind: "shield", active: true, respawn: 0 },
    { x: 320, y: 200, kind: "rocket", active: true, respawn: 0 },
    { x: 220, y: 290, kind: "rocket", active: true, respawn: 0 },
    { x: 420, y: 110, kind: "boost", active: true, respawn: 0 },
  ];
}

export default function KartArenaGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { best, submitScore } = useHighScore("kart-arena");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [kills, setKills] = useState(0);
  const [hp, setHp] = useState(100);
  const [timeLeft, setTimeLeft] = useState(60);

  const keysRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    fire: false,
  });

  const stateRef = useRef({
    phase: "idle" as "idle" | "playing" | "over",
    karts: makeKarts(),
    bullets: [] as Bullet[],
    crates: makeCrates(),
    kills: 0,
    ticks: 0,
    timeLeft: 60,
  });

  const start = useCallback(() => {
    stateRef.current = {
      phase: "playing",
      karts: makeKarts(),
      bullets: [],
      crates: makeCrates(),
      kills: 0,
      ticks: 0,
      timeLeft: 60,
    };
    setKills(0);
    setHp(100);
    setTimeLeft(60);
    sfxRef.current.win();
  }, []);

  useEffect(() => {
    const setKey = (e: KeyboardEvent, val: boolean) => {
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") {
        if (val) e.preventDefault();
        keysRef.current.up = val;
      } else if (k === "arrowdown" || k === "s") {
        if (val) e.preventDefault();
        keysRef.current.down = val;
      } else if (k === "arrowleft" || k === "a") {
        if (val) e.preventDefault();
        keysRef.current.left = val;
      } else if (k === "arrowright" || k === "d") {
        if (val) e.preventDefault();
        keysRef.current.right = val;
      } else if (e.code === "Space") {
        if (val) e.preventDefault();
        keysRef.current.fire = val;
        if (val && stateRef.current.phase !== "playing") start();
      }
    };
    const down = (e: KeyboardEvent) => setKey(e, true);
    const up = (e: KeyboardEvent) => setKey(e, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [start]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      const s = stateRef.current;

      // Arena background
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, W, H);

      // Track rings & grid
      ctx.strokeStyle = "rgba(34,211,238,0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Arena border
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, W - 20, H - 20);

      // Center obstacle pillars
      const pillars = [
        { x: 185, y: 185, w: 34, h: 34 },
        { x: 421, y: 185, w: 34, h: 34 },
      ];
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      for (const p of pillars) {
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }

      if (s.phase === "playing") {
        s.ticks++;
        if (s.ticks % 60 === 0) {
          s.timeLeft = Math.max(0, s.timeLeft - 1);
          setTimeLeft(s.timeLeft);
          if (s.timeLeft === 0) {
            s.phase = "over";
            submitScore(s.kills);
            sfxRef.current.win();
          }
        }

        // Crate respawn
        for (const c of s.crates) {
          if (!c.active) {
            c.respawn--;
            if (c.respawn <= 0) c.active = true;
          }
        }

        // Update karts
        s.karts.forEach((k, idx) => {
          if (k.fireCd > 0) k.fireCd--;
          if (k.boost > 0) k.boost--;
          if (k.shield > 0) k.shield--;

          const maxSpd = k.boost > 0 ? 5.2 : 3.4;

          if (k.isPlayer) {
            const keys = keysRef.current;
            if (keys.left) k.angle -= 0.068;
            if (keys.right) k.angle += 0.068;
            if (keys.up) k.speed = Math.min(maxSpd, k.speed + 0.16);
            else if (keys.down) k.speed = Math.max(-1.8, k.speed - 0.14);
            else k.speed *= 0.94;

            if (keys.fire && k.fireCd <= 0) {
              s.bullets.push({
                x: k.x + Math.cos(k.angle) * 20,
                y: k.y + Math.sin(k.angle) * 20,
                vx: Math.cos(k.angle) * 8.2,
                vy: Math.sin(k.angle) * 8.2,
                owner: idx,
                life: 70,
              });
              k.fireCd = k.boost > 0 ? 11 : 18;
              sfxRef.current.hit();
            }
          } else {
            // AI steers toward player or nearest crate
            const target = s.karts[0];
            const desired = Math.atan2(target.y - k.y, target.x - k.x);
            let diff = desired - k.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            k.angle += Math.max(-0.045, Math.min(0.045, diff));
            const dist = Math.hypot(target.x - k.x, target.y - k.y);
            k.speed = dist > 110 ? 2.15 : 1.1;
            if (Math.abs(diff) < 0.35 && dist < 340 && k.fireCd <= 0) {
              s.bullets.push({
                x: k.x + Math.cos(k.angle) * 18,
                y: k.y + Math.sin(k.angle) * 18,
                vx: Math.cos(k.angle) * 5.8,
                vy: Math.sin(k.angle) * 5.8,
                owner: idx,
                life: 75,
              });
              k.fireCd = 68 + Math.floor(Math.random() * 35);
            }
          }

          k.x += Math.cos(k.angle) * k.speed;
          k.y += Math.sin(k.angle) * k.speed;
          k.x = Math.max(26, Math.min(W - 26, k.x));
          k.y = Math.max(26, Math.min(H - 26, k.y));

          // Crate pickups
          for (const c of s.crates) {
            if (!c.active) continue;
            if (Math.hypot(k.x - c.x, k.y - c.y) < 24) {
              c.active = false;
              c.respawn = 260;
              if (c.kind === "boost") k.boost = 240;
              if (c.kind === "shield") k.shield = 280;
              if (c.kind === "rocket") {
                k.hp = Math.min(100, k.hp + 25);
                if (k.isPlayer) setHp(k.hp);
              }
              if (k.isPlayer) sfxRef.current.coin();
            }
          }
        });

        // Bullets update & hit check
        for (const b of s.bullets) {
          b.x += b.vx;
          b.y += b.vy;
          b.life--;
          if (b.x < 12 || b.x > W - 12 || b.y < 12 || b.y > H - 12) b.life = 0;

          s.karts.forEach((k, idx) => {
            if (b.life <= 0 || idx === b.owner) return;
            if (Math.hypot(b.x - k.x, b.y - k.y) < 18) {
              b.life = 0;
              if (k.shield > 0) {
                k.shield = 0;
                return;
              }
              k.hp -= k.isPlayer ? 14 : 34;
              if (k.isPlayer) {
                setHp(Math.max(0, k.hp));
                sfxRef.current.fail();
                if (k.hp <= 0) {
                  k.hp = 100;
                  k.x = 60 + Math.random() * 140;
                  k.y = 60 + Math.random() * 280;
                  k.shield = 90;
                  setHp(100);
                }
              } else if (k.hp <= 0) {
                if (b.owner === 0) {
                  s.kills++;
                  setKills(s.kills);
                  submitScore(s.kills);
                  sfxRef.current.win();
                }
                k.hp = 100;
                k.x = Math.random() < 0.5 ? 580 : 60;
                k.y = 50 + Math.random() * 300;
                k.shield = 60;
              }
            }
          });
        }
        s.bullets = s.bullets.filter((b) => b.life > 0);
      }

      // Draw Crates
      for (const c of s.crates) {
        if (!c.active) continue;
        ctx.fillStyle =
          c.kind === "boost"
            ? "#facc15"
            : c.kind === "shield"
            ? "#38bdf8"
            : "#f43f5e";
        ctx.beginPath();
        ctx.roundRect(c.x - 10, c.y - 10, 20, 20, 5);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.fillText(
          c.kind === "boost" ? "⚡" : c.kind === "shield" ? "🛡" : "+",
          c.x,
          c.y + 4
        );
      }

      // Draw Bullets
      for (const b of s.bullets) {
        ctx.fillStyle = b.owner === 0 ? "#22d3ee" : "#fb7185";
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Karts
      for (const k of s.karts) {
        ctx.save();
        ctx.translate(k.x, k.y);
        ctx.rotate(k.angle);

        if (k.shield > 0) {
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Wheels
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-13, -13, 9, 5);
        ctx.fillRect(4, -13, 9, 5);
        ctx.fillRect(-13, 8, 9, 5);
        ctx.fillRect(4, 8, 9, 5);

        // Kart body
        ctx.fillStyle = k.color;
        ctx.shadowColor = k.color;
        ctx.shadowBlur = k.isPlayer ? 12 : 6;
        ctx.beginPath();
        ctx.roundRect(-14, -10, 28, 20, 6);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Cockpit & nose cannon
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(-2, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(10, -2, 8, 4);
        ctx.restore();

        // HP bar
        ctx.fillStyle = "rgba(15,23,42,0.8)";
        ctx.fillRect(k.x - 16, k.y - 24, 32, 4);
        ctx.fillStyle = k.hp > 40 ? "#4ade80" : "#f43f5e";
        ctx.fillRect(k.x - 16, k.y - 24, 32 * Math.max(0, k.hp / 100), 4);
      }

      if (s.phase !== "playing") {
        ctx.fillStyle = "rgba(2,6,23,0.65)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "bold 28px system-ui, sans-serif";
        ctx.fillText(
          s.phase === "idle" ? "Turbo Kart Arena" : `Time Up! ${s.kills} KOs`,
          W / 2,
          H / 2 - 14
        );
        ctx.font = "600 14px system-ui, sans-serif";
        ctx.fillStyle = "#67e8f9";
        ctx.fillText(
          "WASD / Arrows to Drive • Space to Fire Rockets • Click to Start",
          W / 2,
          H / 2 + 18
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
        { label: "KOs", value: kills, highlight: true },
        { label: "Armor", value: `${hp}%` },
        { label: "Time", value: `${timeLeft}s` },
      ]}
      best={best}
      bestLabel="Best KOs"
      onReset={start}
      resetLabel="Start Battle"
      muted={muted}
      onToggleMute={toggleMute}
      hint="Inspired by kart-battle arenas: Drive with WASD / Arrow keys, fire with Space, grab yellow ⚡ boost, blue 🛡 shield & red + repair crates!"
    >
      <div className="flex w-full max-w-[640px] flex-col items-center gap-3">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onClick={() => {
            if (stateRef.current.phase !== "playing") start();
          }}
          className="w-full cursor-pointer rounded-2xl border border-cyan-500/30 shadow-lg"
        />
        <div className="flex w-full items-center justify-center gap-2 sm:hidden">
          <button
            type="button"
            onTouchStart={() => (keysRef.current.left = true)}
            onTouchEnd={() => (keysRef.current.left = false)}
            className="rounded-xl bg-slate-800 px-4 py-3 text-xs font-bold text-white"
          >
            ◀ Left
          </button>
          <button
            type="button"
            onTouchStart={() => (keysRef.current.up = true)}
            onTouchEnd={() => (keysRef.current.up = false)}
            className="rounded-xl bg-cyan-500 px-5 py-3 text-xs font-bold text-slate-950"
          >
            Gas
          </button>
          <button
            type="button"
            onTouchStart={() => (keysRef.current.fire = true)}
            onTouchEnd={() => (keysRef.current.fire = false)}
            className="rounded-xl bg-rose-500 px-5 py-3 text-xs font-bold text-white"
          >
            Fire
          </button>
          <button
            type="button"
            onTouchStart={() => (keysRef.current.right = true)}
            onTouchEnd={() => (keysRef.current.right = false)}
            className="rounded-xl bg-slate-800 px-4 py-3 text-xs font-bold text-white"
          >
            Right ▶
          </button>
        </div>
      </div>
    </GameFrame>
  );
}
