import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LiveBlogArticleClient } from "@/components/blog/LiveBlogArticleClient";

export const metadata: Metadata = {
  title: "Live Trending Deep-Dive — UtilityHub Blog",
  description:
    "Read live Google Trends RSS stories and product deep-dives with pros, cons, ratings, and conclusions.",
};

export default function LiveBlogPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-slate-500">
          Loading article...
        </div>
      }
    >
      <LiveBlogArticleClient />
    </Suspense>
  );
}
