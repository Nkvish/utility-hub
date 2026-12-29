"use client";

import React from "react";
import Link from "next/link";
import {
  Sun,
  Moon,
  LogIn,
  LogOut,
  ShieldCheck,
  User as UserIcon,
  Menu,
  Sparkles,
  Gamepad2,
  Newspaper,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/components/layout/ThemeProvider";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { GAMES_LIST } from "@/config/toolsRegistry";

export function Navbar({ onOpenSidebar }: { onOpenSidebar?: () => void }) {
  const { user, profile, openAuthModal, signOut, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-black/[0.06] bg-white/75 backdrop-blur-2xl dark:border-cyan-500/15 dark:bg-[#070b1a]/80">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          {onOpenSidebar && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-slate-700 hover:bg-slate-50 lg:hidden dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          <Link href="/" className="lg:hidden">
            <BrandLogo size={30} showText />
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-black/[0.06] bg-white/80 px-3 py-1 text-[11px] font-medium text-slate-600 lg:inline-flex dark:border-cyan-500/20 dark:bg-slate-900/70 dark:text-cyan-200/90">
            <Sparkles className="h-3 w-3 text-brand-600 dark:text-cyan-400" />
            <span>Zero Server File Storage • 100% In-Browser</span>
          </div>

          <Link
            href="/games"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-500 to-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90"
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>Games</span>
            <span className="hidden rounded-full bg-white/25 px-1.5 py-0.2 text-[10px] sm:inline">
              {GAMES_LIST.length}
            </span>
          </Link>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90"
          >
            <Newspaper className="h-3.5 w-3.5" />
            <span>Blog</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-600/20 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:border-fuchsia-500/30 dark:bg-fuchsia-950/40 dark:text-fuchsia-300 dark:hover:bg-fuchsia-900/50"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-slate-600 transition hover:bg-slate-100 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300 dark:hover:border-cyan-400/50"
            aria-label="Toggle color theme"
            title={
              theme === "dark"
                ? "Switch to Apple Light UI"
                : "Switch to Neon Cyber UI"
            }
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          {loading ? (
            <div className="h-8 w-20 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1.5 rounded-xl border border-black/[0.06] bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 md:flex dark:border-cyan-500/20 dark:bg-slate-900 dark:text-slate-200">
                <UserIcon className="h-3.5 w-3.5 text-brand-600 dark:text-cyan-400" />
                <span className="max-w-[150px] truncate">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-600 dark:shadow-[0_0_16px_-4px_rgba(34,211,238,0.5)]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
