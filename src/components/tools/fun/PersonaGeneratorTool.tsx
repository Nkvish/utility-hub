"use client";

import React, { useState } from "react";
import { RefreshCw, Copy, Check } from "lucide-react";

const ARCHETYPES = [
  { title: "Midnight Indie Builder", emoji: "🛠️", vibe: "Ships side-projects at 2 AM fueled by lo-fi beats and strong coffee." },
  { title: "Browser Tab Collector", emoji: "🗂️", vibe: "Has 64 open tabs and remembers what each one is for." },
  { title: "Retro Arcade Speedrunner", emoji: "🕹️", vibe: "Turns every simple web game into a personal world-record attempt." },
  { title: "Keyboard Shortcut Wizard", emoji: "⌨️", vibe: "Refuses to touch the mouse unless absolutely forced." },
  { title: "Minimalist Digital Nomad", emoji: "🌍", vibe: "Runs an entire creative studio from a laptop and one backpack." },
  { title: "Chaos Meme Architect", emoji: "🚀", vibe: "Turns obscure internet jokes into instant group-chat legends." },
];
const HANDLES = ["@pixel", "@cyber", "@cloud", "@neon", "@mint", "@orbit"];
const SUFFIX = ["pilot", "craft", "loop", "byte", "drift", "spark"];
const SKILLS = ["Dark Mode Enjoyer", "Fast Typer", "PDF Wrangler", "Playlist Curator", "Prompt Engineer", "Night Owl", "Clean Desk Club"];
const STACKS = ["Next.js + Coffee", "Canvas + Vibes", "Notion + Lo-Fi", "Figma + Ramen", "Terminal + Tea"];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function rollPersona() {
  const arch = pick(ARCHETYPES);
  return {
    ...arch,
    handle: `${pick(HANDLES)}_${pick(SUFFIX)}${Math.floor(10 + Math.random() * 89)}`,
    stack: pick(STACKS),
    trait1: pick(SKILLS),
    trait2: pick(SKILLS.filter((s) => s.length > 0)),
    power: Math.floor(72 + Math.random() * 28),
  };
}

export default function PersonaGeneratorTool() {
  const [persona, setPersona] = useState(() => rollPersona());
  const [copied, setCopied] = useState(false);

  const summary = `${persona.emoji} ${persona.title} (${persona.handle})\n${persona.vibe}\nSetup: ${persona.stack} • Aura: ${persona.power}/100`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-700 to-cyan-600 p-7 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <span className="text-5xl">{persona.emoji}</span>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            Internet Aura: {persona.power}/100
          </span>
        </div>
        <h3 className="mt-4 text-2xl font-extrabold">{persona.title}</h3>
        <p className="font-mono text-sm text-cyan-200">{persona.handle}</p>
        <p className="mt-3 text-sm leading-relaxed text-white/90">
          {persona.vibe}
        </p>

        <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-xl bg-black/25 px-3 py-1.5">
            Setup: {persona.stack}
          </span>
          <span className="rounded-xl bg-black/25 px-3 py-1.5">
            {persona.trait1}
          </span>
          {persona.trait2 !== persona.trait1 && (
            <span className="rounded-xl bg-black/25 px-3 py-1.5">
              {persona.trait2}
            </span>
          )}
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={() => setPersona(rollPersona())}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
        >
          <RefreshCw className="h-4 w-4" /> Roll New Persona
        </button>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 rounded-xl border border-black/[0.08] bg-white px-5 py-2.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied Bio!" : "Copy Persona"}
        </button>
      </div>
    </div>
  );
}
