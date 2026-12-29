"use client";

import React from "react";
import type { BlogCategory } from "@/lib/blogTypes";

const CATEGORY_THEME: Record<
  BlogCategory,
  {
    grad: string;
    accent: string;
    badge: string;
    label: string;
    emoji: string;
  }
> = {
  product: {
    grad: "from-violet-600 via-indigo-700 to-cyan-600",
    accent: "#22d3ee",
    badge: "bg-violet-500/90 text-white",
    label: "Product Deep Dive",
    emoji: "📦",
  },
  tech: {
    grad: "from-slate-900 via-sky-900 to-cyan-700",
    accent: "#38bdf8",
    badge: "bg-sky-500/90 text-white",
    label: "Tech & AI",
    emoji: "⚡",
  },
  travel: {
    grad: "from-sky-500 via-blue-600 to-indigo-800",
    accent: "#7dd3fc",
    badge: "bg-sky-400/95 text-slate-950",
    label: "Travel Guide",
    emoji: "✈️",
  },
  country: {
    grad: "from-teal-600 via-emerald-700 to-slate-900",
    accent: "#5eead4",
    badge: "bg-teal-400/95 text-slate-950",
    label: "Country Insight",
    emoji: "🌍",
  },
  knowledge: {
    grad: "from-indigo-600 via-purple-700 to-fuchsia-800",
    accent: "#c4b5fd",
    badge: "bg-indigo-500/90 text-white",
    label: "Knowledge & Science",
    emoji: "🧠",
  },
  finance: {
    grad: "from-emerald-600 via-green-700 to-slate-900",
    accent: "#86efac",
    badge: "bg-emerald-500/95 text-slate-950",
    label: "Finance & Money",
    emoji: "💰",
  },
  politics: {
    grad: "from-slate-800 via-blue-900 to-indigo-950",
    accent: "#93c5fd",
    badge: "bg-blue-400/95 text-slate-950",
    label: "Politics & Policy",
    emoji: "🏛️",
  },
  business: {
    grad: "from-amber-700 via-slate-800 to-cyan-900",
    accent: "#fcd34d",
    badge: "bg-amber-400/95 text-slate-950",
    label: "Business & Leaders",
    emoji: "💼",
  },
  lifestyle: {
    grad: "from-rose-500 via-orange-500 to-amber-600",
    accent: "#fed7aa",
    badge: "bg-rose-500/90 text-white",
    label: "Health & Lifestyle",
    emoji: "🌿",
  },
  sports: {
    grad: "from-emerald-700 via-teal-800 to-slate-900",
    accent: "#34d399",
    badge: "bg-emerald-500/90 text-white",
    label: "Sports",
    emoji: "🏆",
  },
  entertainment: {
    grad: "from-pink-600 via-fuchsia-700 to-indigo-900",
    accent: "#f472b6",
    badge: "bg-pink-500/90 text-white",
    label: "Entertainment",
    emoji: "🎬",
  },
  guide: {
    grad: "from-amber-600 via-orange-600 to-rose-700",
    accent: "#fbbf24",
    badge: "bg-amber-500/90 text-slate-950",
    label: "Editorial Guide",
    emoji: "✨",
  },
  news: {
    grad: "from-blue-700 via-indigo-800 to-slate-900",
    accent: "#60a5fa",
    badge: "bg-blue-500/90 text-white",
    label: "Trending Story",
    emoji: "🔥",
  },
};

export function getCategoryMeta(category: BlogCategory) {
  return CATEGORY_THEME[category] ?? CATEGORY_THEME.news;
}

/**
 * Animated editorial hero frame:
 * - Renders the real Google Trends image with a blurred ambient backdrop & gentle Ken Burns motion when available.
 * - Falls back to bespoke animated floating SVG artwork tailored to the article category.
 */
export function BlogVisual({
  category,
  title,
  picture,
  pictureSource,
  compact = false,
  className = "",
}: {
  category: BlogCategory;
  title: string;
  picture?: string;
  pictureSource?: string;
  compact?: boolean;
  className?: string;
}) {
  const meta = getCategoryMeta(category);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${meta.grad} ${
        compact ? "h-44" : "h-64 sm:h-80"
      } ${className}`}
    >
      {picture ? (
        <>
          {/* Ambient blurred background for crisp small thumbnails */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={picture}
            alt=""
            aria-hidden="true"
            className="h-full w-full scale-110 object-cover opacity-50 blur-xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
          {/* Foreground animated image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={picture}
            alt={title}
            className="animate-blog-kenburns absolute inset-0 mx-auto h-full w-full object-cover object-center opacity-95"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
          {pictureSource && !compact && (
            <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-medium text-white/85 backdrop-blur-sm">
              Image: {pictureSource}
            </span>
          )}
        </>
      ) : (
        <>
          {/* Animated Ambient Orbs & Geometric Editorial SVG */}
          <div
            className="animate-blog-float absolute -left-10 -top-10 h-44 w-44 rounded-full opacity-25 blur-2xl"
            style={{ backgroundColor: meta.accent }}
          />
          <div
            className="animate-blog-float absolute -bottom-12 -right-8 h-52 w-52 rounded-full opacity-20 blur-3xl"
            style={{ backgroundColor: "#ffffff", animationDelay: "1.8s" }}
          />

          {/* Decorative animated vector scene */}
          <svg
            viewBox="0 0 600 260"
            className="absolute inset-0 h-full w-full opacity-30"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id={`line-${category}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
                <stop offset="100%" stopColor={meta.accent} stopOpacity="0.2" />
              </linearGradient>
            </defs>
            <path
              d="M-20,190 Q120,110 260,165 T620,120"
              fill="none"
              stroke={`url(#line-${category})`}
              strokeWidth="2.5"
            />
            <path
              d="M-20,220 Q160,150 320,200 T620,165"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <circle cx="110" cy="70" r="38" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
            <circle cx="495" cy="84" r="56" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
            <rect x="430" y="150" width="90" height="58" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" />
            <rect x="65" y="138" width="120" height="14" rx="7" fill="rgba(255,255,255,0.18)" />
            <rect x="65" y="160" width="84" height="10" rx="5" fill="rgba(255,255,255,0.12)" />
          </svg>

          <div className="relative z-10 flex h-full flex-col items-center justify-center p-5 text-center text-white">
            <div
              className={`animate-blog-float flex items-center justify-center rounded-3xl border border-white/25 bg-white/15 shadow-2xl backdrop-blur-md ${
                compact ? "h-16 w-16 text-3xl" : "h-24 w-24 text-5xl"
              }`}
            >
              {meta.emoji}
            </div>
            {!compact && (
              <p className="mt-4 max-w-md line-clamp-2 text-sm font-semibold text-white/90 drop-shadow">
                {meta.label} · Animated Editorial Feature
              </p>
            )}
          </div>
        </>
      )}

      {/* Top Category Pill */}
      <span
        className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-sm ${meta.badge}`}
      >
        {meta.label}
      </span>
    </div>
  );
}
