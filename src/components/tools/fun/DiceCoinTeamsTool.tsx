"use client";

import React, { useState } from "react";
import { Dices, Coins, Users } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function DiceCoinTeamsTool() {
  const { executeWithAuth } = useTrackTool();
  const [tab, setTab] = useState<"dice" | "coin" | "teams">("dice");

  // Dice
  const [diceCount, setDiceCount] = useState(2);
  const [diceSides, setDiceSides] = useState(6);
  const [rolls, setRolls] = useState<number[]>([]);

  // Coin
  const [coinResult, setCoinResult] = useState<"HEADS" | "TAILS" | null>(null);
  const [coinStats, setCoinStats] = useState({ heads: 0, tails: 0 });

  // Teams
  const [namesRaw, setNamesRaw] = useState(
    "Aarav\nMaya\nLiam\nSophia\nNoah\nZara\nEthan\nPriya"
  );
  const [teamCount, setTeamCount] = useState(2);
  const [teams, setTeams] = useState<string[][]>([]);

  const rollDice = async () => {
    await executeWithAuth(
      "dice-coin-teams",
      "fun",
      () => {
        const next = Array.from(
          { length: diceCount },
          () => Math.floor(Math.random() * diceSides) + 1
        );
        setRolls(next);
      },
      { mode: "dice", diceCount, diceSides }
    );
  };

  const flipCoin = async () => {
    await executeWithAuth(
      "dice-coin-teams",
      "fun",
      () => {
        const face = Math.random() < 0.5 ? "HEADS" : "TAILS";
        setCoinResult(face);
        setCoinStats((prev) => ({
          heads: prev.heads + (face === "HEADS" ? 1 : 0),
          tails: prev.tails + (face === "TAILS" ? 1 : 0),
        }));
      },
      { mode: "coin" }
    );
  };

  const generateTeams = async () => {
    await executeWithAuth(
      "dice-coin-teams",
      "fun",
      () => {
        const list = namesRaw
          .split(/\n|,/)
          .map((n) => n.trim())
          .filter(Boolean);
        if (list.length === 0) return;

        // Fisher-Yates shuffle
        const shuffled = [...list];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        const count = Math.max(1, Math.min(teamCount, shuffled.length));
        const buckets: string[][] = Array.from({ length: count }, () => []);
        shuffled.forEach((name, idx) => {
          buckets[idx % count].push(name);
        });
        setTeams(buckets);
      },
      { mode: "teams", teamCount }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid max-w-lg grid-cols-3 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {(
          [
            ["dice", "Dice Roller"],
            ["coin", "Coin Flipper"],
            ["teams", "Random Teams"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg py-2 text-xs font-semibold ${
              tab === id
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "dice" && (
        <div className="space-y-5">
          <div className="grid max-w-md gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Number of Dice</label>
              <input
                type="number"
                min={1}
                max={10}
                value={diceCount}
                onChange={(e) => setDiceCount(Math.max(1, Math.min(10, Number(e.target.value))))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Dice Type</label>
              <select
                value={diceSides}
                onChange={(e) => setDiceSides(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value={4}>D4</option>
                <option value={6}>D6 (Standard)</option>
                <option value={8}>D8</option>
                <option value={10}>D10</option>
                <option value={12}>D12</option>
                <option value={20}>D20</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={rollDice}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Dices className="h-4 w-4" />
            <span>Roll Dice</span>
          </button>

          {rolls.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                {rolls.map((val, i) => (
                  <div
                    key={i}
                    className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-brand-500 bg-brand-50 text-2xl font-extrabold text-brand-700 shadow-sm dark:bg-brand-950/50 dark:text-brand-300"
                  >
                    {val}
                  </div>
                ))}
              </div>
              <p className="text-sm font-bold">
                Total Sum: {rolls.reduce((a, b) => a + b, 0)}
              </p>
            </div>
          )}
        </div>
      )}

      {tab === "coin" && (
        <div className="space-y-5">
          <div className="flex items-center gap-6">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-amber-400 bg-gradient-to-br from-amber-200 to-amber-500 text-lg font-extrabold text-amber-950 shadow-lg">
              {coinResult ?? "FLIP"}
            </div>
            <div className="space-y-1 text-xs">
              <p>
                Heads: <strong>{coinStats.heads}</strong>
              </p>
              <p>
                Tails: <strong>{coinStats.tails}</strong>
              </p>
              <p>
                Total Flips: <strong>{coinStats.heads + coinStats.tails}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={flipCoin}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Coins className="h-4 w-4" />
            <span>Flip Coin</span>
          </button>
        </div>
      )}

      {tab === "teams" && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Participant Names (one per line or comma-separated)
              </label>
              <textarea
                rows={6}
                value={namesRaw}
                onChange={(e) => setNamesRaw(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Number of Teams
              </label>
              <input
                type="number"
                min={2}
                max={20}
                value={teamCount}
                onChange={(e) => setTeamCount(Math.max(2, Number(e.target.value)))}
                className="w-full max-w-xs rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <div className="mt-4">
                <button
                  type="button"
                  onClick={generateTeams}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  <Users className="h-4 w-4" />
                  <span>Shuffle & Split Teams</span>
                </button>
              </div>
            </div>
          </div>

          {teams.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {teams.map((members, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                    Team {idx + 1} ({members.length})
                  </p>
                  <ul className="space-y-1 text-sm">
                    {members.map((m, mi) => (
                      <li key={`${m}-${mi}`}>• {m}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
