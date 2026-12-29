import type { BlogCategory, TrendItem, TrendNewsItem } from "@/lib/blogTypes";

export function slugifyTopic(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 72) || "trending-topic"
  );
}

function decodeEntities(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/\s+/g, " ")
    .trim();
}

function getTag(xml: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = xml.match(re);
  return m ? decodeEntities(m[1]) : "";
}

const PRODUCT_KEYWORDS = [
  "iphone", "samsung", "galaxy", "pixel", "oneplus", "xiaomi", "macbook",
  "ipad", "airpods", "watch", "laptop", "notebook", "desktop", "nvidia",
  "rtx", "amd", "ryzen", "intel", "gpu", "processor", "camera", "sony",
  "canon", "nikon", "dji", "drone", "headphone", "earbud", "speaker", "tv",
  "oled", "monitor", "console", "ps5", "playstation", "xbox", "switch",
  "nintendo", "steam deck", "tesla", "suv", "ev ", "car ", "bike", "phone",
  "smartphone", "tablet", "router", "keyboard", "mouse", "review", "launch",
  "release", "price", "specs", "unboxing", "software", "chatgpt", "gemini",
  "claude", "app ", "model", "update", "series", "pro", "ultra", "max",
  "shoes", "sneaker", "nike", "adidas", "perfume", "blender", "vacuum",
];

const TECH_KEYWORDS = [
  "ai", "openai", "google", "apple", "microsoft", "meta", "amazon", "tesla",
  "cyber", "chip", "software", "ios", "android", "windows", "linux", "app",
  "update", "tech", "robot", "space", "nasa", "spacex", "gpu", "coding",
];

const SPORTS_KEYWORDS = [
  "vs", "match", "game", "score", "nfl", "nba", "mlb", "nhl", "fifa", "uefa",
  "ipl", "cricket", "football", "soccer", "tennis", "f1", "ufc", "boxing",
  "goal", "injury", "trade", "playoffs", "championship", "league", "cup",
];

const ENTERTAINMENT_KEYWORDS = [
  "movie", "film", "trailer", "netflix", "disney", "album", "song", "concert",
  "music", "actor", "actress", "singer", "show", "season", "episode", "box office",
  "oscar", "grammy", "celebrity", "star", "dies", "band", "tour",
];

const TRAVEL_KEYWORDS = [
  "travel", "flight", "airline", "visa", "hotel", "resort", "tourism", "tourist",
  "destination", "vacation", "trip", "beach", "island", "airport", "cruise",
  "backpacking", "passport", "itinerary", "bali", "dubai", "tokyo", "paris",
  "maldives", "thailand", "switzerland", "europe",
];

const COUNTRY_KEYWORDS = [
  "country", "economy", "gdp", "culture", "capital", "population", "singapore",
  "japan", "india", "germany", "canada", "australia", "brazil", "mexico",
  "norway", "sweden", "saudi", "qatar", "uae", "korea", "vietnam", "portugal",
  "spain", "italy", "france", "uk ", "britain", "cost of living",
];

const KNOWLEDGE_KEYWORDS = [
  "explained", "how to", "why does", "what is", "science", "physics", "history",
  "biology", "psychology", "astronomy", "universe", "quantum", "research",
  "study", "brain", "sleep", "memory", "learning", "education", "space", "nasa",
];

const FINANCE_KEYWORDS = [
  "stock", "market", "inflation", "interest rate", "crypto", "bitcoin", "gold",
  "silver", "tax", "budget", "salary", "invest", "sip", "mutual fund", "bank",
  "fed ", "rbi ", "recession", "dollar", "euro", "yen", "rupee", "mortgage",
];

const LIFESTYLE_KEYWORDS = [
  "health", "fitness", "diet", "workout", "yoga", "mental health", "skincare",
  "minimalist", "desk setup", "coffee", "recipe", "cooking", "fashion", "sleep",
  "wellness", "habit", "productivity", "home decor",
];

function hasWord(text: string, kw: string): boolean {
  const escaped = kw.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

export function classifyTopic(text: string): {
  category: BlogCategory;
  isProduct: boolean;
} {
  if (SPORTS_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "sports", isProduct: false };
  }
  const isProduct = PRODUCT_KEYWORDS.some((kw) => hasWord(text, kw));
  if (isProduct) return { category: "product", isProduct: true };
  if (TECH_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "tech", isProduct: false };
  }
  if (TRAVEL_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "travel", isProduct: false };
  }
  if (FINANCE_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "finance", isProduct: false };
  }
  if (KNOWLEDGE_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "knowledge", isProduct: false };
  }
  if (COUNTRY_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "country", isProduct: false };
  }
  if (LIFESTYLE_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "lifestyle", isProduct: false };
  }
  if (ENTERTAINMENT_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "entertainment", isProduct: false };
  }
  return { category: "news", isProduct: false };
}

