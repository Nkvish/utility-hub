"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { CATEGORY_MAP, type ToolDefinition } from "@/config/toolsRegistry";
import { useAuth } from "@/context/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";

export { useFavorites };

export function ToolShell({
  tool,
  children,
}: {
  tool: ToolDefinition;
  children: React.ReactNode;
}) {
  const { favorites, toggleFavorite } = useFavorites();
  const { user, openAuthModal } = useAuth();
  const category = CATEGORY_MAP[tool.category];
  const Icon = tool.icon;
  const isFav = favorites.includes(tool.id);

  const isGame = tool.category === "games";

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            href={isGame ? "/games" : `/?category=${tool.category}`}
            className="bento-card inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isGame ? "All Games" : "Back"}</span>
          </Link>
          {category && (
            <span className="rounded-full bg-brand-600/10 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-cyan-400/15 dark:text-cyan-300">
              {category.label}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isGame ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Free to Play • Scores Saved Locally
            </span>
          ) : user ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Signed in — Ready
            </span>
          ) : (
            <button
              type="button"
              onClick={() =>
                openAuthModal(
                  "Sign in with your email to run, generate, or download with any tool."
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300"
            >
              <Lock className="h-3.5 w-3.5" />
              Sign in required to Run
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleFavorite(tool.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isFav
                ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300"
                : "bento-card text-slate-600 dark:text-slate-300"
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                isFav ? "fill-amber-400 text-amber-500" : ""
              }`}
            />
            <span>{isFav ? "Favorited" : "Favorite"}</span>
          </button>
        </div>
      </div>

      <div className="bento-card no-print mb-5 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0071e3] to-[#22d3ee] text-white shadow-sm dark:shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                {tool.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {tool.description}
              </p>
            </div>
          </div>
          <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-black/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:bg-cyan-500/10 dark:text-cyan-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 dark:text-cyan-400" />
            <span>100% Browser-Side</span>
          </div>
        </div>
      </div>

      <div className="bento-card p-5 sm:p-6">{children}</div>
    </div>
  );
}
