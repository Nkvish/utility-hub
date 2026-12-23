"use client";

import React, { useState } from "react";
import { RefreshCw, Copy, Check } from "lucide-react";

const VIBES: Record<string, { pre: string[]; core: string[] }> = {
  cyber: {
    pre: ["Neon", "Byte", "Cyber", "Nova", "Flux", "Glitch", "Volt", "Zero", "Pulse", "Synth"],
    core: ["Phantom", "Runner", "Byte", "Drifter", "Strike", "Core", "Vortex", "Knight", "Echo", "Spark"],
  },
  pro: {
    pre: ["Apex", "Prime", "Clutch", "Alpha", "Iron", "Viper", "Shadow", "Hyper", "Rogue", "Elite"],
    core: ["Sniper", "Blade", "Wolf", "Ace", "Hawk", "Titan", "Ghost", "Fury", "Storm", "Rex"],
  },
  chill: {
    pre: ["Misty", "Cozy", "Lunar", "Mint", "Sunny", "Cloud", "Velvet", "Peach", "Breeze", "Maple"],
    core: ["Panda", "Fox", "Mochi", "Comet", "Bean", "Drift", "Wave", "Cat", "Sky", "Leaf"],
  },
  mythic: {
    pre: ["Astral", "Obsidian", "Crimson", "Solar", "Frost", "Elder", "Void", "Rune", "Aether", "Ember"],
    core: ["Dragon", "Phoenix", "Warden", "Oracle", "Griffin", "Specter", "Hydra", "Sage", "Monarch", "Drake"],
  },
};

function generateBatch(vibe: string, seed: string, addNums: boolean): string[] {
  const bank = VIBES[vibe] ?? VIBES.cyber;
  const out: string[] = [];
  for (let i = 0; i < 12; i++) {
    const p = bank.pre[Math.floor(Math.random() * bank.pre.length)];
    const c = seed.trim()
      ? seed.trim().replace(/\s+/g, "")
      : bank.core[Math.floor(Math.random() * bank.core.length)];
    const suffix = addNums ? String(Math.floor(10 + Math.random() * 89)) : "";
    const sep = i % 3 === 0 ? "_" : "";
    out.push(`${p}${sep}${c}${suffix}`);
  }
  return out;
}

export default function NicknameGeneratorTool() {
  const [vibe, setVibe] = useState("cyber");
  const [seed, setSeed] = useState("");
  const [addNums, setAddNums] = useState(true);
  const [names, setNames] = useState<string[]>(() =>
    generateBatch("cyber", "", true)
  );
  const [copied, setCopied] = useState<string | null>(null);

  const regen = (v = vibe, s = seed, n = addNums) => {
    setVibe(v);
    setSeed(s);
    setAddNums(n);
    setNames(generateBatch(v, s, n));
  };

  const copy = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(val);
      setTimeout(() => setCopied(null), 1300);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-black/[0.06] bg-slate-50/80 p-4 dark:border-cyan-500/20 dark:bg-slate-950/50 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <p className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Vibe
          </p>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(VIBES).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => regen(v)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize ${
                  vibe === v
                    ? "bg-brand-600 text-white dark:bg-cyan-500 dark:text-slate-950"
                    : "bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <label className="space-y-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 sm:col-span-4">
          <span>Base Word (optional)</span>
          <input
            type="text"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            placeholder="e.g. Alex, Tiger, Dev..."
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </label>

        <div className="flex flex-col justify-end gap-2 sm:col-span-3">
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={addNums}
              onChange={(e) => regen(vibe, seed, e.target.checked)}
              className="rounded accent-brand-600"
            />
            Add numbers
          </label>
          <button
            type="button"
            onClick={() => regen()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white dark:bg-cyan-500 dark:text-slate-950"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Spin Names
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
        {names.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => copy(n)}
            className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-cyan-400"
          >
            <span className="truncate font-mono">{n}</span>
            {copied === n ? (
              <Check className="h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
