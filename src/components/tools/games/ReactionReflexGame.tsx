"use client";

import React, { useEffect, useRef, useState } from "react";
import { Crosshair, Zap } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

type Mode = "reaction" | "aim";

export default function ReactionReflexGame() {
  const { best: bestMs, submitScore: submitMs } = useHighScore("reaction-ms", true);
  const { best: bestHits, submitScore: submitHits } = useHighScore("aim-hits");
  const { muted, toggleMute, sfx } = useGameSound();

  const [mode, setMode] = useState<Mode>("reaction");

  // Reaction mode state
  const [rPhase, setRPhase] = useState<"idle" | "wait" | "go" | "early" | "result">("idle");
  const [lastMs, setLastMs] = useState<number | null>(null);
  const startRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Aim mode state
  const [aimRunning, setAimRunning] = useState(false);
  const [aimTime, setAimTime] = useState(20);
  const [hits, setHits] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!aimRunning) return;
    const id = setInterval(() => {
      setAimTime((t) => {
        if (t <= 1) {
          setAimRunning(false);
          sfx.win();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [aimRunning, sfx]);

  const startReaction = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRPhase("wait");
    setLastMs(null);
    const delay = 1400 + Math.random() * 2600;
    timerRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setRPhase("go");
      sfx.coin();
    }, delay);
  };

  const handleReactionTap = () => {
    if (rPhase === "idle" || rPhase === "result" || rPhase === "early") {
      startReaction();
      return;
    }
    if (rPhase === "wait") {
      if (timerRef.current) clearTimeout(timerRef.current);
      setRPhase("early");
      sfx.fail();
      return;
    }
    if (rPhase === "go") {
      const ms = Math.round(performance.now() - startRef.current);
      setLastMs(ms);
      setRPhase("result");
      submitMs(ms);
      sfx.score();
    }
  };

  const moveTarget = () => {
    setTargetPos({
      x: 12 + Math.random() * 76,
      y: 14 + Math.random() * 72,
    });
  };

  const startAim = () => {
    setHits(0);
    setAimTime(20);
    setAimRunning(true);
    moveTarget();
  };

  const hitTarget = () => {
    if (!aimRunning) return;
    setHits((h) => {
      const next = h + 1;
      submitHits(next);
      return next;
    });
    moveTarget();
    sfx.click();
  };

  const reset = () => {
    if (mode === "reaction") {
      if (timerRef.current) clearTimeout(timerRef.current);
      setRPhase("idle");
      setLastMs(null);
    } else {
      startAim();
    }
  };

  return (
    <GameFrame
      stats={
        mode === "reaction"
          ? [
              { label: "Last Time", value: lastMs ? `${lastMs} ms` : "—", highlight: true },
              {
                label: "Rating",
                value:
                  lastMs === null
                    ? "—"
                    : lastMs < 200
                    ? "Pro"
                    : lastMs < 280
                    ? "Fast"
                    : lastMs < 380
                    ? "Average"
                    : "Warming Up",
              },
            ]
          : [
              { label: "Hits", value: hits, highlight: true },
              { label: "Time", value: `${aimTime}s` },
            ]
      }
      best={mode === "reaction" ? (bestMs > 0 ? `${bestMs} ms` : "—") : bestHits}
      bestLabel={mode === "reaction" ? "Fastest" : "Best Hits"}
      onReset={reset}
      resetLabel={mode === "reaction" ? "Reset" : "Start 20s"}
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode("reaction")}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
              mode === "reaction"
                ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <Zap className="h-3.5 w-3.5" /> Reflex
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("aim");
              setAimRunning(false);
              setAimTime(20);
            }}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
              mode === "aim"
                ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" /> Aim Grid
          </button>
        </div>
      }
      hint={
        mode === "reaction"
          ? "Wait until the box turns bright GREEN, then click/tap as fast as you can."
          : "Hit as many glowing targets as you can in 20 seconds!"
      }
    >
      {mode === "reaction" ? (
        <button
          type="button"
          onClick={handleReactionTap}
          className={`flex h-64 w-full max-w-xl select-none flex-col items-center justify-center gap-2 rounded-2xl p-6 text-white shadow-lg transition-colors ${
            rPhase === "wait"
              ? "bg-rose-600"
              : rPhase === "go"
              ? "bg-emerald-500"
              : rPhase === "early"
              ? "bg-amber-500"
              : "bg-gradient-to-br from-brand-600 to-cyan-600"
          }`}
        >
          <span className="text-3xl font-extrabold">
            {rPhase === "idle" && "Tap to Start"}
            {rPhase === "wait" && "Wait for Green..."}
            {rPhase === "go" && "CLICK NOW!"}
            {rPhase === "early" && "Too Early!"}
            {rPhase === "result" && `${lastMs} ms`}
          </span>
          <span className="text-sm font-medium opacity-90">
            {rPhase === "result" || rPhase === "early"
              ? "Tap to try again"
              : rPhase === "idle"
              ? "Test your visual reaction speed"
              : ""}
          </span>
        </button>
      ) : (
        <div className="relative h-72 w-full max-w-xl overflow-hidden rounded-2xl border border-cyan-500/25 bg-slate-950 shadow-lg">
          {aimRunning ? (
            <button
              type="button"
              onClick={hitTarget}
              style={{
                left: `${targetPos.x}%`,
                top: `${targetPos.y}%`,
              }}
              className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_24px_#22d3ee] transition-transform active:scale-90"
              aria-label="Target"
            >
              <Crosshair className="h-6 w-6" />
            </button>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-white">
              <h3 className="text-xl font-extrabold">
                {aimTime === 0 ? `Time's Up! ${hits} Hits` : "20s Aim Trainer"}
              </h3>
              <button
                type="button"
                onClick={startAim}
                className="rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                {aimTime === 0 ? "Play Again" : "Start Challenge"}
              </button>
            </div>
          )}
        </div>
      )}
    </GameFrame>
  );
}
