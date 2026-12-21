"use client";

import React, { useEffect, useState } from "react";
import { Zap, Rocket, Cpu, Sun, Orbit, Sparkles } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

const SAVE_KEY = "utilityhub_orbit_clicker_v1";

interface Upgrade {
  id: string;
  name: string;
  baseCost: number;
  cps: number;
  cpc: number;
  icon: "cpu" | "sun" | "rocket" | "orbit";
}

const UPGRADES: Upgrade[] = [
  { id: "tap-coil", name: "Pulse Coil (+1/tap)", baseCost: 15, cps: 0, cpc: 1, icon: "cpu" },
  { id: "solar-node", name: "Solar Node (+1/sec)", baseCost: 40, cps: 1, cpc: 0, icon: "sun" },
  { id: "drone", name: "Mining Drone (+5/sec)", baseCost: 220, cps: 5, cpc: 0, icon: "rocket" },
  { id: "ring", name: "Dyson Ring (+22/sec)", baseCost: 1100, cps: 22, cpc: 0, icon: "orbit" },
  { id: "core", name: "Plasma Core (+8/tap)", baseCost: 450, cps: 0, cpc: 8, icon: "cpu" },
  { id: "fleet", name: "Star Fleet (+95/sec)", baseCost: 5200, cps: 95, cpc: 0, icon: "rocket" },
];

interface SaveState {
  energy: number;
  lifetime: number;
  counts: Record<string, number>;
  prestige: number;
}

const DEFAULT_SAVE: SaveState = {
  energy: 0,
  lifetime: 0,
  counts: {},
  prestige: 0,
};

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return Math.floor(n).toLocaleString();
}

