export type BlogCategory =
  | "product"
  | "tech"
  | "travel"
  | "country"
  | "knowledge"
  | "finance"
  | "lifestyle"
  | "news"
  | "sports"
  | "entertainment"
  | "guide";

export interface TrendNewsItem {
  title: string;
  snippet: string;
  url: string;
  source: string;
  picture?: string;
}

export interface TrendItem {
  slug: string;
  title: string;
  traffic: string;
  pubDate: string;
  picture?: string;
  pictureSource?: string;
  category: BlogCategory;
  isProduct: boolean;
  geo: string;
  news: TrendNewsItem[];
}

export interface BlogRating {
  label: string;
  score: number; // 1 - 10
}

export interface BlogSpecRow {
  label: string;
  value: string;
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: BlogCategory;
  isProduct: boolean;
  author: string;
  publishedAt: string;
  readMinutes: number;
  traffic?: string;
  geo?: string;
  picture?: string;
  pictureSource?: string;
  sourceType: "evergreen" | "rss-live" | "rss-ai" | "custom";
  overallScore?: number; // 1 - 10 for product reviews
  verdictTag?: string;
  keyTakeaways: string[];
  specs?: BlogSpecRow[];
  ratings?: BlogRating[];
  sections: BlogSection[];
  pros: string[];
  cons: string[];
  whoShouldBuy?: string[];
  whoShouldSkip?: string[];
  conclusion: string;
  faqs: BlogFaq[];
  sources?: TrendNewsItem[];
  tags: string[];
}

export const BLOG_REGIONS = [
  { code: "US", label: "United States" },
  { code: "IN", label: "India" },
  { code: "GB", label: "United Kingdom" },
  { code: "AE", label: "UAE" },
  { code: "CA", label: "Canada" },
  { code: "AU", label: "Australia" },
] as const;

export type BlogRegionCode = (typeof BLOG_REGIONS)[number]["code"];
