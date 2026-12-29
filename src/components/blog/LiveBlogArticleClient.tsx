"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import type { BlogPost, TrendItem } from "@/lib/blogTypes";
import { EVERGREEN_POSTS } from "@/lib/evergreenPosts";
import { BlogArticleView } from "@/components/blog/BlogArticleView";

export function LiveBlogArticleClient() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic") || "";
  const geo = searchParams.get("geo") || "US";
  const slug = searchParams.get("slug") || "";
  const isCustom = searchParams.get("custom") === "1";

  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!topic) {
        setError("No trending topic selected.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      let cachedTrend: TrendItem | undefined;
      if (slug && !isCustom) {
        try {
          const raw = sessionStorage.getItem(`utilityhub_trend_${slug}`);
          if (raw) cachedTrend = JSON.parse(raw) as TrendItem;
        } catch {
          // ignore
        }
      }

      try {
        const res = await fetch("/api/blog/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            cachedTrend ? { trend: cachedTrend, geo } : { topic, geo }
          ),
        });
        if (!res.ok) throw new Error("Generation failed");
        const data = (await res.json()) as { post: BlogPost };
        if (active) setPost(data.post);
      } catch {
        if (active) setError("Could not load this blog post right now. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [topic, geo, slug, isCustom]);

  if (loading) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-3 px-4 py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600/10 text-brand-600 dark:bg-cyan-500/15 dark:text-cyan-300">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Writing your deep-dive blog post...
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Pulling live details, structuring pros &amp; cons, rating meters, and animated visuals for &ldquo;{topic}&rdquo;.
        </p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-16 text-center">
        <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
          {error || "Article not found."}
        </p>
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog Hub
        </Link>
      </div>
    );
  }

  return (
    <BlogArticleView post={post} relatedPosts={EVERGREEN_POSTS.slice(0, 2)} />
  );
}
