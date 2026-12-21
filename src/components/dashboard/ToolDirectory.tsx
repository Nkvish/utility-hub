"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Star,
  ShieldCheck,
  ArrowUpRight,
  X,
  Zap,
  Layers,
  Flame,
  ArrowDownWideNarrow,
} from "lucide-react";
import {
  CATEGORY_MAP,
  TOOL_CATEGORIES,
  TOOLS_REGISTRY,
  type ToolCategoryId,
} from "@/config/toolsRegistry";
import { useFavorites } from "@/hooks/useFavorites";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type SortMode = "usage" | "default" | "az";

const QUICK_PICKS = [
  "pdf-merge",
  "passport-photo",
  "a4-stationery",
  "invoice-generator",
];

export function ToolDirectory() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlCat = searchParams.get("category") as
    | ToolCategoryId
    | "favorites"
    | null;

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ToolCategoryId | "all" | "favorites"
  >("all");
  const [sortBy, setSortBy] = useState<SortMode>("usage");
  const [usageCounts, setUsageCounts] = useState<Record<string, number>>({});
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const { favorites, toggleFavorite } = useFavorites();

  // Load global usage counts via Supabase RPC (with localStorage fallback)
  useEffect(() => {
    let active = true;

    const loadLocalFallback = () => {
      try {
        const raw = localStorage.getItem("utilityhub_local_usage_v1");
        if (raw && active) {
          setUsageCounts((prev) => ({ ...JSON.parse(raw), ...prev }));
        }
      } catch {
        // ignore
      }
    };

    const loadGlobalCounts = async () => {
      loadLocalFallback();
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      const { data, error } = await supabase.rpc("get_tool_usage_counts");
      if (!error && Array.isArray(data) && active) {
        const mapped: Record<string, number> = {};
        for (const row of data as Array<{
          tool_id: string;
          usage_count: number;
        }>) {
          mapped[row.tool_id] = Number(row.usage_count) || 0;
        }
        setUsageCounts(mapped);
      }
    };

    loadGlobalCounts();
    window.addEventListener("utilityhub:usage-updated", loadGlobalCounts);
    return () => {
      active = false;
      window.removeEventListener("utilityhub:usage-updated", loadGlobalCounts);
    };
  }, []);

  // Sync URL query param (?category=...) from Left Sidebar navigation
  useEffect(() => {
    if (urlCat && (urlCat === "favorites" || urlCat in CATEGORY_MAP)) {
      setSelectedCategory(urlCat);
    } else {
      setSelectedCategory("all");
    }
  }, [urlCat]);

  // Ctrl+K / Cmd+K shortcut to focus search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const selectCategory = (cat: ToolCategoryId | "all" | "favorites") => {
    setSelectedCategory(cat);
    if (cat === "all") router.push("/", { scroll: false });
    else router.push(`/?category=${cat}`, { scroll: false });
  };

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = TOOLS_REGISTRY.filter((tool) => {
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

    if (sortBy === "az") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "usage") {
      return [...list].sort(
        (a, b) => (usageCounts[b.id] ?? 0) - (usageCounts[a.id] ?? 0)
      );
    }
    return list;
  }, [query, selectedCategory, favorites, sortBy, usageCounts]);

  const quickTools = useMemo(
    () =>
      QUICK_PICKS.map((id) => TOOLS_REGISTRY.find((t) => t.id === id)).filter(
        Boolean
      ),
    []
  );

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Bento Header Grid */}
      <section className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Main Search & Hero Bento Tile */}
        <div className="bento-card flex flex-col justify-between p-5 lg:col-span-7">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-600/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-cyan-400/15 dark:text-cyan-300">
              <Zap className="h-3 w-3" />
              <span>All-in-One Everyday Utility Hub</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Fast, private browser utilities—zero server uploads.
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Search {TOOLS_REGISTRY.length} tools across {TOOL_CATEGORIES.length} categories: PDFs,
              passport photos, A4 stationery, invoices, converters, OCR, device
              checks & HTML5 games.
            </p>
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-cyan-400/70" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools (merge pdf, passport, invoice, qr, bigha, ocr)..."
              className="w-full rounded-xl border border-black/[0.08] bg-[#f5f5f7] py-2.5 pl-10 pr-20 text-sm text-slate-900 outline-none transition focus:border-brand-600 focus:bg-white dark:border-cyan-500/25 dark:bg-slate-950/80 dark:text-white dark:focus:border-cyan-400"
            />
            <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="hidden rounded-md border border-black/10 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 sm:inline-block dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300/70">
                  Ctrl K
                </kbd>
              )}
            </div>
          </div>
        </div>

        {/* Quick-Launch Bento Tile */}
        <div className="bento-card flex flex-col justify-between p-4 lg:col-span-3">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-cyan-300/80">
              Quick Launch
            </span>
            <Layers className="h-3.5 w-3.5 text-slate-400 dark:text-cyan-400" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {quickTools.map((qt) => {
              if (!qt) return null;
              const QIcon = qt.icon;
              return (
                <Link
                  key={qt.id}
                  href={qt.route}
                  className="flex items-center gap-2 rounded-xl border border-black/[0.05] bg-[#f5f5f7]/80 p-2 text-xs font-semibold text-slate-800 transition hover:border-brand-600/30 hover:bg-white dark:border-cyan-500/15 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-cyan-400/50 dark:hover:text-cyan-200"
                >
                  <QIcon className="h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-cyan-400" />
                  <span className="truncate">{qt.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Privacy & Stats Bento Tile */}
        <div className="bento-card flex flex-col justify-between p-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-cyan-300/80">
              Architecture
            </span>
            <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-cyan-400" />
          </div>
          <div className="my-2">
            <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {TOOLS_REGISTRY.length}
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Local browser tools
            </p>
          </div>
          <div className="rounded-xl bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 dark:bg-cyan-500/10 dark:text-cyan-300">
            0 KB uploaded to server
          </div>
        </div>
      </section>

      {/* Compact Mobile / Quick Category Filter Strip */}
      <section className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
        <button
          type="button"
          onClick={() => selectCategory("all")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            selectedCategory === "all"
              ? "bg-brand-600 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
              : "bento-card text-slate-600 dark:text-slate-300"
          }`}
        >
          All ({TOOLS_REGISTRY.length})
        </button>
        <button
          type="button"
          onClick={() => selectCategory("favorites")}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            selectedCategory === "favorites"
              ? "bg-amber-500 text-white"
              : "bento-card text-slate-600 dark:text-slate-300"
          }`}
        >
          <Star className="h-3 w-3" />
          <span>Favorites ({favorites.length})</span>
        </button>
        {TOOL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => selectCategory(cat.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat.id
                ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                : "bento-card text-slate-600 dark:text-slate-300"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${cat.accentColor}`} />
            <span>{cat.shortLabel}</span>
          </button>
        ))}
      </section>

      {/* Active Filter Status & Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing{" "}
          <strong className="text-slate-900 dark:text-white">
            {filteredTools.length}
          </strong>{" "}
          {filteredTools.length === 1 ? "utility" : "utilities"}
          {selectedCategory !== "all" &&
            selectedCategory !== "favorites" &&
            ` in ${CATEGORY_MAP[selectedCategory].label}`}
          {selectedCategory === "favorites" && " in Favorites"}
        </span>

        <div className="flex items-center gap-2.5">
          {(query || selectedCategory !== "all") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                selectCategory("all");
              }}
              className="font-semibold text-brand-600 hover:underline dark:text-cyan-400"
            >
              Reset filters
            </button>
          )}

          <div className="bento-card inline-flex items-center gap-1 p-0.5">
            <ArrowDownWideNarrow className="ml-2 h-3.5 w-3.5 text-slate-400 dark:text-cyan-400" />
            {(
              [
                ["usage", "Most Used"],
                ["default", "Default"],
                ["az", "A–Z"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSortBy(id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  sortBy === id
                    ? "bg-brand-600 text-white dark:bg-cyan-500/25 dark:text-cyan-200"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Bento Tool Grid */}
      {filteredTools.length === 0 ? (
        <div className="bento-card p-12 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {selectedCategory === "favorites"
              ? "You haven't favorited any tools yet. Click the star icon on any bento tile to pin it here."
              : "No tools matched your search query."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => {
            const Icon = tool.icon;
            const cat = CATEGORY_MAP[tool.category];
            const isFav = favorites.includes(tool.id);

            return (
              <div
                key={tool.id}
                className="bento-card bento-card-hover group relative flex flex-col justify-between p-4"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600/10 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-cyan-500/15 dark:text-cyan-300 dark:group-hover:bg-cyan-400 dark:group-hover:text-slate-950">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${cat.accentColor}`}
                        />
                        {cat.shortLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(tool.id)}
                      className="rounded-lg p-1 text-slate-400 transition hover:bg-black/[0.05] hover:text-amber-500 dark:hover:bg-white/[0.08]"
                      aria-label={
                        isFav ? "Remove from favorites" : "Add to favorites"
                      }
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          isFav
                            ? "fill-amber-400 text-amber-500"
                            : "text-slate-400"
                        }`}
                      />
                    </button>
                  </div>

                  <Link href={tool.route} className="block">
                    <h2 className="text-sm font-bold tracking-tight text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-cyan-300">
                      {tool.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {tool.description}
                    </p>
                  </Link>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-black/[0.05] pt-2.5 dark:border-cyan-500/10">
                  <Link
                    href={tool.route}
                    className="inline-flex w-full items-center justify-between text-[11px] font-semibold text-brand-600 dark:text-cyan-400"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span>{tool.category === "games" ? "Play Game" : "Launch Tool"}</span>
                      {(usageCounts[tool.id] ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-orange-600 dark:bg-orange-400/15 dark:text-orange-300">
                          <Flame className="h-2.5 w-2.5" />
                          {usageCounts[tool.id]}
                        </span>
                      )}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
