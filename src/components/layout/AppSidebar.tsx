"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutGrid,
  Star,
  ShieldCheck,
  Sun,
  Moon,
  LogIn,
  LogOut,
  User as UserIcon,
  X,
  Newspaper,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { TOOL_CATEGORIES, TOOLS_REGISTRY } from "@/config/toolsRegistry";
import { useFavorites } from "@/hooks/useFavorites";
import { useTheme } from "@/components/layout/ThemeProvider";
import { useAuth } from "@/context/AuthContext";

export function AppSidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCat = searchParams.get("category");
  const { favorites } = useFavorites();
  const { theme, toggleTheme } = useTheme();
  const { user, profile, openAuthModal, signOut } = useAuth();

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const tool of TOOLS_REGISTRY) {
      counts[tool.category] = (counts[tool.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const isHome = pathname === "/";
  const isAllActive = isHome && !activeCat;
  const isFavActive = isHome && activeCat === "favorites";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white/90 backdrop-blur-2xl dark:bg-[#080d1d]/95">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-black/[0.06] px-4 dark:border-cyan-500/15">
        <Link href="/" onClick={onCloseMobile} className="block">
          <BrandLogo size={34} showText />
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-cyan-400/70">
            Workspace
          </p>
          <Link
            href="/"
            onClick={onCloseMobile}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
              isAllActive
                ? "bg-brand-600 text-white shadow-sm dark:bg-cyan-500/20 dark:text-cyan-300 dark:ring-1 dark:ring-cyan-400/40"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <LayoutGrid className="h-4 w-4" />
              <span>All Tools</span>
            </span>
            <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] dark:bg-white/10">
              {TOOLS_REGISTRY.length}
            </span>
          </Link>

          <Link
            href="/?category=favorites"
            onClick={onCloseMobile}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
              isFavActive
                ? "bg-amber-500 text-white shadow-sm dark:bg-amber-500/20 dark:text-amber-300 dark:ring-1 dark:ring-amber-400/40"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <Star
                className={`h-4 w-4 ${
                  isFavActive ? "fill-current" : "text-amber-500"
                }`}
              />
              <span>Favorites</span>
            </span>
            <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] dark:bg-white/10">
              {favorites.length}
            </span>
          </Link>

          <Link
            href="/blog"
            onClick={onCloseMobile}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
              pathname.startsWith("/blog")
                ? "bg-orange-500 text-white shadow-sm dark:bg-orange-500/20 dark:text-orange-300 dark:ring-1 dark:ring-orange-400/40"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <Newspaper
                className={`h-4 w-4 ${
                  pathname.startsWith("/blog") ? "" : "text-orange-500"
                }`}
              />
              <span>Blog &amp; Trends</span>
            </span>
            <span className="rounded-full bg-orange-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-orange-600 dark:text-orange-300">
              RSS
            </span>
          </Link>

          {profile?.role === "admin" && (
            <Link
              href="/admin"
              onClick={onCloseMobile}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                pathname === "/admin"
                  ? "bg-brand-600 text-white shadow-sm dark:bg-fuchsia-500/20 dark:text-fuchsia-300 dark:ring-1 dark:ring-fuchsia-400/40"
                  : "text-indigo-700 hover:bg-indigo-50 dark:text-fuchsia-300 dark:hover:bg-fuchsia-950/30"
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4" />
                <span>Admin Analytics</span>
              </span>
            </Link>
          )}
        </div>

        {/* 12 Categories */}
        <div className="space-y-1">
          <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-cyan-400/70">
            Categories
          </p>
          {TOOL_CATEGORIES.map((cat) => {
            const isGames = cat.id === "games";
            const active = isGames
              ? pathname === "/games" ||
                pathname.startsWith("/tools/game-") ||
                (isHome && activeCat === "games")
              : isHome && activeCat === cat.id;
            return (
              <Link
                key={cat.id}
                href={isGames ? "/games" : `/?category=${cat.id}`}
                onClick={onCloseMobile}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-slate-900 text-white shadow-sm dark:bg-cyan-500/20 dark:text-cyan-200 dark:ring-1 dark:ring-cyan-400/40"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${cat.accentColor}`}
                  />
                  <span className="truncate">{cat.shortLabel}</span>
                </span>
                <span className="text-[10px] opacity-60">
                  {categoryCounts[cat.id] ?? 0}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Theme & Account Footer */}
      <div className="space-y-2.5 border-t border-black/[0.06] p-3 dark:border-cyan-500/15">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-between rounded-xl border border-black/[0.06] bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-cyan-500/20 dark:bg-slate-900/90 dark:text-cyan-200 dark:hover:border-cyan-400/50"
        >
          <span className="inline-flex items-center gap-2">
            {theme === "dark" ? (
              <Moon className="h-3.5 w-3.5 text-cyan-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            )}
            <span>{theme === "dark" ? "Neon Cyber UI" : "Apple Light UI"}</span>
          </span>
          <span className="rounded-md bg-black/5 px-1.5 py-0.5 text-[10px] dark:bg-cyan-500/15 dark:text-cyan-300">
            Switch
          </span>
        </button>

        {user ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-slate-50 px-3 py-2 dark:border-cyan-500/20 dark:bg-slate-900/90">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white dark:bg-cyan-500/25 dark:text-cyan-300">
                <UserIcon className="h-3.5 w-3.5" />
              </div>
              <span className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                {user.email}
              </span>
            </div>
            <button
              type="button"
              onClick={signOut}
              title="Sign Out"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              openAuthModal();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-600 dark:shadow-[0_0_20px_-4px_rgba(34,211,238,0.5)]"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In / Free Account</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-black/[0.06] lg:sticky lg:top-0 lg:block lg:h-screen dark:border-cyan-500/15">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-black/[0.06] shadow-2xl dark:border-cyan-500/20">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
