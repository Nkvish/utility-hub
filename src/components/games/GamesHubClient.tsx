"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Gamepad2,
  Play,
  Star,
  Sparkles,
  Trophy,
  Search,
  X,
} from "lucide-react";
import { GAMES_LIST, type GameGenreId } from "@/config/toolsRegistry";
import { useFavorites } from "@/hooks/useFavorites";
import { AdSlot } from "@/components/tools/games/shared";

const GENRES: { id: "all" | GameGenreId; label: string; dot: string }[] = [
  { id: "all", label: "All Games", dot: "bg-pink-500" },
  { id: "puzzle", label: "Puzzle & Logic", dot: "bg-violet-500" },
  { id: "arcade", label: "Arcade & Runner", dot: "bg-cyan-500" },
  { id: "word", label: "Word & Trivia", dot: "bg-amber-500" },
  { id: "idle", label: "Idle & Tycoon", dot: "bg-fuchsia-500" },
  { id: "sports", label: "Sports & Skill", dot: "bg-emerald-500" },
];

const GENRE_META: Record<GameGenreId, { label: string; dot: string }> = {
  puzzle: { label: "Puzzle", dot: "bg-violet-500" },
  arcade: { label: "Arcade", dot: "bg-cyan-500" },
  word: { label: "Word & Trivia", dot: "bg-amber-500" },
  idle: { label: "Idle", dot: "bg-fuchsia-500" },
  sports: { label: "Sports & Skill", dot: "bg-emerald-500" },
};

export function GamesHubClient() {
  const [genre, setGenre] = useState<"all" | GameGenreId>("all");
  const [query, setQuery] = useState("");
  const { favorites, toggleFavorite } = useFavorites();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GAMES_LIST.filter((g) => {
      if (genre !== "all" && g.genre !== genre) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [genre, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Arcade Hero */}
      <section className="bento-card relative overflow-hidden p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/10 px-3 py-1 text-[11px] font-bold text-pink-600 dark:bg-pink-500/20 dark:text-pink-300">
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>HTML5 Games Arcade • Instant Play</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {GAMES_LIST.length} Free Browser Games — Zero Downloads
            </h1>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Play puzzles, endless runners, word & trivia quizzes, idle clickers,
              and sports mini-games right in your browser. High scores save
              automatically on your device.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <div className="rounded-2xl border border-black/[0.06] bg-white px-4 py-2.5 text-center shadow-sm dark:border-cyan-500/20 dark:bg-slate-900">
              <Trophy className="mx-auto h-4 w-4 text-amber-500" />
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Playable
              </p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                {GAMES_LIST.length} Games
              </p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white px-4 py-2.5 text-center shadow-sm dark:border-cyan-500/20 dark:bg-slate-900">
              <Sparkles className="mx-auto h-4 w-4 text-cyan-500" />
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Access
              </p>
              <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                100% Free
              </p>
            </div>
          </div>
        </div>

        {/* Search & Genre Filters */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {GENRES.map((g) => {
              const count =
                g.id === "all"
                  ? GAMES_LIST.length
                  : GAMES_LIST.filter((item) => item.genre === g.id).length;
              const active = genre === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGenre(g.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-slate-900 text-white shadow-sm dark:bg-cyan-500/25 dark:text-cyan-200 dark:ring-1 dark:ring-cyan-400/40"
                      : "border border-black/[0.06] bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${g.dot}`} />
                  <span>{g.label}</span>
                  <span className="opacity-60">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a game..."
              className="w-full rounded-xl border border-black/[0.08] bg-[#f5f5f7] py-2 pl-9 pr-8 text-xs text-slate-900 outline-none focus:border-brand-600 focus:bg-white dark:border-cyan-500/25 dark:bg-slate-950 dark:text-white dark:focus:border-cyan-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Top Policy-Safe Banner Ad / Sponsor Slot */}
      <AdSlot label="Games Arcade Top Banner / Sponsor Slot" />

      {/* Games Grid */}
      {filtered.length === 0 ? (
        <div className="bento-card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No games matched your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((game) => {
            const Icon = game.icon;
            const gMeta = game.genre ? GENRE_META[game.genre] : null;
            const isFav = favorites.includes(game.id);
            return (
              <div
                key={game.id}
                className="bento-card bento-card-hover group flex flex-col justify-between p-4"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-cyan-500 text-white shadow-sm transition group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </div>
                      {gMeta && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                          <span className={`h-1.5 w-1.5 rounded-full ${gMeta.dot}`} />
                          {gMeta.label}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(game.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-black/[0.05] hover:text-amber-500 dark:hover:bg-white/[0.08]"
                      aria-label={
                        isFav ? "Remove from favorites" : "Add to favorites"
                      }
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          isFav ? "fill-amber-400 text-amber-500" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <Link href={game.route} className="block">
                    <h2 className="text-sm font-bold tracking-tight text-slate-900 transition group-hover:text-pink-600 dark:text-white dark:group-hover:text-cyan-300">
                      {game.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {game.description}
                    </p>
                  </Link>
                </div>

                <div className="mt-4 border-t border-black/[0.05] pt-3 dark:border-cyan-500/10">
                  <Link
                    href={game.route}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-pink-600 dark:bg-cyan-500/20 dark:text-cyan-200 dark:hover:bg-cyan-500 dark:hover:text-slate-950"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Play Now</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Ad / Sponsor Slot */}
      <AdSlot label="Games Arcade Footer Banner / Sponsor Slot" />
    </div>
  );
}
