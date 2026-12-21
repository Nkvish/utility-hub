"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

interface ElementItem {
  name: string;
  emoji: string;
}

const SAVE_KEY = "utilityhub_alchemy_craft_v1";

const BASE_ELEMENTS: ElementItem[] = [
  { name: "Water", emoji: "💧" },
  { name: "Fire", emoji: "🔥" },
  { name: "Earth", emoji: "🌍" },
  { name: "Air", emoji: "💨" },
];

const RECIPES: Record<string, ElementItem> = {
  "Air+Water": { name: "Rain", emoji: "🌧" },
  "Earth+Water": { name: "Mud", emoji: "🟤" },
  "Fire+Water": { name: "Steam", emoji: "♨️" },
  "Air+Fire": { name: "Smoke", emoji: "🌫" },
  "Earth+Fire": { name: "Lava", emoji: "🌋" },
  "Air+Earth": { name: "Dust", emoji: "🏜" },
  "Water+Water": { name: "Ocean", emoji: "🌊" },
  "Fire+Fire": { name: "Sun", emoji: "☀️" },
  "Earth+Earth": { name: "Mountain", emoji: "⛰" },
  "Air+Air": { name: "Wind", emoji: "🌬" },
  "Earth+Rain": { name: "Plant", emoji: "🌱" },
  "Fire+Mud": { name: "Brick", emoji: "🧱" },
  "Air+Lava": { name: "Stone", emoji: "🪨" },
  "Lava+Water": { name: "Obsidian", emoji: "🖤" },
  "Fire+Sand": { name: "Glass", emoji: "🪟" },
  "Ocean+Wind": { name: "Wave", emoji: "🌊" },
  "Rain+Sun": { name: "Rainbow", emoji: "🌈" },
  "Plant+Water": { name: "Tree", emoji: "🌳" },
  "Plant+Sun": { name: "Flower", emoji: "🌸" },
  "Plant+Time": { name: "Forest", emoji: "🌲" },
  "Stone+Wind": { name: "Sand", emoji: "🏖" },
  "Stone+Water": { name: "Pebble", emoji: "⚪" },
  "Stone+Fire": { name: "Metal", emoji: "⚙️" },
  "Brick+Brick": { name: "Wall", emoji: "🧱" },
  "Wall+Wall": { name: "House", emoji: "🏠" },
  "House+House": { name: "City", emoji: "🏙" },
  "Metal+Fire": { name: "Sword", emoji: "⚔️" },
  "Metal+Wind": { name: "Airplane", emoji: "✈️" },
  "Metal+Water": { name: "Rust", emoji: "🟠" },
  "Metal+Steam": { name: "Engine", emoji: "🚂" },
  "Glass+Sun": { name: "Prism", emoji: "🔺" },
  "Glass+Water": { name: "Aquarium", emoji: "🐠" },
  "Ocean+Earth": { name: "Island", emoji: "🏝" },
  "Island+Tree": { name: "Jungle", emoji: "🌴" },
  "Mud+Plant": { name: "Swamp", emoji: "🐊" },
  "Swamp+Sun": { name: "Life", emoji: "🧬" },
  "Life+Earth": { name: "Human", emoji: "🧑" },
  "Life+Ocean": { name: "Fish", emoji: "🐟" },
  "Life+Air": { name: "Bird", emoji: "🦅" },
  "Human+Metal": { name: "Robot", emoji: "🤖" },
  "Human+House": { name: "Family", emoji: "👨‍👩‍👧" },
  "Human+Tree": { name: "Wood", emoji: "🪵" },
  "Wood+Fire": { name: "Campfire", emoji: "🏕" },
  "Wood+Water": { name: "Boat", emoji: "⛵" },
  "Boat+Engine": { name: "Ship", emoji: "🚢" },
  "Human+Stone": { name: "Tool", emoji: "🛠" },
  "Tool+Metal": { name: "Computer", emoji: "💻" },
  "Computer+Computer": { name: "Internet", emoji: "🌐" },
  "Internet+Human": { name: "Meme", emoji: "😂" },
  "Internet+Game": { name: "Esports", emoji: "🎮" },
  "Sun+Moon": { name: "Eclipse", emoji: "🌑" },
  "Steam+Air": { name: "Cloud", emoji: "☁️" },
  "Cloud+Cloud": { name: "Storm", emoji: "⛈" },
  "Storm+Metal": { name: "Electricity", emoji: "⚡" },
  "Electricity+Glass": { name: "Lightbulb", emoji: "💡" },
  "Electricity+Computer": { name: "AI", emoji: "🧠" },
  "AI+Robot": { name: "Android", emoji: "🦾" },
  "Fire+Tree": { name: "Ash", emoji: " ashes" },
  "Plant+Plant": { name: "Garden", emoji: "🌷" },
  "Mountain+Mountain": { name: "Range", emoji: "🏔" },
  "Mountain+Fire": { name: "Volcano", emoji: "🌋" },
  "Mountain+Water": { name: "River", emoji: "🏞" },
  "Wind+Sand": { name: "Desert", emoji: "🌵" },
  "Rain+Cloud": { name: "Thunder", emoji: "🌩" },
  "Ocean+Sun": { name: "Salt", emoji: "🧂" },
  "Human+Plant": { name: "Farmer", emoji: "🧑‍🌾" },
  "Farmer+Earth": { name: "Wheat", emoji: "🌾" },
  "Wheat+Fire": { name: "Bread", emoji: "🍞" },
  "Bread+Fire": { name: "Toast", emoji: "🍞" },
  "Wheat+Water": { name: "Dough", emoji: "🥟" },
  "Dough+Fire": { name: "Pizza", emoji: "🍕" },
  "Human+Flower": { name: "Love", emoji: "❤️" },
  "Earth+Sun": { name: "Day", emoji: "🌞" },
  "Air+Day": { name: "Sky", emoji: "🌤" },
  "Sky+Fire": { name: "Star", emoji: "⭐" },
  "Star+Star": { name: "Galaxy", emoji: "🌌" },
  "Galaxy+Human": { name: "Astronaut", emoji: "🧑‍🚀" },
  "Galaxy+Star": { name: "Universe", emoji: "🪐" },
  "Sky+Stone": { name: "Moon", emoji: "🌙" },
  "Ocean+Moon": { name: "Tide", emoji: "🌊" },
  "Water+Cold": { name: "Ice", emoji: "🧊" },
  "Cloud+Wind": { name: "Snow", emoji: "❄️" },
  "Snow+Human": { name: "Snowman", emoji: "⛄" },
  "Fire+Bird": { name: "Phoenix", emoji: "🦅" },
  "Fire+Lava": { name: "Dragon", emoji: "🐉" },
  "Dragon+Water": { name: "Sea Serpent", emoji: "🐍" },
  "Life+Wood": { name: "Forest Spirit", emoji: "🧚" },
  "Robot+Music": { name: "Synth", emoji: "🎹" },
  "Human+Sound": { name: "Music", emoji: "🎵" },
  "Human+Book": { name: "Wizard", emoji: "🧙" },
  "Wizard+Fire": { name: "Spell", emoji: "✨" },
  "Spell+Water": { name: "Potion", emoji: "🧪" },
  "City+Water": { name: "Venice", emoji: "🛶" },
  "City+Electricity": { name: "Cyberpunk", emoji: "🌃" },
  "Earth+Ocean": { name: "Planet", emoji: "🪐" },
  "Human+Internet": { name: "Creator", emoji: "🎬" },
  "Human+Money": { name: "Business", emoji: "💼" },
  "Stone+Plant": { name: "Moss", emoji: "🌿" },
  "Fire+Glass": { name: "Laser", emoji: "🔦" },
  "Wood+Tool": { name: "Paper", emoji: "📄" },
  "Paper+Paper": { name: "Book", emoji: "📚" },
  "Paper+Bird": { name: "Origami", emoji: "🕊" },
  "Water+Earth": { name: "Clay", emoji: "🏺" },
  "Gold+Fire": { name: "Ring", emoji: "💍" },
  "Rain+Earth": { name: "Forest", emoji: "🌲" },
  "Sun+Ice": { name: "Water", emoji: "💧" },
};

