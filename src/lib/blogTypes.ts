export type BlogCategory =
  | "product"
  | "tech"
  | "travel"
  | "country"
  | "knowledge"
  | "finance"
  | "politics"
  | "business"
  | "lifestyle"
  | "news"
  | "sports"
  | "entertainment"
  | "guide";

export type EntityField =
  | "actor"
  | "musician"
  | "athlete"
  | "politician"
  | "business"
  | "product"
  | "travel"
  | "country"
  | "finance"
  | "knowledge"
  | "tech"
  | "lifestyle"
  | "news";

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
  entityField?: EntityField;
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

export interface BlogHighlight {
  rank?: number;
  title: string;
  detail: string;
  badge?: string;
}

export interface BlogVoice {
  role: string; // e.g., "Critics", "Longtime Fans", "Industry Analysts", "Travelers"
  take: string;
}

export interface GenreEditorialLabels {
  left: string;
  right: string;
  verdict: string;
  highlights: string;
  voices: string;
  buyTitle?: string;
  skipTitle?: string;
}

export const GENRE_EDITORIAL_LABELS: Record<BlogCategory, GenreEditorialLabels> = {
  product: {
    left: "Pros (What We Like)",
    right: "Cons (Trade-Offs)",
    verdict: "Final Buying Verdict",
    highlights: "Key Features & Alternatives Ranked",
    voices: "What Buyers & Reviewers Are Saying",
    buyTitle: "Who Should Buy It",
    skipTitle: "Who Can Skip It",
  },
  tech: {
    left: "What Excites Experts",
    right: "Concerns & Risks",
    verdict: "Big-Picture Tech Takeaway",
    highlights: "Key Highlights & Milestones",
    voices: "What Developers & Analysts Are Saying",
  },
  entertainment: {
    left: "Best Moments & Iconic Highlights",
    right: "Tougher Chapters & Criticism",
    verdict: "Legacy & Cultural Verdict",
    highlights: "Best Works, Movies & Standout Moments (Ranked)",
    voices: "What Fans & Critics Are Saying",
  },
  sports: {
    left: "Game-Changing Highlights",
    right: "Mistakes & Weak Spots",
    verdict: "Post-Match Takeaway",
    highlights: "Standout Performers & Key Turning Points",
    voices: "What Fans & Analysts Are Saying",
  },
  travel: {
    left: "What Travelers Love",
    right: "Heads-Up & Downsides",
    verdict: "Should You Go?",
    highlights: "Top Must-See Spots (Ranked)",
    voices: "What Travelers & Locals Say",
  },
  country: {
    left: "Standout Strengths",
    right: "Real Challenges",
    verdict: "Big-Picture Outlook",
    highlights: "Must-Know Highlights & Regions",
    voices: "What Residents & Experts Say",
  },
  finance: {
    left: "Potential Upsides",
    right: "Risks to Watch",
    verdict: "Balanced Money Takeaway",
    highlights: "Key Drivers & Options Ranked",
    voices: "What Analysts & Investors Are Saying",
  },
  politics: {
    left: "Key Achievements & Supporter View",
    right: "Controversies & Critic View",
    verdict: "Balanced Public Impact",
    highlights: "Major Policies, Decisions & Turning Points",
    voices: "What Supporters, Critics & Analysts Say",
  },
  business: {
    left: "Breakthrough Wins & Strategy",
    right: "Setbacks & Criticism",
    verdict: "Business Impact & Outlook",
    highlights: "Major Deals, Companies & Milestones",
    voices: "What Investors & Industry Analysts Say",
  },
  knowledge: {
    left: "Confirmed Facts & Insights",
    right: "Common Myths & Open Questions",
    verdict: "What to Remember",
    highlights: "Core Concepts Broken Down",
    voices: "What Researchers & Educators Say",
  },
  lifestyle: {
    left: "What Actually Works",
    right: "Common Pitfalls",
    verdict: "Everyday Takeaway",
    highlights: "Best Habits & Upgrades Ranked",
    voices: "What People Are Finding",
  },
  news: {
    left: "Confirmed Facts & Key Points",
    right: "Open Questions & Caveats",
    verdict: "Bottom Line",
    highlights: "Story Breakdown at a Glance",
    voices: "What People & Experts Are Saying",
  },
  guide: {
    left: "Why It Works Well",
    right: "Limitations to Keep in Mind",
    verdict: "Final Takeaway",
    highlights: "Top Picks & Steps Ranked",
    voices: "Community Feedback",
  },
};

export interface BlogPost {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: BlogCategory;
  entityField?: EntityField;
  isProduct: boolean;
  author: string;
  publishedAt: string;
  readMinutes: number;
  traffic?: string;
  geo?: string;
  picture?: string;
  pictureSource?: string;
  sourceType: "evergreen" | "rss-live" | "rss-ai" | "custom";
  overallScore?: number; // 1 - 10 for product/rated reviews
  verdictTag?: string;
  verdictLabel?: string;
  compareLeftTitle?: string;
  compareRightTitle?: string;
  highlightsTitle?: string;
  highlights?: BlogHighlight[];
  voicesTitle?: string;
  voices?: BlogVoice[];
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
