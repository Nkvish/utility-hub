"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Delete } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const WORDS = [
  "APPLE", "BRAVE", "CHAIR", "DREAM", "EARTH", "FLAME", "GLASS", "HEART",
  "IMAGE", "JUICE", "KNIFE", "LIGHT", "MAGIC", "NIGHT", "OCEAN", "PLANT",
  "QUICK", "RIVER", "SMART", "TABLE", "ULTRA", "VOICE", "WATER", "YOUTH",
  "ZEBRA", "CLOUD", "SPARK", "TRACK", "PIXEL", "BOARD", "POWER", "MUSIC",
  "SOLAR", "CRISP", "FRESH", "GLIDE", "HAPPY", "INDEX", "JOKER", "LASER",
  "MODEL", "NOVEL", "ORBIT", "PRIZE", "QUEST", "RADIO", "SCALE", "TOWER",
  "UNITY", "VALUE", "WORLD", "BLEND", "CRAFT", "FOCUS", "GRAIN", "HONEY",
  "INPUT", "JOINT", "LAYER", "MATCH", "NORTH", "OFFER", "PULSE", "QUIET",
  "ROUND", "SCORE", "SHIFT", "TIMER", "URBAN", "VIVID", "WATCH", "ALERT",
  "BOOST", "CLEAN", "DRIVE", "EVENT", "FRAME", "GUARD", "HOUSE", "IDEAS",
  "LEVEL", "METAL", "NOTES", "PRESS", "READY", "SHINE", "TOUCH", "WRITE",
  "BRAIN", "CHESS", "DANCE", "ELITE", "FAITH", "GIANT", "LEARN", "MONEY",
];

const MAX_ROWS = 6;
const KB_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACK"],
];

type LetterState = "correct" | "present" | "absent";

function scoreGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(5).fill("absent");
  const targetArr = target.split("");
  const used = Array(5).fill(false);

  for (let i = 0; i < 5; i++) {
    if (guess[i] === targetArr[i]) {
      result[i] = "correct";
      used[i] = true;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === "correct") continue;
    const found = targetArr.findIndex((ch, idx) => ch === guess[i] && !used[idx]);
    if (found >= 0) {
      result[i] = "present";
      used[found] = true;
    }
  }
  return result;
}

function pickWord(): string {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}

export default function WordGuessGame() {
  const { best, submitScore } = useHighScore("word-guess-streak");
  const { muted, toggleMute, sfx } = useGameSound();

  const [target, setTarget] = useState<string>(() => pickWord());
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [streak, setStreak] = useState(0);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [message, setMessage] = useState("");

  const keyStates: Record<string, LetterState> = {};
  for (const g of guesses) {
    const res = scoreGuess(g, target);
    for (let i = 0; i < 5; i++) {
      const ch = g[i];
      const prev = keyStates[ch];
      if (res[i] === "correct") keyStates[ch] = "correct";
      else if (res[i] === "present" && prev !== "correct")
        keyStates[ch] = "present";
      else if (!prev) keyStates[ch] = "absent";
    }
  }

  const handleKey = useCallback(
    (key: string) => {
      if (status !== "playing") return;
      if (key === "BACK") {
        setCurrent((c) => c.slice(0, -1));
        setMessage("");
        return;
      }
      if (key === "ENTER") {
        if (current.length !== 5) {
          setMessage("Enter 5 letters first");
          sfx.hit();
          return;
        }
        const nextGuesses = [...guesses, current];
        setGuesses(nextGuesses);
        setCurrent("");
        setMessage("");
        if (current === target) {
          setStatus("won");
          const nextStreak = streak + 1;
          setStreak(nextStreak);
          submitScore(nextStreak);
          sfx.win();
        } else if (nextGuesses.length >= MAX_ROWS) {
          setStatus("lost");
          setStreak(0);
          sfx.fail();
        } else {
          sfx.click();
        }
        return;
      }
      if (/^[A-Z]$/.test(key) && current.length < 5) {
        setCurrent((c) => c + key);
        setMessage("");
      }
    },
    [status, current, guesses, target, streak, submitScore, sfx]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Backspace") handleKey("BACK");
      else if (e.key === "Enter") handleKey("ENTER");
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleKey]);

  const reset = () => {
    setTarget(pickWord());
    setGuesses([]);
    setCurrent("");
    setStatus("playing");
    setMessage("");
  };

  const tileColor = (state?: LetterState) => {
    if (state === "correct")
      return "bg-emerald-500 border-emerald-500 text-white";
    if (state === "present") return "bg-amber-500 border-amber-500 text-white";
    if (state === "absent")
      return "bg-slate-500 border-slate-500 text-white dark:bg-slate-700 dark:border-slate-700";
    return "border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white";
  };

  return (
    <GameFrame
      stats={[
        { label: "Attempts", value: `${guesses.length}/${MAX_ROWS}`, highlight: true },
        { label: "Streak", value: streak },
      ]}
      best={best}
      bestLabel="Best Streak"
      onReset={reset}
      resetLabel="New Word"
      muted={muted}
      onToggleMute={toggleMute}
      hint="Guess the 5-letter word in 6 tries. Green = exact spot, Yellow = wrong spot."
    >
      <div className="flex w-full max-w-[460px] flex-col items-center gap-4">
        {/* Board */}
        <div className="grid grid-rows-6 gap-2">
          {Array.from({ length: MAX_ROWS }, (_, r) => {
            const guess = guesses[r];
            const isActive = r === guesses.length && status === "playing";
            const states = guess ? scoreGuess(guess, target) : null;
            return (
              <div key={r} className="grid grid-cols-5 gap-2">
                {Array.from({ length: 5 }, (_, c) => {
                  const ch = guess
                    ? guess[c]
                    : isActive
                    ? current[c] ?? ""
                    : "";
                  return (
                    <div
                      key={c}
                      className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 text-xl font-extrabold uppercase transition sm:h-14 sm:w-14 ${tileColor(
                        states ? states[c] : undefined
                      )}`}
                    >
                      {ch}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {message && (
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            {message}
          </p>
        )}

        {status !== "playing" && (
          <div
            className={`w-full rounded-2xl px-4 py-3 text-center text-sm font-bold ${
              status === "won"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            }`}
          >
            {status === "won"
              ? `Solved in ${guesses.length} tries! The word was ${target}.`
              : `Out of tries! The word was ${target}.`}
          </div>
        )}

        {/* On-Screen Keyboard */}
        <div className="w-full space-y-1.5">
          {KB_ROWS.map((row, ri) => (
            <div key={ri} className="flex justify-center gap-1">
              {row.map((k) => {
                const st = keyStates[k];
                const isWide = k === "ENTER" || k === "BACK";
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleKey(k)}
                    className={`flex h-10 items-center justify-center rounded-lg text-[11px] font-bold transition active:scale-95 ${
                      isWide ? "px-2.5 sm:px-3.5" : "w-8 sm:w-9"
                    } ${
                      st === "correct"
                        ? "bg-emerald-500 text-white"
                        : st === "present"
                        ? "bg-amber-500 text-white"
                        : st === "absent"
                        ? "bg-slate-400 text-white dark:bg-slate-700"
                        : "bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-100"
                    }`}
                  >
                    {k === "BACK" ? <Delete className="h-4 w-4" /> : k}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </GameFrame>
  );
}