export function parseTrendsRss(xml: string, geo: string): TrendItem[] {
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  const items: TrendItem[] = [];

  for (const block of itemMatches) {
    const title = getTag(block, "title");
    if (!title) continue;

    const traffic = getTag(block, "ht:approx_traffic") || "Trending";
    const pubDate = getTag(block, "pubDate") || new Date().toUTCString();
    const picture = getTag(block, "ht:picture") || undefined;
    const pictureSource = getTag(block, "ht:picture_source") || undefined;

    const newsBlocks = block.match(/<ht:news_item>[\s\S]*?<\/ht:news_item>/gi) ?? [];
    const news: TrendNewsItem[] = newsBlocks
      .map((nb) => ({
        title: getTag(nb, "ht:news_item_title"),
        snippet: getTag(nb, "ht:news_item_snippet"),
        url: getTag(nb, "ht:news_item_url"),
        source: getTag(nb, "ht:news_item_source") || "News Source",
        picture: getTag(nb, "ht:news_item_picture") || undefined,
      }))
      .filter((n) => n.title && n.url);

    const combinedText = `${title} ${news.map((n) => n.title).join(" ")}`;
    const { category, isProduct } = classifyTopic(combinedText);

    items.push({
      slug: slugifyTopic(title),
      title,
      traffic,
      pubDate,
      picture: picture || news[0]?.picture,
      pictureSource: pictureSource || news[0]?.source,
      category,
      isProduct,
      geo,
      news,
    });
  }

  return items;
}

const FALLBACK_TRENDS: TrendItem[] = [
  {
    slug: "apple-iphone-16-pro-review",
    title: "iPhone 16 Pro camera & battery review",
    traffic: "50K+",
    pubDate: new Date().toUTCString(),
    category: "product",
    isProduct: true,
    geo: "US",
    news: [
      {
        title: "Long-term look at iPhone 16 Pro Camera Control, battery endurance, and titanium design",
        snippet: "Real-world tests highlight improved zoom clarity and dependable all-day battery life.",
        url: "https://www.apple.com/iphone-16-pro/",
        source: "Tech Editorial",
      },
    ],
  },
  {
    slug: "nvidia-rtx-50-series-laptops",
    title: "NVIDIA RTX 50 series gaming laptops",
    traffic: "20K+",
    pubDate: new Date().toUTCString(),
    category: "product",
    isProduct: true,
    geo: "US",
    news: [
      {
        title: "Next-gen RTX 50 laptops bring faster ray tracing and AI frame generation to thin chassis",
        snippet: "Buyers weigh performance jumps against higher launch prices and battery trade-offs.",
        url: "https://www.nvidia.com/",
        source: "Hardware Beat",
      },
    ],
  },
  {
    slug: "sony-wh-1000xm5-wireless-headphones",
    title: "Sony WH-1000XM5 price & value check",
    traffic: "10K+",
    pubDate: new Date().toUTCString(),
    category: "product",
    isProduct: true,
    geo: "US",
    news: [
      {
        title: "Frequent discounts make Sony's flagship ANC headphones a compelling commuter pick",
        snippet: "Audio clarity and comfort remain top tier, though the non-folding case still divides buyers.",
        url: "https://electronics.sony.com/",
        source: "Audio Review",
      },
    ],
  },
  {
    slug: "ai-browser-tools-productivity-2026",
    title: "Privacy-first browser AI tools",
    traffic: "100K+",
    pubDate: new Date().toUTCString(),
    category: "tech",
    isProduct: false,
    geo: "US",
    news: [
      {
        title: "More users are switching to client-side web apps that keep personal files on device",
        snippet: "WebAssembly and modern browser APIs enable fast OCR, PDF editing, and media tools with zero uploads.",
        url: "https://web.dev/",
        source: "Web Digest",
      },
    ],
  },
];

export async function fetchGoogleTrends(geo = "US"): Promise<{
  items: TrendItem[];
  source: "live" | "fallback";
}> {
  const safeGeo = /^[A-Z]{2}$/.test(geo.toUpperCase()) ? geo.toUpperCase() : "US";
  const url = `https://trends.google.com/trending/rss?geo=${safeGeo}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; UtilityHubTrends/1.0)",
        Accept: "application/rss+xml, application/xml, text/xml",
      },
      next: { revalidate: 1800 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const parsed = parseTrendsRss(xml, safeGeo);
    if (parsed.length === 0) throw new Error("Empty RSS feed");
    return { items: parsed, source: "live" };
  } catch {
    return { items: FALLBACK_TRENDS.map((t) => ({ ...t, geo: safeGeo })), source: "fallback" };
  }
}
