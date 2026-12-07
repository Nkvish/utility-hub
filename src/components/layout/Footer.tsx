import React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-black/[0.06] bg-white/60 py-6 backdrop-blur-md dark:border-cyan-500/15 dark:bg-[#070b1a]/70">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-500 dark:text-cyan-400" />
          <span>
            Privacy-first architecture: All files, PDFs, images, and media are
            processed 100% locally in your browser.
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-slate-900 dark:hover:text-cyan-300">
            All Tools
          </Link>
          <Link
            href="/admin"
            className="hover:text-slate-900 dark:hover:text-cyan-300"
          >
            Admin
          </Link>
          <span>© {new Date().getFullYear()} UtilityHub</span>
        </div>
      </div>
    </footer>
  );
}
