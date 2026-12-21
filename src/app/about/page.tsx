import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Gamepad2, Wrench, Zap } from "lucide-react";
import { GAMES_LIST, TOOLS_REGISTRY } from "@/config/toolsRegistry";

export const metadata: Metadata = {
  title: "About — UtilityHub",
  description:
    "About UtilityHub: a fast, privacy-first collection of everyday browser utilities and free HTML5 arcade games.",
};

export default function AboutPage() {
  const utilityCount = TOOLS_REGISTRY.length - GAMES_LIST.length;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="bento-card space-y-6 p-6 sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-cyan-400">
            About Us
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            About UtilityHub
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            UtilityHub is a fast, free, browser-based workspace built to replace
            cluttered single-purpose websites. Every tool and game runs directly
            inside your browser with zero software installs and zero server-side
            file storage.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-black/[0.06] bg-slate-50 p-4 dark:border-cyan-500/20 dark:bg-slate-900/70">
            <Wrench className="h-5 w-5 text-brand-600 dark:text-cyan-400" />
            <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              {utilityCount}+ Tools
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              PDFs, passport photos, OCR, A4 printables, invoices &amp; converters.
            </p>
          </div>
          <div className="rounded-2xl border border-black/[0.06] bg-slate-50 p-4 dark:border-cyan-500/20 dark:bg-slate-900/70">
            <Gamepad2 className="h-5 w-5 text-pink-500" />
            <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              {GAMES_LIST.length} Games
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Free instant HTML5 puzzles, runners, kart arena, rhythm &amp; trivia.
            </p>
          </div>
          <div className="rounded-2xl border border-black/[0.06] bg-slate-50 p-4 dark:border-cyan-500/20 dark:bg-slate-900/70">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              0 KB Uploaded
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Client-side processing keeps your private documents on your device.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
          >
            <Zap className="h-3.5 w-3.5" />
            Explore All Tools
          </Link>
          <Link
            href="/games"
            className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200"
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Open Games Arcade
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
