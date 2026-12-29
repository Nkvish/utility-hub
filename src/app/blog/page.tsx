import type { Metadata } from "next";
import { EVERGREEN_POSTS } from "@/lib/evergreenPosts";
import { fetchGoogleTrends } from "@/lib/trends";
import { BlogHubClient } from "@/components/blog/BlogHubClient";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Blog & Google Trends Deep-Dives — UtilityHub",
  description:
    "Live Google Trends RSS blog covering hot topics, technology & product reviews, travel guides, country insights, science & knowledge, personal finance, and lifestyle.",
};

export default async function BlogPage() {
  const { items, source } = await fetchGoogleTrends("US");
  return (
    <BlogHubClient
      evergreenPosts={EVERGREEN_POSTS}
      initialTrends={items}
      initialSource={source}
    />
  );
}
