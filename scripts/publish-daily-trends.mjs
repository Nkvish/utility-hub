#!/usr/bin/env node
/**
 * Daily Google Trends RSS Auto-Publisher for UtilityHub Blog.
 * - Zero external dependencies (Node 20+ built-in fetch & fs).
 * - Deduplicates against existing auto-posts and evergreenPosts.ts.
 * - Optionally upgrades article prose via Gemini 2.0 Flash when GEMINI_API_KEY is set.
 * - Writes updated array to src/content/auto-posts/posts.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const POSTS_PATH = path.join(ROOT, "src/content/auto-posts/posts.json");
const EVERGREEN_PATH = path.join(ROOT, "src/lib/evergreenPosts.ts");
const MAX_POSTS_PER_RUN = Number(process.env.MAX_POSTS_PER_RUN || "3");
const MAX_STORED_POSTS = 365;
const REGIONS = (process.env.TREND_REGIONS || "US,IN,GB")
  .split(",")
  .map((r) => r.trim().toUpperCase())
  .filter((r) => /^[A-Z]{2}$/.test(r));

function slugify(input) {
  return (
    String(input || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 68) || "trending-topic"
  );
}

function toTitleCase(str) {
  return String(str || "")
    .trim()
    .split(/\s+/)
    .map((w) => {
      if (/^(ai|ev|tv|pc|os|uk|us|uae|pdf|pro|max|gpu|cpu|usb|led|f1|nba|nfl|ipl)$/i.test(w)) {
        return w.toUpperCase();
      }
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

function decodeEntities(raw) {
  return String(raw || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/\s+/g, " ")
    .trim();
}

function getTag(xml, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = xml.match(re);
  return m ? decodeEntities(m[1]) : "";
}

const PRODUCT_KW = [
  "iphone", "samsung", "galaxy", "pixel", "oneplus", "xiaomi", "macbook",
  "ipad", "airpods", "watch", "laptop", "nvidia", "rtx", "amd", "ryzen",
  "intel", "gpu", "camera", "sony", "canon", "dji", "drone", "headphone",
  "earbud", "speaker", "oled", "monitor", "ps5", "playstation", "xbox",
  "switch", "nintendo", "tesla", "suv", "review", "launch", "price", "specs",
  "smartphone", "tablet", "sneaker", "nike", "adidas", "chatgpt", "gemini",
  "claude", "pro", "ultra",
];
const TECH_KW = ["ai", "openai", "google", "apple", "microsoft", "meta", "amazon", "chip", "software", "ios", "android", "windows", "app", "tech", "robot", "spacex"];
const TRAVEL_KW = ["travel", "flight", "airline", "visa", "hotel", "resort", "tourism", "destination", "vacation", "trip", "airport", "passport", "bali", "dubai", "tokyo", "paris"];
const COUNTRY_KW = ["country", "economy", "gdp", "culture", "population", "singapore", "japan", "india", "germany", "canada", "australia", "brazil", "mexico", "uae", "korea"];
const KNOWLEDGE_KW = ["explained", "how to", "science", "physics", "history", "research", "study", "brain", "sleep", "space", "nasa", "quantum"];
const FINANCE_KW = ["stock", "market", "inflation", "interest rate", "crypto", "bitcoin", "gold", "silver", "tax", "invest", "sip", "bank", "fed ", "rbi "];
const LIFESTYLE_KW = ["health", "fitness", "diet", "workout", "yoga", "wellness", "minimalist", "recipe", "coffee", "skincare"];
const SPORTS_KW = ["vs", "match", "score", "nfl", "nba", "mlb", "nhl", "fifa", "uefa", "ipl", "cricket", "football", "soccer", "tennis", "f1", "ufc", "championship"];
const ENT_KW = ["movie", "film", "trailer", "netflix", "disney", "album", "song", "concert", "music", "actor", "actress", "singer", "show", "season", "dies", "band"];

function hasWord(text, kw) {
  const escaped = kw.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

function classify(text) {
  if (SPORTS_KW.some((k) => hasWord(text, k))) return { category: "sports", isProduct: false };
  if (PRODUCT_KW.some((k) => hasWord(text, k))) return { category: "product", isProduct: true };
  if (TECH_KW.some((k) => hasWord(text, k))) return { category: "tech", isProduct: false };
  if (TRAVEL_KW.some((k) => hasWord(text, k))) return { category: "travel", isProduct: false };
  if (FINANCE_KW.some((k) => hasWord(text, k))) return { category: "finance", isProduct: false };
  if (KNOWLEDGE_KW.some((k) => hasWord(text, k))) return { category: "knowledge", isProduct: false };
  if (COUNTRY_KW.some((k) => hasWord(text, k))) return { category: "country", isProduct: false };
  if (LIFESTYLE_KW.some((k) => hasWord(text, k))) return { category: "lifestyle", isProduct: false };
  if (ENT_KW.some((k) => hasWord(text, k))) return { category: "entertainment", isProduct: false };
  return { category: "news", isProduct: false };
}

function parseRss(xml, geo) {
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  const items = [];
  for (const block of blocks) {
    const title = getTag(block, "title");
    if (!title || title.length < 3) continue;
    const traffic = getTag(block, "ht:approx_traffic") || "Trending";
    const pubDate = getTag(block, "pubDate") || new Date().toUTCString();
    const picture = getTag(block, "ht:picture") || undefined;
    const pictureSource = getTag(block, "ht:picture_source") || undefined;
    const newsBlocks = block.match(/<ht:news_item>[\s\S]*?<\/ht:news_item>/gi) ?? [];
    const news = newsBlocks
      .map((nb) => ({
        title: getTag(nb, "ht:news_item_title"),
        snippet: getTag(nb, "ht:news_item_snippet"),
        url: getTag(nb, "ht:news_item_url"),
        source: getTag(nb, "ht:news_item_source") || "News Outlet",
        picture: getTag(nb, "ht:news_item_picture") || undefined,
      }))
      .filter((n) => n.title && n.url);
    const { category, isProduct } = classify(
      `${title} ${news.map((n) => n.title).join(" ")}`
    );
    items.push({
      slug: `${slugify(title)}-${new Date().toISOString().slice(0, 10)}`,
      baseSlug: slugify(title),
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

function buildPost(trend) {
  const cleanTitle = toTitleCase(trend.title);
  const headlines = trend.news.map((n) => n.title).filter(Boolean);
  const sources = trend.news.slice(0, 5);
  const sourceNames = [...new Set(sources.map((s) => s.source).filter(Boolean))];
  const primaryLead =
    headlines[0] || `Search momentum around ${cleanTitle} surged sharply in ${trend.geo}.`;
  const secondaryLead = headlines[1] || "";
  const dateStr = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (trend.isProduct) {
    return {
      slug: trend.slug,
      title: `${cleanTitle} — Deep-Dive Review, Pros, Cons & Verdict`,
      subtitle: `Honest breakdown of why ${cleanTitle} is trending (${trend.traffic} searches in ${trend.geo})—features, trade-offs, and buying advice.`,
      excerpt: `Everyone is searching ${cleanTitle} today. Read our structured deep dive with specs checklist, rating breakdown, pros, cons, and final verdict.`,
      category: "product",
      isProduct: true,
      author: "UtilityHub Editorial Desk",
      publishedAt: dateStr,
      readMinutes: 5,
      traffic: trend.traffic,
      geo: trend.geo,
      picture: trend.picture,
      pictureSource: trend.pictureSource,
      sourceType: "rss-live",
      overallScore: 8.4,
      verdictTag: "Trending Product Watch",
      keyTakeaways: [
        `${cleanTitle} hit ${trend.traffic} searches in ${trend.geo} today.`,
        primaryLead,
        `Compare base vs higher tiers and wait for multi-source user feedback before paying full launch MSRP.`,
      ],
      specs: [
        { label: "Topic Type", value: "Product / Tech Deep Dive" },
        { label: "Search Surge", value: `${trend.traffic} (${trend.geo})` },
        { label: "Reported By", value: sourceNames.slice(0, 3).join(", ") || "Multi-Source" },
        { label: "Published", value: dateStr },
      ],
      ratings: [
        { label: "Search Buzz", score: 9.2 },
        { label: "Feature Appeal", score: 8.6 },
        { label: "Everyday Practicality", score: 8.3 },
        { label: "Value Potential", score: 7.8 },
      ],
      sections: [
        {
          heading: `Why ${cleanTitle} Is Dominating Searches Today`,
          paragraphs: [
            `Today's Google Trends spike puts "${cleanTitle}" squarely in the spotlight with roughly ${trend.traffic} searches across ${trend.geo}.`,
            `${primaryLead}${secondaryLead ? ` Follow-up reporting also notes: ${secondaryLead}.` : ""}`,
            `Before launch hype turns into an impulse purchase, here is a calm, real-world checklist covering what actually stands out and where to stay cautious.`,
          ],
          callout: `Source Snapshot: ${sourceNames.join(", ") || "Trending coverage"} · ${dateStr}`,
        },
        {
          heading: "What to Check Before Buying",
          paragraphs: [
            `Headline specs tell half the story. Long-term satisfaction usually comes down to battery endurance, build comfort, warranty reliability, and ecosystem compatibility with what you already own.`,
          ],
          bullets: [
            `Compare the standard model directly against one close competitor and last year's discounted version.`,
            `Watch for real-world durability and update-cycle feedback past day-one promos.`,
            `Factor in total cost including accessories, shipping, or subscriptions.`,
          ],
        },
      ],
      pros: [
        `High search momentum (${trend.traffic}) brings plenty of independent reviews and comparisons.`,
        `Fresh updates and community attention make setup and troubleshooting easier.`,
        `Strong visibility across major news outlets for verifying key specs.`,
      ],
      cons: [
        `Early buzz can keep launch prices elevated or limit immediate stock.`,
        `Day-one headlines rarely surface minor long-term quirks.`,
        `Small incremental gains over recent previous models may not justify upgrading.`,
      ],
      whoShouldBuy: [
        `Shoppers replacing older gear who want modern support and features.`,
        `Buyers who cross-check pricing and read linked source reviews first.`,
      ],
      whoShouldSkip: [
        `Anyone already happy with a recent previous-generation alternative.`,
        `Budget-first shoppers who can wait for seasonal discounts.`,
      ],
      conclusion: `${cleanTitle} earned today's search spotlight (${trend.traffic} in ${trend.geo}). Use the buzz to compare tiers smartly, verify details across the source links below, and buy when real value matches your actual needs.`,
      faqs: [
        {
          question: `Why is ${cleanTitle} trending?`,
          answer: `Google Trends recorded ${trend.traffic} searches in ${trend.geo}, led by "${primaryLead}".`,
        },
      ],
      sources,
      tags: [cleanTitle, "Product Review", "Trending", trend.geo],
    };
  }

  const genreMeta = {
    entertainment: {
      left: "Best Moments & Iconic Highlights",
      right: "Tougher Chapters & Criticism",
      verdict: "Legacy & Cultural Verdict",
      voices: "What Fans & Critics Are Saying",
    },
    sports: {
      left: "Game-Changing Highlights",
      right: "Mistakes & Weak Spots",
      verdict: "Post-Match Takeaway",
      voices: "What Fans & Analysts Are Saying",
    },
    travel: {
      left: "What Travelers Love",
      right: "Heads-Up & Downsides",
      verdict: "Should You Go?",
      voices: "What Travelers & Locals Say",
    },
    country: {
      left: "Standout Strengths",
      right: "Real Challenges",
      verdict: "Big-Picture Outlook",
      voices: "What Residents & Analysts Say",
    },
    finance: {
      left: "Potential Upsides",
      right: "Risks to Watch",
      verdict: "Balanced Money Takeaway",
      voices: "What Analysts & Investors Say",
    },
    knowledge: {
      left: "Confirmed Facts & Insights",
      right: "Common Myths & Open Questions",
      verdict: "What to Remember",
      voices: "What Researchers Say",
    },
    tech: {
      left: "What Excites Experts",
      right: "Concerns & Risks",
      verdict: "Big-Picture Tech Takeaway",
      voices: "What Experts & Users Say",
    },
    news: {
      left: "Confirmed Facts & Key Points",
      right: "Open Questions & Caveats",
      verdict: "Bottom Line",
      voices: "What People & Experts Are Saying",
    },
  };
  const gm = genreMeta[trend.category] || genreMeta.news;

  return {
    slug: trend.slug,
    title: `${cleanTitle}: What Happened, Why It's Trending & Key Takeaways`,
    subtitle: `Clear daily briefing on today's ${trend.traffic} Google Trends surge around ${cleanTitle} (${trend.geo}).`,
    excerpt: `Seeing "${cleanTitle}" trending everywhere? Here's the human summary, major headlines, key reactions, and source links.`,
    category: trend.category,
    isProduct: false,
    author: "UtilityHub Editorial Desk",
    publishedAt: dateStr,
    readMinutes: 4,
    traffic: trend.traffic,
    geo: trend.geo,
    picture: trend.picture,
    pictureSource: trend.pictureSource,
    sourceType: "rss-live",
    compareLeftTitle: gm.left,
    compareRightTitle: gm.right,
    verdictLabel: gm.verdict,
    voicesTitle: gm.voices,
    voices: [
      {
        role: trend.category === "entertainment" ? "Fans & Critics" : trend.category === "sports" ? "Fans & Analysts" : "General Readers",
        take: `Tracking how ${cleanTitle} connects to the bigger story across ${sourceNames.slice(0, 3).join(", ") || "major outlets"}.`,
      },
      {
        role: "Source Coverage",
        take: primaryLead,
      },
    ],
    keyTakeaways: [
      `${cleanTitle} surged to ${trend.traffic} searches in ${trend.geo}.`,
      primaryLead,
      `Check the primary publisher links below as details continue evolving.`,
    ],
    sections: [
      {
        heading: `Why Everyone Is Searching "${cleanTitle}"`,
        paragraphs: [
          `"${cleanTitle}" jumped near the top of Google Trends in ${trend.geo} today with roughly ${trend.traffic} searches.`,
          `Leading coverage reports: ${primaryLead}.${secondaryLead ? ` Another headline adds: ${secondaryLead}.` : ""}`,
          `When stories trend this fast, feeds fill up with partial clips. Here is the clean rundown so you can catch up in under four minutes.`,
        ],
        callout: `Daily Auto-Published Briefing · ${dateStr} · ${trend.geo} Trends`,
      },
      {
        heading: "Headlines Shaping the Story",
        paragraphs: [
          `Looking across multiple independent outlets helps separate confirmed reporting from rapid social-media speculation.`,
        ],
        bullets:
          headlines.length > 0
            ? headlines.slice(0, 4).map((h, i) => `${sources[i]?.source ? `${sources[i].source}: ` : ""}${h}`)
            : [`Search interest reached ${trend.traffic} across ${trend.geo}.`],
      },
    ],
    pros: [
      `Strong multi-source coverage makes confirmed facts easy to cross-check.`,
      `Compact summary keeps you caught up on the biggest talking points fast.`,
    ],
    cons: [
      `Developing stories often shift as new statements or updates arrive.`,
      `Viral snippets frequently leave out helpful background context.`,
    ],
    conclusion: `That wraps up today's takeaway on ${cleanTitle} (${trend.traffic} searches in ${trend.geo}). Read the original publisher reports linked below for verified live updates.`,
    faqs: [
      {
        question: `How popular is ${cleanTitle} today?`,
        answer: `Google Trends estimates around ${trend.traffic} searches in ${trend.geo}.`,
      },
    ],
    sources,
    tags: [cleanTitle, trend.category.toUpperCase(), "Daily Trend", trend.geo],
  };
}

function genreGuidance(category) {
  if (category === "entertainment") {
    return `ENTERTAINMENT/ACTOR/MOVIE topic: DO NOT use generic pros/cons! Set compareLeftTitle="Best Moments & Iconic Highlights", compareRightTitle="Tougher Chapters & Criticism", highlightsTitle="Best Movies & Iconic Moments (Ranked)" with 5 ranked entries in "highlights", voicesTitle="What Fans & Critics Are Saying" with distinct Fan/Critic quotes in "voices", verdictLabel="Legacy & Cultural Verdict".`;
  }
  if (category === "sports") {
    return `SPORTS topic: DO NOT use generic pros/cons! Set compareLeftTitle="Game-Changing Highlights", compareRightTitle="Mistakes & Weak Spots", highlightsTitle="Standout Performers & Key Turning Points", voicesTitle="What Fans & Analysts Are Saying", verdictLabel="Post-Match Takeaway".`;
  }
  if (category === "product") {
    return `PRODUCT REVIEW topic: Write a deep-dive buyer review with honest Pros, Cons, key specs/alternatives in "highlights", Buyer vs Reviewer takes in "voices", and verdictLabel="Final Buying Verdict".`;
  }
  if (category === "travel") {
    return `TRAVEL topic: Use compareLeftTitle="What Travelers Love", compareRightTitle="Heads-Up & Downsides", highlightsTitle="Top Must-See Spots (Ranked)", voicesTitle="What Travelers & Locals Say", verdictLabel="Should You Go?".`;
  }
  if (category === "country") {
    return `COUNTRY INSIGHT topic: Use compareLeftTitle="Standout Strengths", compareRightTitle="Real Challenges", highlightsTitle="Key Highlights & Regions", voicesTitle="What Residents & Analysts Say", verdictLabel="Big-Picture Outlook".`;
  }
  if (category === "finance") {
    return `FINANCE topic: Use compareLeftTitle="Potential Upsides", compareRightTitle="Risks to Watch", highlightsTitle="Key Factors Ranked", voicesTitle="What Analysts & Investors Say", verdictLabel="Balanced Money Takeaway".`;
  }
  return `NEWS/HOT TOPIC: DO NOT use generic pros/cons! Use compareLeftTitle="Confirmed Facts & Key Points", compareRightTitle="Open Questions & Caveats", highlightsTitle="Story Breakdown at a Glance", voicesTitle="What People & Experts Are Saying", verdictLabel="Bottom Line".`;
}

async function maybePolishWithGemini(trend, fallback) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fallback;
  try {
    const prompt = `Write an engaging, deeply informed, human-sounding blog article JSON about "${trend.title}".
${genreGuidance(trend.category)}
Headlines: ${trend.news.map((n) => `${n.source}: ${n.title}`).join(" | ") || "none"}
Traffic: ${trend.traffic} (${trend.geo}).
Return ONLY valid JSON:
{"title":string,"subtitle":string,"excerpt":string,"compareLeftTitle":string,"compareRightTitle":string,"highlightsTitle":string,"highlights":[{"rank":number,"title":string,"detail":string,"badge":string}],"voicesTitle":string,"voices":[{"role":string,"take":string}],"verdictLabel":string,"keyTakeaways":string[],"sections":[{"heading":string,"paragraphs":string[],"bullets"?:string[]}],"pros":string[],"cons":string[],"conclusion":string,"faqs":[{"question":string,"answer":string}]}`;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
        }),
      }
    );
    if (!res.ok) return fallback;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return fallback;
    const parsed = JSON.parse(text);
    if (!parsed.title || !Array.isArray(parsed.sections) || !parsed.conclusion) return fallback;
    return {
      ...fallback,
      title: parsed.title,
      subtitle: parsed.subtitle || fallback.subtitle,
      excerpt: parsed.excerpt || fallback.excerpt,
      compareLeftTitle: parsed.compareLeftTitle || fallback.compareLeftTitle,
      compareRightTitle: parsed.compareRightTitle || fallback.compareRightTitle,
      highlightsTitle: parsed.highlightsTitle || fallback.highlightsTitle,
      highlights: parsed.highlights?.length ? parsed.highlights : fallback.highlights,
      voicesTitle: parsed.voicesTitle || fallback.voicesTitle,
      voices: parsed.voices?.length ? parsed.voices : fallback.voices,
      verdictLabel: parsed.verdictLabel || fallback.verdictLabel,
      keyTakeaways: parsed.keyTakeaways?.length ? parsed.keyTakeaways : fallback.keyTakeaways,
      sections: parsed.sections,
      pros: parsed.pros?.length ? parsed.pros : fallback.pros,
      cons: parsed.cons?.length ? parsed.cons : fallback.cons,
      conclusion: parsed.conclusion,
      faqs: parsed.faqs?.length ? parsed.faqs : fallback.faqs,
      sourceType: "rss-ai",
    };
  } catch {
    return fallback;
  }
}

async function main() {
  fs.mkdirSync(path.dirname(POSTS_PATH), { recursive: true });
  let existing = [];
  if (fs.existsSync(POSTS_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(POSTS_PATH, "utf8"));
      if (!Array.isArray(existing)) existing = [];
    } catch {
      existing = [];
    }
  }

  const evergreenSrc = fs.existsSync(EVERGREEN_PATH)
    ? fs.readFileSync(EVERGREEN_PATH, "utf8")
    : "";
  const evergreenSlugs = new Set(
    [...evergreenSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1])
  );
  const usedBaseSlugs = new Set([
    ...evergreenSlugs,
    ...existing.map((p) => String(p.slug || "").replace(/-\d{4}-\d{2}-\d{2}$/, "")),
  ]);

  const candidates = [];
  for (const geo of REGIONS) {
    try {
      const res = await fetch(`https://trends.google.com/trending/rss?geo=${geo}`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; UtilityHubDailyBot/1.0)",
          Accept: "application/rss+xml, application/xml, text/xml",
        },
      });
      if (!res.ok) continue;
      const xml = await res.text();
      candidates.push(...parseRss(xml, geo));
    } catch (err) {
      console.warn(`Failed to fetch RSS for ${geo}:`, err?.message || err);
    }
  }

  // Prefer stories with a real picture + multiple news sources + product/tech/travel/country variety
  candidates.sort((a, b) => {
    const score = (x) =>
      (x.picture ? 4 : 0) +
      Math.min(4, x.news.length) +
      (x.isProduct ? 3 : 0);
    return score(b) - score(a);
  });

  const picked = [];
  for (const item of candidates) {
    if (picked.length >= MAX_POSTS_PER_RUN) break;
    if (usedBaseSlugs.has(item.baseSlug)) continue;
    usedBaseSlugs.add(item.baseSlug);
    picked.push(item);
  }

  if (picked.length === 0) {
    console.log("No new unique trending topics found today.");
    return;
  }

  const newPosts = [];
  for (const trend of picked) {
    const base = buildPost(trend);
    const finalPost = await maybePolishWithGemini(trend, base);
    newPosts.push(finalPost);
    console.log(`Published: [${finalPost.category}] ${finalPost.slug}`);
  }

  const merged = [...newPosts, ...existing].slice(0, MAX_STORED_POSTS);
  fs.writeFileSync(POSTS_PATH, JSON.stringify(merged, null, 2) + "\n", "utf8");
  console.log(`Saved ${newPosts.length} new post(s). Total auto-posts: ${merged.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
