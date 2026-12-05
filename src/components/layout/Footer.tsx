import React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-500" />
          <span>
            Privacy-first architecture: All files, PDFs, images, and media are
            processed 100% locally in your browser.
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-slate-900 dark:hover:text-white">
            All Tools
          </Link>
          <Link
            href="/admin"
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Admin
          </Link>
          <span>© {new Date().getFullYear()} UtilityHub</span>
        </div>
      </div>
    </footer>
  );
}
