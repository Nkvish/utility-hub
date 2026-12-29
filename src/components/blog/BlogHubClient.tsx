"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Flame,
  Newspaper,
  RefreshCw,
  Search,
  Sparkles,
  ArrowRight,
  Globe2,
  Clock,
  Star,
  Loader2,
} from "lucide-react";
import {
  BLOG_REGIONS,
  type BlogPost,
  type BlogRegionCode,
  type TrendItem,
} from "@/lib/blogTypes";
import { BlogVisual, getCategoryMeta } from "@/components/blog/BlogVisual";
import { AdSlot } from "@/components/tools/games/shared";

export function BlogHubClient({
  evergreenPosts,
  initialTrends,
  initialSource,
}: {
  evergreenPosts: BlogPost[];
  initialTrends: TrendItem[];
  initialSource: "live" | "fallback";
}) {
  const router = useRouter();
  const [geo, setGeo] = useState<BlogRegionCode>("US");
  const [trends, setTrends] = useState<TrendItem[]>(initialTrends);
  const [source, setSource] = useState<"live" | "fallback">(initialSource);
  const [loadingTrends, setLoadingTrends] = useState(false);
  const [tab, setTab] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [generating, setGenerating] = useState(false);

  const loadTrends = async (nextGeo: BlogRegionCode) => {
    setGeo(nextGeo);
    setLoadingTrends(true);
    try {
      const res = await fetch(`/api/trends?geo=${nextGeo}`);
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as {
        items: TrendItem[];
        source: "live" | "fallback";
      };
      setTrends(data.items);
      setSource(data.source);
    } catch {
      // keep existing trends
    } finally {
      setLoadingTrends(false);
    }
  };

  useEffect(() => {
    // Warm up live trends silently if SSR used fallback
    if (initialSource === "fallback") {
      loadTrends("US");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openTrendArticle = (item: TrendItem) => {
    try {
      sessionStorage.setItem(
        `utilityhub_trend_${item.slug}`,
        JSON.stringify(item)
      );
    } catch {
      // ignore storage errors
    }
    router.push(
      `/blog/live?topic=${encodeURIComponent(item.title)}&geo=${item.geo}&slug=${encodeURIComponent(item.slug)}`
    );
  };

  const generateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const t = customTopic.trim();
    if (!t) return;
    setGenerating(true);
    router.push(`/blog/live?topic=${encodeURIComponent(t)}&geo=${geo}&custom=1`);
  };

  const filteredTrends = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trends.filter((t) => {
      if (tab === "guide") return false;
      if (tab === "product" && !t.isProduct && t.category !== "tech") return false;
      if (
        tab !== "all" &&
        tab !== "trends" &&
        tab !== "product" &&
        t.category !== tab
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.news.some((n) => n.title.toLowerCase().includes(q))
      );
    });
  }, [trends, tab, query]);

  const filteredEvergreen = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evergreenPosts.filter((p) => {
      if (tab === "trends") return false;
      if (tab === "product" && !p.isProduct && p.category !== "tech") return false;
      if (tab !== "all" && tab !== "product" && p.category !== tab) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((tg) => tg.toLowerCase().includes(q))
      );
    });
  }, [evergreenPosts, tab, query]);

  const featured = evergreenPosts[0];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <section className="animate-blog-fade-up bento-card overflow-hidden p-5 sm:p-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-[11px] font-bold text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">
                <Flame className="h-3.5 w-3.5" />
                Live Google Trends RSS Blog
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  source === "live"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {source === "live" ? "Live Feed Connected" : "Curated Fallback"}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Trending Deep-Dives, Honest Product Reviews &amp; Guides
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Automatically pulls today&apos;s top Google Search trends via RSS and
              turns any story or product into a human-style blog post with animated
              visuals, pros &amp; cons, specs, FAQs, and a clear verdict.
            </p>

            {/* Instant Deep-Dive Generator Form */}
            <form
              onSubmit={generateCustom}
              className="flex flex-col gap-2 pt-1 sm:flex-row"
            >
              <div className="relative flex-1">
                <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600 dark:text-cyan-400" />
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Write a deep-dive blog on any product or topic (e.g. DJI Mini 4 Pro)..."
                  className="w-full rounded-xl border border-black/[0.08] bg-[#f5f5f7] py-2.5 pl-10 pr-3 text-xs text-slate-900 outline-none focus:border-brand-600 focus:bg-white dark:border-cyan-500/25 dark:bg-slate-950 dark:text-white dark:focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                disabled={generating || !customTopic.trim()}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50 dark:bg-cyan-500 dark:text-slate-950"
              >
                {generating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Newspaper className="h-3.5 w-3.5" />
                )}
                <span>Write Blog</span>
              </button>
            </form>
          </div>

          {featured && (
            <Link
              href={`/blog/${featured.slug}`}
              className="group block lg:col-span-5"
            >
              <BlogVisual
                category={featured.category}
                title={featured.title}
                picture={featured.picture}
                compact
                className="h-52 shadow-lg transition group-hover:scale-[1.01]"
              />
              <p className="mt-2.5 flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-cyan-300">
                <span className="truncate">{featured.title}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </p>
            </Link>
          )}
        </div>
      </section>

      {/* Filters + Region Selector */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["all", "All"],
              ["trends", "🔥 Hot Trends"],
              ["product", "📦 Tech & Products"],
              ["travel", "✈️ Travel"],
              ["country", "🌍 Country Insights"],
              ["knowledge", "🧠 Knowledge"],
              ["finance", "💰 Finance"],
              ["politics", "🏛 Politics"],
              ["business", "💼 Business"],
              ["lifestyle", "🌿 Lifestyle"],
              ["sports", "🏆 Sports"],
              ["entertainment", "🎬 Entertainment"],
              ["guide", "✨ Guides"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                tab === id
                  ? "bg-slate-900 text-white dark:bg-cyan-500/25 dark:text-cyan-200 dark:ring-1 dark:ring-cyan-400/40"
                  : "bento-card text-slate-600 hover:bg-white dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search blog..."
              className="w-40 rounded-xl border border-black/[0.08] bg-white py-1.5 pl-8 pr-2.5 text-xs dark:border-cyan-500/25 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs dark:border-cyan-500/25 dark:bg-slate-900">
            <Globe2 className="h-3.5 w-3.5 text-brand-600 dark:text-cyan-400" />
            <select
              value={geo}
              onChange={(e) => loadTrends(e.target.value as BlogRegionCode)}
              className="bg-transparent font-semibold text-slate-700 outline-none dark:text-slate-200"
              aria-label="Google Trends Region"
            >
              {BLOG_REGIONS.map((r) => (
                <option key={r.code} value={r.code} className="dark:bg-slate-900">
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => loadTrends(geo)}
            disabled={loadingTrends}
            className="bento-card flex h-8 w-8 items-center justify-center text-slate-600 hover:text-brand-600 dark:text-cyan-300"
            aria-label="Refresh RSS Feed"
            title="Refresh Google Trends RSS"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingTrends ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Policy-Safe Top Banner Slot */}
      <AdSlot label="Blog Hub Top Banner / Sponsor Slot" />

      {/* Live Google Trends RSS Section */}
      {filteredTrends.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <Flame className="h-4 w-4 text-orange-500" />
              Today&apos;s Top Google Searches ({geo}) — Click Any Topic to Read Full Blog
            </h2>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {filteredTrends.length} topics
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTrends.map((item, idx) => {
              const meta = getCategoryMeta(item.category);
              return (
                <button
                  key={`${item.slug}-${idx}`}
                  type="button"
                  onClick={() => openTrendArticle(item)}
                  className="animate-blog-fade-up bento-card bento-card-hover group flex flex-col overflow-hidden p-3 text-left"
                  style={{ animationDelay: `${Math.min(idx * 50, 300)}ms` }}
                >
                  <BlogVisual
                    category={item.category}
                    title={item.title}
                    picture={item.picture}
                    compact
                  />
                  <div className="flex flex-1 flex-col justify-between pt-3">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-bold">
                        <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-orange-700 dark:text-orange-300">
                          {item.traffic} searches
                        </span>
                        <span className="uppercase tracking-wider text-slate-400">
                          {item.isProduct ? "Pros & Cons Review" : meta.label}
                        </span>
                      </div>
                      <h3 className="line-clamp-2 text-sm font-extrabold text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-cyan-300">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {item.news[0]?.title ||
                          `Full breakdown, takeaways, pros & cons and verdict for ${item.title}.`}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5 text-[11px] font-bold text-brand-600 dark:border-cyan-500/10 dark:text-cyan-400">
                      <span>Read Full Blog Post</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Evergreen Deep-Dive Product Reviews & Guides */}
      {filteredEvergreen.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <Star className="h-4 w-4 text-amber-500" />
            Featured Articles, Deep-Dives &amp; Guides ({filteredEvergreen.length})
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvergreen.map((post, idx) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="animate-blog-fade-up bento-card bento-card-hover group flex flex-col overflow-hidden p-3"
                style={{ animationDelay: `${Math.min(idx * 60, 300)}ms` }}
              >
                <BlogVisual
                  category={post.category}
                  title={post.title}
                  picture={post.picture}
                  compact
                />
                <div className="flex flex-1 flex-col justify-between pt-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {post.readMinutes} min read
                      </span>
                      {post.overallScore && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                          Score {post.overallScore.toFixed(1)}/10
                        </span>
                      )}
                    </div>
                    <h3 className="line-clamp-2 text-sm font-extrabold text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-cyan-300">
                      {post.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5 text-[11px] font-bold text-brand-600 dark:border-cyan-500/10 dark:text-cyan-400">
                    <span>
                      {post.isProduct ? "Read Review & Pros/Cons" : "Read Guide"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Ad Slot */}
      <AdSlot label="Blog Hub Footer Banner / Sponsor Slot" />
    </div>
  );
}
