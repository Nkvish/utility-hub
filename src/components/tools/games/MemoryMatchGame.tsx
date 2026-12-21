"use client";

import React, { useEffect, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const EMOJIS = [
  "🚀",
  "🎮",
  "⚡",
  "🔥",
  "💎",
  "🎯",
  "🧩",
  "🌟",
  "🪐",
  "🎧",
  "🦊",
  "🐉",
  "🍀",
  "🎸",
  "🏆",
  "🧠",
  "🎨",
  "🍕",
];

type Mode = "4x4" | "6x4" | "6x6";
const MODES: Record<Mode, { cols: number; pairs: number; label: string }> = {
  "4x4": { cols: 4, pairs: 8, label: "4×4" },
  "6x4": { cols: 6, pairs: 12, label: "6×4" },
  "6x6": { cols: 6, pairs: 18, label: "6×6" },
};

interface Card {
  id: number;
  emoji: string;
  matched: boolean;
}

function makeDeck(pairs: number): Card[] {
  const chosen = EMOJIS.slice(0, pairs);
  const deck = [...chosen, ...chosen].map((emoji, idx) => ({
    id: idx,
    emoji,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function MemoryMatchGame() {
  const [mode, setMode] = useState<Mode>("4x4");
  const { best, submitScore } = useHighScore(`memory_${mode}`, true);
  const { muted, toggleMute, sfx } = useGameSound();

  const [cards, setCards] = useState<Card[]>(() => makeDeck(MODES["4x4"].pairs));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [locked, setLocked] = useState(false);

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const totalPairs = MODES[mode].pairs;
  const won = matchedPairs === totalPairs;

  useEffect(() => {
    if (!started || won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, won]);

  const reset = (nextMode: Mode = mode) => {
    setMode(nextMode);
    setCards(makeDeck(MODES[nextMode].pairs));
    setFlipped([]);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setLocked(false);
  };

  const handleFlip = (idx: number) => {
    if (locked || won || flipped.includes(idx) || cards[idx].matched) return;
    if (!started) setStarted(true);
    sfx.click();

    const nextFlip = [...flipped, idx];
    setFlipped(nextFlip);

    if (nextFlip.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlip;
      if (cards[a].emoji === cards[b].emoji) {
        const nextCards = cards.map((c, i) =>
          i === a || i === b ? { ...c, matched: true } : c
        );
        setCards(nextCards);
        setFlipped([]);
        const done = nextCards.every((c) => c.matched);
        if (done) {
          sfx.win();
          submitScore(moves + 1);
        } else {
          sfx.coin();
        }
      } else {
        setLocked(true);
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  return (
    <GameFrame
      stats={[
        { label: "Pairs", value: `${matchedPairs}/${totalPairs}`, highlight: true },
        { label: "Moves", value: moves },
        { label: "Time", value: `${seconds}s` },
      ]}
      best={best > 0 ? `${best}m` : "—"}
      bestLabel="Fewest Moves"
      onReset={() => reset(mode)}
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <div className="flex items-center gap-1.5">
          {(["4x4", "6x4", "6x6"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => reset(m)}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                mode === m
                  ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                  : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {MODES[m].label}
            </button>
          ))}
        </div>
      }
      hint="Flip two cards at a time to match all pairs in as few moves as possible."
    >
      <div className="flex w-full max-w-[460px] flex-col items-center gap-4">
        <div
          className="grid w-full gap-2.5"
          style={{
            gridTemplateColumns: `repeat(${MODES[mode].cols}, minmax(0, 1fr))`,
          }}
        >
          {cards.map((card, idx) => {
            const shown = card.matched || flipped.includes(idx);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleFlip(idx)}
                className={`flex aspect-square items-center justify-center rounded-2xl border text-2xl transition-all duration-200 sm:text-3xl ${
                  card.matched
                    ? "scale-95 border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-950/30"
                    : shown
                    ? "border-brand-500 bg-white shadow-md dark:border-cyan-400 dark:bg-slate-800"
                    : "border-black/[0.06] bg-gradient-to-br from-brand-600 to-cyan-500 text-white shadow-sm hover:scale-[1.03] dark:from-slate-800 dark:to-cyan-950 dark:border-cyan-500/30"
                }`}
              >
                {shown ? card.emoji : "?"}
              </button>
            );
          })}
        </div>

        {won && (
          <div className="rounded-2xl bg-emerald-50 px-5 py-3 text-center text-sm font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            All pairs matched in {moves} moves and {seconds}s! 🎉
          </div>
        )}
      </div>
    </GameFrame>
  );
}
