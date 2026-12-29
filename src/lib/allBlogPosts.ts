import type { BlogPost } from "@/lib/blogTypes";
import { EVERGREEN_POSTS } from "@/lib/evergreenPosts";
import autoPostsRaw from "@/content/auto-posts/posts.json";

const AUTO_POSTS = (autoPostsRaw as unknown as BlogPost[]) ?? [];

export function getAllBlogPosts(): BlogPost[] {
  const seen = new Set<string>();
  const combined: BlogPost[] = [];
  for (const post of [...AUTO_POSTS, ...EVERGREEN_POSTS]) {
    if (!post?.slug || seen.has(post.slug)) continue;
    seen.add(post.slug);
    combined.push(post);
  }
  return combined;
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return getAllBlogPosts().find((p) => p.slug === slug);
}

export function getAutoPostsCount(): number {
  return AUTO_POSTS.length;
}