// Fix minor emoji typo gracefully
RECIPES["Fire+Tree"] = { name: "Ash", emoji: "🪵" };

function combineKey(a: string, b: string): string {
  return [a, b].sort().join("+");
}

function craftResult(a: ElementItem, b: ElementItem): {
  item: ElementItem;
  isSpecial: boolean;
} {
  const key = combineKey(a.name, b.name);
  const direct = RECIPES[key];
  if (direct) return { item: direct, isSpecial: true };

  // Procedural fallback so players can invent endless combos like Infinite Craft!
  const prefixes = ["Super", "Mega", "Hyper", "Neo", "Golden", "Crystal", "Cosmic", "Quantum"];
  const hash = [...key].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  if (a.name === b.name) {
    return {
      item: {
        name: `${prefixes[hash % prefixes.length]} ${a.name}`,
        emoji: a.emoji,
      },
      isSpecial: false,
    };
  }
  const merged = `${a.name} ${b.name}`;
  return {
    item: { name: merged.length > 22 ? `${a.name}-${b.name.slice(0, 6)}` : merged, emoji: hash % 2 === 0 ? a.emoji : b.emoji },
    isSpecial: false,
  };
}

export default function ElementCraftGame() {
  const { best, submitScore } = useHighScore("element-craft");
  const { muted, toggleMute, sfx } = useGameSound();

  const [discovered, setDiscovered] = useState<ElementItem[]>(BASE_ELEMENTS);
  const [slotA, setSlotA] = useState<ElementItem | null>(null);
  const [slotB, setSlotB] = useState<ElementItem | null>(null);
  const [lastCraft, setLastCraft] = useState<{ item: ElementItem; fresh: boolean } | null>(null);
  const [filter, setFilter] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ElementItem[];
        if (Array.isArray(parsed) && parsed.length >= 4) setDiscovered(parsed);
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(discovered));
    } catch {
      // ignore
    }
    submitScore(discovered.length);
  }, [discovered, loaded, submitScore]);

  const pick = (item: ElementItem) => {
    sfx.click();
    if (!slotA) {
      setSlotA(item);
      return;
    }
    setSlotB(item);
    const { item: res } = craftResult(slotA, item);
    const exists = discovered.some(
      (d) => d.name.toLowerCase() === res.name.toLowerCase()
    );
    if (!exists) {
      setDiscovered((prev) => [res, ...prev]);
      sfx.win();
    } else {
      sfx.coin();
    }
    setLastCraft({ item: res, fresh: !exists });
    setTimeout(() => {
      setSlotA(null);
      setSlotB(null);
    }, 550);
  };

  const resetAll = () => {
    setDiscovered(BASE_ELEMENTS);
    setSlotA(null);
    setSlotB(null);
    setLastCraft(null);
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
  };

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return discovered;
    return discovered.filter((d) => d.name.toLowerCase().includes(q));
  }, [discovered, filter]);

  return (
    <GameFrame
      stats={[
        { label: "Discovered", value: discovered.length, highlight: true },
        { label: "Core Recipes", value: Object.keys(RECIPES).length },
      ]}
      best={best}
      bestLabel="Most Found"
      onReset={resetAll}
      resetLabel="Reset Lab"
      muted={muted}
      onToggleMute={toggleMute}
      hint="Inspired by endless element alchemy: Click any two elements to fuse them and discover new inventions! Progress saves automatically."
    >
      <div className="w-full max-w-3xl space-y-5">
        {/* Crafting Cauldron */}
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-black/[0.06] bg-gradient-to-br from-slate-900 to-indigo-950 p-5 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setSlotA(null)}
              className="flex min-w-[130px] items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-cyan-400/50 bg-white/10 px-4 py-3 text-sm font-bold"
            >
              {slotA ? `${slotA.emoji} ${slotA.name}` : "Pick 1st"}
            </button>
            <Plus className="h-5 w-5 text-cyan-300" />
            <button
              type="button"
              onClick={() => setSlotB(null)}
              className="flex min-w-[130px] items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-pink-400/50 bg-white/10 px-4 py-3 text-sm font-bold"
            >
              {slotB ? `${slotB.emoji} ${slotB.name}` : "Pick 2nd"}
            </button>
          </div>

          {lastCraft ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold">
              {lastCraft.fresh && (
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              )}
              <span>
                {lastCraft.fresh ? "NEW DISCOVERY: " : "Crafted: "}
                {lastCraft.item.emoji} {lastCraft.item.name}
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-300">
              Try combining <strong>Earth + Water</strong>, <strong>Fire + Air</strong>, or <strong>Metal + Steam</strong>!
            </p>
          )}
        </div>

        {/* Search Elements */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search your discovered elements..."
              className="w-full rounded-xl border border-black/[0.08] bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-brand-600 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-white"
            />
          </div>
          {(slotA || slotB) && (
            <button
              type="button"
              onClick={() => {
                setSlotA(null);
                setSlotB(null);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>

        {/* Discovered Elements Palette */}
        <div className="flex max-h-[290px] flex-wrap gap-2 overflow-y-auto rounded-2xl border border-black/[0.06] bg-slate-50/80 p-3 dark:border-cyan-500/15 dark:bg-slate-950/50">
          {visible.map((el) => (
            <button
              key={el.name}
              type="button"
              onClick={() => pick(el)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.06] bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400"
            >
              <span>{el.emoji}</span>
              <span>{el.name}</span>
            </button>
          ))}
        </div>
      </div>
    </GameFrame>
  );
}