export default function CyberClickerGame() {
  const { best, submitScore } = useHighScore("cyber-clicker");
  const { muted, toggleMute, sfx } = useGameSound();

  const [state, setState] = useState<SaveState>(DEFAULT_SAVE);
  const [loaded, setLoaded] = useState(false);
  const [boostSecs, setBoostSecs] = useState(0);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SaveState>;
        setState({
          energy: Number(parsed.energy) || 0,
          lifetime: Number(parsed.lifetime) || 0,
          counts: parsed.counts ?? {},
          prestige: Number(parsed.prestige) || 0,
        });
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    submitScore(Math.floor(state.lifetime));
  }, [state, loaded, submitScore]);

  const multiplier = (1 + state.prestige * 0.5) * (boostSecs > 0 ? 2 : 1);
  const baseCpc =
    1 +
    UPGRADES.reduce(
      (sum, u) => sum + (state.counts[u.id] ?? 0) * u.cpc,
      0
    );
  const baseCps = UPGRADES.reduce(
    (sum, u) => sum + (state.counts[u.id] ?? 0) * u.cps,
    0
  );
  const cpc = baseCpc * multiplier;
  const cps = baseCps * multiplier;

  useEffect(() => {
    const id = setInterval(() => {
      if (boostSecs > 0) setBoostSecs((b) => Math.max(0, b - 1));
      if (cps > 0) {
        setState((prev) => ({
          ...prev,
          energy: prev.energy + cps / 2,
          lifetime: prev.lifetime + cps / 2,
        }));
      }
    }, 500);
    return () => clearInterval(id);
  }, [cps, boostSecs]);

  const handleTap = () => {
    setPulse(true);
    setTimeout(() => setPulse(false), 90);
    setState((prev) => ({
      ...prev,
      energy: prev.energy + cpc,
      lifetime: prev.lifetime + cpc,
    }));
    sfx.click();
  };

  const getCost = (u: Upgrade) =>
    Math.floor(u.baseCost * Math.pow(1.22, state.counts[u.id] ?? 0));

  const buy = (u: Upgrade) => {
    const cost = getCost(u);
    if (state.energy < cost) return;
    setState((prev) => ({
      ...prev,
      energy: prev.energy - cost,
      counts: {
        ...prev.counts,
        [u.id]: (prev.counts[u.id] ?? 0) + 1,
      },
    }));
    sfx.coin();
  };

  const prestigeCost = 25000 * Math.pow(3, state.prestige);
  const canPrestige = state.energy >= prestigeCost;

  const doPrestige = () => {
    if (!canPrestige) return;
    setState((prev) => ({
      energy: 0,
      lifetime: prev.lifetime,
      counts: {},
      prestige: prev.prestige + 1,
    }));
    sfx.win();
  };

  const resetAll = () => {
    setState(DEFAULT_SAVE);
    setBoostSecs(0);
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
  };

  const renderIcon = (kind: Upgrade["icon"]) => {
    if (kind === "sun") return <Sun className="h-4 w-4 text-amber-500" />;
    if (kind === "rocket") return <Rocket className="h-4 w-4 text-rose-500" />;
    if (kind === "orbit") return <Orbit className="h-4 w-4 text-violet-500" />;
    return <Cpu className="h-4 w-4 text-cyan-500" />;
  };

  return (
    <GameFrame
      stats={[
        { label: "Energy", value: fmt(state.energy), highlight: true },
        { label: "Per Tap", value: `+${fmt(cpc)}` },
        { label: "Per Sec", value: `+${fmt(cps)}/s` },
        { label: "Prestige", value: `${(1 + state.prestige * 0.5).toFixed(1)}x` },
      ]}
      best={fmt(best)}
      bestLabel="Lifetime Peak"
      onReset={resetAll}
      resetLabel="Wipe Save"
      muted={muted}
      onToggleMute={toggleMute}
      hint="Tap the reactor orb to generate energy, buy auto-miners, and prestige for permanent multipliers. Auto-saved locally!"
    >
      <div className="grid w-full max-w-3xl grid-cols-1 gap-5 md:grid-cols-12">
        {/* Tap Reactor */}
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-black/[0.06] bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-white md:col-span-5">
          <button
            type="button"
            onClick={handleTap}
            className={`relative flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 shadow-[0_0_50px_-8px_rgba(34,211,238,0.8)] transition-transform active:scale-95 ${
              pulse ? "scale-105" : "scale-100"
            }`}
            aria-label="Charge Energy Core"
          >
            <Zap className="h-16 w-16 text-white drop-shadow-md" />
          </button>

          <p className="text-xs font-semibold text-cyan-300">
            {boostSecs > 0
              ? `2× Overcharge Active (${boostSecs}s)`
              : "Tap Core to Harvest Energy"}
          </p>

          <button
            type="button"
            disabled={boostSecs > 0}
            onClick={() => {
              setBoostSecs(20);
              sfx.win();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-amber-300 ring-1 ring-amber-400/40 transition hover:bg-amber-500/30 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {boostSecs > 0 ? "Boost Running" : "Trigger 2× Boost (20s)"}
          </button>
          <span className="text-[10px] text-slate-400">
            (Ideal future slot for a rewarded video ad)
          </span>
        </div>

        {/* Upgrades Store */}
        <div className="space-y-2.5 md:col-span-7">
          {UPGRADES.map((u) => {
            const count = state.counts[u.id] ?? 0;
            const cost = getCost(u);
            const afford = state.energy >= cost;
            return (
              <button
                key={u.id}
                type="button"
                disabled={!afford}
                onClick={() => buy(u)}
                className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition ${
                  afford
                    ? "border-brand-500/40 bg-white shadow-sm hover:bg-brand-50 dark:border-cyan-400/40 dark:bg-slate-900 dark:hover:bg-cyan-500/10"
                    : "border-black/[0.06] bg-slate-50 opacity-60 dark:border-slate-800 dark:bg-slate-950/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                    {renderIcon(u.icon)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {u.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Owned: {count}
                    </p>
                  </div>
                </div>
                <span className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-cyan-300 dark:bg-cyan-500/20">
                  {fmt(cost)}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            disabled={!canPrestige}
            onClick={doPrestige}
            className="mt-2 flex w-full items-center justify-between rounded-2xl border border-fuchsia-400/40 bg-fuchsia-500/10 p-3 text-left text-xs font-bold text-fuchsia-700 transition hover:bg-fuchsia-500/20 disabled:opacity-45 dark:text-fuchsia-300"
          >
            <span>Prestige (+0.5× permanent boost)</span>
            <span>{fmt(prestigeCost)} energy</span>
          </button>
        </div>
      </div>
    </GameFrame>
  );
}
