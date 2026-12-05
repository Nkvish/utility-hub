"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Star,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  X,
} from "lucide-react";
import {
  CATEGORY_MAP,
  TOOL_CATEGORIES,
  TOOLS_REGISTRY,
  type ToolCategoryId,
} from "@/config/toolsRegistry";
import { useFavorites } from "@/components/tools/ToolShell";

export function ToolDirectory() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") as
    | ToolCategoryId
    | "favorites"
    | null;

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ToolCategoryId | "all" | "favorites"
  >(
    initialCat &&
      (initialCat === "favorites" || initialCat in CATEGORY_MAP)
      ? initialCat
      : "all"
  );

  const { favorites, toggleFavorite } = useFavorites();

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_REGISTRY.filter((tool) => {
      if (selectedCategory === "favorites" && !favorites.includes(tool.id)) {
        return false;
      }
      if (
        selectedCategory !== "all" &&
        selectedCategory !== "favorites" &&
        tool.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q)) ||
        CATEGORY_MAP[tool.category].label.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory, favorites]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: TOOLS_REGISTRY.length };
    for (const tool of TOOLS_REGISTRY) {
      counts[tool.category] = (counts[tool.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-brand-900 p-6 text-white shadow-lg dark:border-slate-800 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100 backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              100% Client-Side Execution • Zero File Uploads • Free-Tier Stack
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            All-in-One Everyday Utility Hub
          </h1>
          <p className="mt-2.5 text-sm text-indigo-100/90 sm:text-base">
            {TOOLS_REGISTRY.length} fast, privacy-first tools across 12
            categories—PDFs, passport photos, A4 printables, OCR, converters,
            calculators, and device checks right in your browser.
          </p>

          {/* Search Bar */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any tool (e.g. merge pdf, passport, bigha, gst, qr, ocr)..."
                className="w-full rounded-2xl border border-white/15 bg-white py-3 pl-11 pr-10 text-sm text-slate-900 shadow-lg outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-brand-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Subtle decorative background glow */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
      </section>

      {/* Category Filter Tabs */}
      <section className="mb-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-brand-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>All Tools ({categoryCounts.all})</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory("favorites")}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              selectedCategory === "favorites"
                ? "bg-amber-500 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                selectedCategory === "favorites"
                  ? "fill-white"
                  : "text-amber-500"
              }`}
            />
            <span>Favorites ({favorites.length})</span>
          </button>

          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${cat.accentColor}`} />
              <span>{cat.shortLabel}</span>
              <span className="opacity-60">
                ({categoryCounts[cat.id] ?? 0})
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Results Header */}
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing <strong className="text-slate-900 dark:text-white">{filteredTools.length}</strong>{" "}
          {filteredTools.length === 1 ? "utility" : "utilities"}
          {selectedCategory !== "all" &&
            selectedCategory !== "favorites" &&
            ` in ${CATEGORY_MAP[selectedCategory].label}`}
        </span>
        {(query || selectedCategory !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Tool Grid */}
      {filteredTools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {selectedCategory === "favorites"
              ? "You haven't favorited any tools yet. Click the star icon on any tool card to pin it here."
              : "No tools matched your search query."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const Icon = tool.icon;
            const cat = CATEGORY_MAP[tool.category];
            const isFav = favorites.includes(tool.id);

            return (
              <div
                key={tool.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-950/60 dark:text-brand-400 dark:group-hover:bg-brand-600 dark:group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${cat.accentColor}`}
                        />
                        {cat.shortLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(tool.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800"
                      aria-label={
                        isFav ? "Remove from favorites" : "Add to favorites"
                      }
                    >
                      <Star
                        className={`h-4 w-4 ${
                          isFav
                            ? "fill-amber-400 text-amber-500"
                            : "text-slate-400"
                        }`}
                      />
                    </button>
                  </div>

                  <Link href={tool.route} className="block">
                    <h2 className="text-base font-semibold text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                      {tool.name}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {tool.description}
                    </p>
                  </Link>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <Link
                    href={tool.route}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition group-hover:gap-2 dark:text-brand-400"
                  >
                    <span>Open Tool</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
