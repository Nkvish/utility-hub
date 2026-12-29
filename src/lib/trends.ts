import type {
  BlogCategory,
  EntityField,
  TrendItem,
  TrendNewsItem,
} from "@/lib/blogTypes";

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

const STRONG_PRODUCT_KEYWORDS = [
  "iphone", "samsung", "galaxy", "pixel", "oneplus", "xiaomi", "macbook",
  "ipad", "airpods", "smartwatch", "laptop", "desktop", "nvidia", "rtx",
  "amd", "ryzen", "intel", "gpu", "camera", "sony", "canon", "nikon", "dji",
  "drone", "headphone", "headphones", "earbud", "earbuds", "speaker", "oled",
  "monitor", "ps5", "playstation", "xbox", "nintendo switch", "steam deck",
  "smartphone", "tablet", "router", "keyboard", "sneaker", "tata safari",
  "ev ", "suv", "electric car", "model y", "model 3", "cybertruck",
];

const POLITICS_KEYWORDS = [
  "president", "prime minister", "senator", "congress", "parliament",
  "election", "vote", "minister", "governor", "mayor", "white house",
  "trump", "biden", "modi", "macron", "starmer", "policy", "bill", "treaty",
  "government", "tariff", "sanction", "diplomat", "political", "campaign",
];

const BUSINESS_KEYWORDS = [
  "ceo", "founder", "billionaire", "acquisition", "merger", "ipo", "startup",
  "valuation", "revenue", "earnings", "deal", "elon musk", "spacex",
  "bezos", "zuckerberg", "jensen huang", "tim cook", "satya nadella",
];

const MUSIC_KEYWORDS = [
  "singer", "musician", "album", "song", "concert", "tour", "band", "rapper",
  "grammy", "billboard", "spotify", "music", "composer", "guitarist",
];

const ACTOR_KEYWORDS = [
  "actor", "actress", "movie", "film", "director", "hollywood", "oscar",
  "box office", "trailer", "netflix", "disney", "cinema", "cast", "celebrity",
  "legend", "star", "series", "season", "episode",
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

export function detectFieldProfile(text: string): {
  category: BlogCategory;
  entityField: EntityField;
  isProduct: boolean;
} {
  // Check field-specific person & event categories cleanly using word boundaries
  if (POLITICS_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "politics", entityField: "politician", isProduct: false };
  }
  if (SPORTS_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "sports", entityField: "athlete", isProduct: false };
  }
  if (MUSIC_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "entertainment", entityField: "musician", isProduct: false };
  }
  if (ACTOR_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "entertainment", entityField: "actor", isProduct: false };
  }
  if (BUSINESS_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "business", entityField: "business", isProduct: false };
  }
  if (STRONG_PRODUCT_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "product", entityField: "product", isProduct: true };
  }
  if (TECH_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "tech", entityField: "tech", isProduct: false };
  }
  if (TRAVEL_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "travel", entityField: "travel", isProduct: false };
  }
  if (FINANCE_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "finance", entityField: "finance", isProduct: false };
  }
  if (KNOWLEDGE_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "knowledge", entityField: "knowledge", isProduct: false };
  }
  if (COUNTRY_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "country", entityField: "country", isProduct: false };
  }
  if (LIFESTYLE_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "lifestyle", entityField: "lifestyle", isProduct: false };
  }
  if (ENTERTAINMENT_KEYWORDS.some((kw) => hasWord(text, kw))) {
    return { category: "entertainment", entityField: "actor", isProduct: false };
  }
  return { category: "news", entityField: "news", isProduct: false };
}

export function classifyTopic(text: string): {
  category: BlogCategory;
  isProduct: boolean;
} {
  const { category, isProduct } = detectFieldProfile(text);
  return { category, isProduct };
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

    // Classify strictly from trend title + primary headline so unrelated secondary links never hijack the category
    const primaryText = `${title} ${news[0]?.title ?? ""}`;
    const { category, isProduct } = classifyTopic(primaryText);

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
