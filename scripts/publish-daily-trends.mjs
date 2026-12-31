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

function toText(v) {
  if (typeof v === "string") return v.trim();
  if (v && typeof v === "object") {
    if (v.label && v.value) return `${String(v.label).trim()}: ${String(v.value).trim()}`;
    if (v.title && v.detail) return `${String(v.title).trim()}: ${String(v.detail).trim()}`;
    if (v.text) return String(v.text).trim();
    if (v.name && v.description) return `${String(v.name).trim()}: ${String(v.description).trim()}`;
    return Object.values(v).map((x) => String(x)).join(" — ").trim();
  }
  return v == null ? "" : String(v).trim();
}

function toTextList(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(toText).filter(Boolean);
}

function normScore(n) {
  const num = Number(n);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  const scaled = num > 10 ? num / 10 : num;
  return Math.min(10, Math.max(1, Number(scaled.toFixed(1))));
}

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

const STRONG_PRODUCT_KW = [
  "iphone", "samsung", "galaxy", "pixel", "oneplus", "xiaomi", "macbook",
  "ipad", "airpods", "smartwatch", "laptop", "desktop", "nvidia", "rtx",
  "amd", "ryzen", "intel", "gpu", "camera", "sony", "canon", "dji", "drone",
  "headphone", "headphones", "earbud", "earbuds", "speaker", "oled", "monitor",
  "ps5", "playstation", "xbox", "nintendo switch", "steam deck", "smartphone",
  "tablet", "router", "keyboard", "sneaker", "tata safari", "electric car",
  "suv", "model y", "model 3", "cybertruck",
];
const POLITICS_KW = [
  "president", "prime minister", "senator", "congress", "parliament",
  "election", "vote", "minister", "governor", "mayor", "white house",
  "trump", "biden", "modi", "macron", "starmer", "policy", "treaty",
  "government", "tariff", "sanction", "diplomat", "political", "campaign",
];
const BUSINESS_KW = [
  "ceo", "founder", "billionaire", "acquisition", "merger", "ipo", "startup",
  "valuation", "revenue", "earnings", "elon musk", "spacex", "bezos",
  "zuckerberg", "jensen huang", "tim cook", "satya nadella",
];
const MUSIC_KW = [
  "singer", "musician", "album", "song", "concert", "tour", "band", "rapper",
  "grammy", "billboard", "spotify", "music", "composer", "guitarist",
];
const ACTOR_KW = [
  "actor", "actress", "movie", "film", "director", "hollywood", "oscar",
  "box office", "trailer", "netflix", "disney", "cinema", "cast", "celebrity",
  "legend", "series", "season", "episode",
];
const TECH_KW = ["ai", "openai", "google", "apple", "microsoft", "meta", "amazon", "chip", "software", "ios", "android", "windows", "app", "tech", "robot"];
const TRAVEL_KW = ["travel", "flight", "airline", "visa", "hotel", "resort", "tourism", "destination", "vacation", "trip", "airport", "passport", "bali", "dubai", "tokyo", "paris"];
const COUNTRY_KW = ["country", "economy", "gdp", "culture", "population", "singapore", "japan", "india", "germany", "canada", "australia", "brazil", "mexico", "uae", "korea"];
const KNOWLEDGE_KW = ["explained", "how to", "science", "physics", "history", "research", "study", "brain", "sleep", "space", "nasa", "quantum"];
const FINANCE_KW = ["stock", "market", "inflation", "interest rate", "crypto", "bitcoin", "gold", "silver", "tax", "invest", "sip", "bank", "fed", "rbi"];
const LIFESTYLE_KW = ["health", "fitness", "diet", "workout", "yoga", "wellness", "minimalist", "recipe", "coffee", "skincare"];
const SPORTS_KW = ["vs", "match", "score", "nfl", "nba", "mlb", "nhl", "fifa", "uefa", "ipl", "cricket", "football", "soccer", "basketball", "tennis", "f1", "ufc", "championship"];
const ENT_KW = ["dies", "tribute", "memoir", "red carpet", "premiere", "show"];

function hasWord(text, kw) {
  const escaped = kw.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

function classify(text) {
  if (POLITICS_KW.some((k) => hasWord(text, k))) return { category: "politics", entityField: "politician", isProduct: false };
  if (SPORTS_KW.some((k) => hasWord(text, k))) return { category: "sports", entityField: "athlete", isProduct: false };
  if (MUSIC_KW.some((k) => hasWord(text, k))) return { category: "entertainment", entityField: "musician", isProduct: false };
  if (ACTOR_KW.some((k) => hasWord(text, k))) return { category: "entertainment", entityField: "actor", isProduct: false };
  if (BUSINESS_KW.some((k) => hasWord(text, k))) return { category: "business", entityField: "business", isProduct: false };
  if (STRONG_PRODUCT_KW.some((k) => hasWord(text, k))) return { category: "product", entityField: "product", isProduct: true };
  if (TECH_KW.some((k) => hasWord(text, k))) return { category: "tech", entityField: "tech", isProduct: false };
  if (TRAVEL_KW.some((k) => hasWord(text, k))) return { category: "travel", entityField: "travel", isProduct: false };
  if (FINANCE_KW.some((k) => hasWord(text, k))) return { category: "finance", entityField: "finance", isProduct: false };
  if (KNOWLEDGE_KW.some((k) => hasWord(text, k))) return { category: "knowledge", entityField: "knowledge", isProduct: false };
  if (COUNTRY_KW.some((k) => hasWord(text, k))) return { category: "country", entityField: "country", isProduct: false };
  if (LIFESTYLE_KW.some((k) => hasWord(text, k))) return { category: "lifestyle", entityField: "lifestyle", isProduct: false };
  if (ENT_KW.some((k) => hasWord(text, k))) return { category: "entertainment", entityField: "actor", isProduct: false };
  return { category: "news", entityField: "news", isProduct: false };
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
    // Classify strictly from trend title + primary headline so unrelated secondary RSS links never hijack the category
    const { category, entityField, isProduct } = classify(
      `${title} ${news[0]?.title ?? ""}`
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
      entityField,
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
    politics: {
      left: "Key Achievements & Supporter View",
      right: "Controversies & Critic View",
      verdict: "Balanced Public Impact",
      voices: "What Supporters, Critics & Policy Analysts Say",
    },
    business: {
      left: "Breakthrough Wins & Strategy",
      right: "Setbacks & Criticism",
      verdict: "Business Impact & Outlook",
      voices: "What Investors & Industry Analysts Say",
    },
    entertainment: {
      left:
        trend.entityField === "musician"
          ? "Biggest Hits & Iconic Eras"
          : "Best Moments & Iconic Highlights",
      right:
        trend.entityField === "musician"
          ? "Criticism & Tougher Eras"
          : "Tougher Chapters & Criticism",
      verdict:
        trend.entityField === "musician"
          ? "Musical Legacy"
          : "Legacy & Cultural Verdict",
      voices:
        trend.entityField === "musician"
          ? "What Music Critics & Fans Are Saying"
          : "What Critics & Fans Are Saying",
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
    entityField: trend.entityField || "news",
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

function universalFieldPrompt() {
  return `STEP 1 — IDENTIFY THE SUBJECT'S REAL FIELD FIRST:
- ACTOR / DIRECTOR / FILMMAKER -> "category":"entertainment", "entityField":"actor", "highlightsTitle":"Best Movies & Standout Performances (Ranked)" (5 real movies), "compareLeftTitle":"Best Moments & Iconic Highlights", "compareRightTitle":"Tougher Chapters & Criticism", "voicesTitle":"What Critics & Movie Fans Are Saying", "verdictLabel":"Legacy & Cultural Verdict".
- MUSICIAN / SINGER / BAND -> "category":"entertainment", "entityField":"musician", "highlightsTitle":"Best Songs & Albums (Ranked)" (5 real songs/albums), "compareLeftTitle":"Biggest Hits & Iconic Eras", "compareRightTitle":"Criticism & Tougher Eras", "voicesTitle":"What Music Critics & Fans Are Saying", "verdictLabel":"Musical Legacy".
- ATHLETE / PLAYER / COACH / TEAM -> "category":"sports", "entityField":"athlete", "highlightsTitle":"Key Titles, Stats & Clutch Moments (Ranked)" (NEVER movies!), "compareLeftTitle":"Career Highs & Greatest Moments", "compareRightTitle":"Setbacks, Injuries & Criticism", "voicesTitle":"What Sports Analysts & Fans Are Saying", "verdictLabel":"Career Standing & Outlook".
- POLITICIAN / WORLD LEADER -> "category":"politics", "entityField":"politician", "highlightsTitle":"Major Policies, Decisions & Turning Points" (NEVER movies, NEVER pros/cons!), "compareLeftTitle":"Key Achievements & Supporter View", "compareRightTitle":"Controversies & Critic View", "voicesTitle":"What Supporters, Critics & Analysts Say", "verdictLabel":"Balanced Public Impact".
- CEO / FOUNDER / BUSINESS LEADER -> "category":"business", "entityField":"business", "highlightsTitle":"Major Companies, Deals & Milestones", "compareLeftTitle":"Breakthrough Wins & Strategy", "compareRightTitle":"Setbacks & Controversies", "voicesTitle":"What Investors & Industry Analysts Say", "verdictLabel":"Business Impact & Outlook".
- TECH PRODUCT / CAR / GADGET -> "category":"product", "entityField":"product", "highlightsTitle":"Key Specs & Closest Alternatives Ranked", "compareLeftTitle":"Pros (What We Like)", "compareRightTitle":"Cons (Trade-Offs)", "voicesTitle":"What Reviewers & Real Buyers Say", "verdictLabel":"Final Buying Verdict".
- TRAVEL DESTINATION -> "category":"travel", "entityField":"travel", "highlightsTitle":"Top Must-See Spots (Ranked)", "compareLeftTitle":"What Travelers Love", "compareRightTitle":"Heads-Up & Downsides", "voicesTitle":"What Travelers & Locals Say", "verdictLabel":"Should You Go?".
- COUNTRY / ECONOMY -> "category":"country", "entityField":"country", "highlightsTitle":"Key Regions, Culture & Economic Highlights", "compareLeftTitle":"Standout Strengths", "compareRightTitle":"Real Challenges", "voicesTitle":"What Residents & Analysts Say", "verdictLabel":"Big-Picture Outlook".
- FINANCE / MARKET -> "category":"finance", "entityField":"finance", "highlightsTitle":"Key Drivers & Options Ranked", "compareLeftTitle":"Potential Upsides", "compareRightTitle":"Risks to Watch", "voicesTitle":"What Economists & Investors Say", "verdictLabel":"Balanced Money Takeaway".
- SCIENCE / KNOWLEDGE -> "category":"knowledge", "entityField":"knowledge", "highlightsTitle":"Core Concepts Broken Down", "compareLeftTitle":"Confirmed Facts & Insights", "compareRightTitle":"Common Myths & Open Questions", "voicesTitle":"What Researchers & Educators Say", "verdictLabel":"What to Remember".
- GENERAL / BREAKING NEWS -> "category":"news", "entityField":"news", "highlightsTitle":"Story Breakdown at a Glance", "compareLeftTitle":"Confirmed Facts & Key Points", "compareRightTitle":"Open Questions & Caveats", "voicesTitle":"What People & Experts Are Saying", "verdictLabel":"Bottom Line".
CRITICAL: NEVER invent movies for a politician, athlete, CEO, or news story. Match every highlight, comparison, and perspective strictly to their real field.`;
}

async function callGemini(apiKey, model, prompt, useSearch) {
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.7,
    },
  };
  if (useSearch) {
    body.tools = [{ google_search: {} }];
  }
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.warn(`[AI] ${model} (search=${useSearch}) HTTP ${res.status}: ${errText.slice(0, 260)}`);
    return null;
  }
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part?.text || "")
    .join("")
    .trim();
  if (!raw) {
    console.warn(`[AI] ${model} returned empty content.`);
    return null;
  }
  // Strip markdown code fences if search grounding returns fenced JSON
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        // fall through
      }
    }
    console.warn(`[AI] ${model} returned invalid JSON (first 200 chars): ${cleaned.slice(0, 200)}`);
    return null;
  }
}

function countWords(post) {
  const chunks = [
    post.title || "",
    post.subtitle || "",
    post.conclusion || "",
    ...(post.keyTakeaways || []),
    ...(post.pros || []),
    ...(post.cons || []),
    ...(post.sections || []).flatMap((s) => [s.heading || "", ...(s.paragraphs || []), ...(s.bullets || [])]),
    ...(post.highlights || []).map((h) => `${h.title || ""} ${h.detail || ""}`),
    ...(post.voices || []).map((v) => v.take || ""),
  ];
  return chunks.join(" ").trim().split(/\s+/).filter(Boolean).length;
}

async function generateWithGemini(trend, fallback) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn(`[QUALITY GATE] GEMINI_API_KEY is NOT set in GitHub Secrets. Skipping "${trend.slug}" instead of publishing low-quality boilerplate.`);
    return null;
  }

  const prompt = `You are a senior magazine editor writing a deeply researched, vivid, genuinely human blog article about "${trend.title}".
${universalFieldPrompt()}

News context (use as a starting point, DO NOT just repeat headlines):
${trend.news.map((n) => `- ${n.source}: ${n.title}`).join("\n") || "None"}
Search traffic: ${trend.traffic} (${trend.geo}).

Editorial quality bar (STRICT):
1. Write the ENTIRE article in natural, fluent ENGLISH (even if the search keyword is regional).
2. Write 600–950 words of engaging prose across 3–4 substantive sections (no filler like "Today's Google Trends spike puts...").
3. Include 5 specific, accurate, ranked items in "highlights" (e.g., if actor/director → 5 real best movies with year & why they matter; if athlete → 5 real career stats/titles/clutch moments; if politician → 5 real major policies/milestones; if musician → 5 real songs/albums; if product → real specs/alternatives; if travel → 5 real spots).
4. "pros", "cons", "keyTakeaways", "paragraphs", and "bullets" MUST be arrays of PLAIN STRINGS — NEVER objects like {"label","value"}. Put 3–4 specific bullets each in "pros"/"cons".
5. ALL scores ("overallScore" and every "ratings[].score") MUST be numbers on a 1.0–10.0 scale (e.g. 8.7, NOT 87).
6. Include 3–4 distinct perspectives in "voices" and 2–3 sharp FAQs with real factual answers.

Return ONLY valid JSON:
{"title":string,"subtitle":string,"excerpt":string,"category":"product"|"tech"|"travel"|"country"|"knowledge"|"finance"|"politics"|"business"|"lifestyle"|"news"|"sports"|"entertainment","entityField":"actor"|"musician"|"athlete"|"politician"|"business"|"product"|"travel"|"country"|"finance"|"knowledge"|"tech"|"lifestyle"|"news","compareLeftTitle":string,"compareRightTitle":string,"highlightsTitle":string,"highlights":[{"rank":number,"title":string,"detail":string,"badge":string}],"voicesTitle":string,"voices":[{"role":string,"take":string}],"verdictLabel":string,"overallScore":number,"verdictTag":string,"specs":[{"label":string,"value":string}],"ratings":[{"label":string,"score":number}],"keyTakeaways":string[],"sections":[{"heading":string,"paragraphs":string[],"bullets"?:string[],"callout"?:string}],"pros":string[],"cons":string[],"conclusion":string,"faqs":[{"question":string,"answer":string}]}`;

  // Try latest models with Google Search grounding first, then standard JSON mode
  const attempts = [
    ["gemini-2.5-flash", true],
    ["gemini-2.5-flash", false],
    ["gemini-2.0-flash", true],
    ["gemini-2.0-flash", false],
  ];

  let parsed = null;
  for (const [model, useSearch] of attempts) {
    parsed = await callGemini(apiKey, model, prompt, useSearch);
    if (parsed) {
      console.log(`[AI] Generated "${trend.slug}" via ${model} (search=${useSearch}).`);
      break;
    }
  }

  if (!parsed || !parsed.title || !Array.isArray(parsed.sections) || !parsed.conclusion) {
    console.warn(`[QUALITY GATE] Skipping "${trend.slug}" — AI did not return valid article JSON.`);
    return null;
  }

  const cleanSections = parsed.sections
    .map((s) => ({
      heading: toText(s?.heading) || "Key Details",
      paragraphs: toTextList(s?.paragraphs),
      ...(Array.isArray(s?.bullets) ? { bullets: toTextList(s.bullets) } : {}),
      ...(s?.callout ? { callout: toText(s.callout) } : {}),
    }))
    .filter((s) => s.paragraphs.length > 0 || (s.bullets && s.bullets.length > 0));

  const cleanHighlights = (Array.isArray(parsed.highlights) ? parsed.highlights : [])
    .map((h, i) => ({
      rank: Number.isFinite(Number(h?.rank)) ? Number(h.rank) : i + 1,
      title: toText(h?.title),
      detail: toText(h?.detail),
      ...(h?.badge ? { badge: toText(h.badge) } : {}),
    }))
    .filter((h) => h.title && h.detail);

  const cleanVoices = (Array.isArray(parsed.voices) ? parsed.voices : [])
    .map((v) => ({
      role: toText(v?.role) || "Observer",
      take: toText(v?.take),
    }))
    .filter((v) => v.take);

  const cleanRatings = Array.isArray(parsed.ratings)
    ? parsed.ratings
        .map((r) => ({ label: toText(r?.label), score: normScore(r?.score) ?? 8 }))
        .filter((r) => r.label)
    : fallback.ratings;

  const cleanSpecs = Array.isArray(parsed.specs)
    ? parsed.specs
        .map((s) => ({ label: toText(s?.label), value: toText(s?.value) }))
        .filter((s) => s.label && s.value)
    : fallback.specs;

  const cleanFaqs = (Array.isArray(parsed.faqs) ? parsed.faqs : [])
    .map((f) => ({ question: toText(f?.question), answer: toText(f?.answer) }))
    .filter((f) => f.question && f.answer);

  const candidate = {
    ...fallback,
    title: toText(parsed.title),
    subtitle: toText(parsed.subtitle) || fallback.subtitle,
    excerpt: toText(parsed.excerpt) || fallback.excerpt,
    category: parsed.category || fallback.category,
    entityField: parsed.entityField || fallback.entityField,
    isProduct: (parsed.category || fallback.category) === "product",
    compareLeftTitle: toText(parsed.compareLeftTitle) || fallback.compareLeftTitle,
    compareRightTitle: toText(parsed.compareRightTitle) || fallback.compareRightTitle,
    highlightsTitle: toText(parsed.highlightsTitle) || fallback.highlightsTitle,
    highlights: cleanHighlights,
    voicesTitle: toText(parsed.voicesTitle) || fallback.voicesTitle,
    voices: cleanVoices,
    verdictLabel: toText(parsed.verdictLabel) || fallback.verdictLabel,
    overallScore: normScore(parsed.overallScore) ?? normScore(fallback.overallScore),
    verdictTag: toText(parsed.verdictTag) || fallback.verdictTag,
    specs: cleanSpecs && cleanSpecs.length > 0 ? cleanSpecs : fallback.specs,
    ratings: cleanRatings && cleanRatings.length > 0 ? cleanRatings : fallback.ratings,
    keyTakeaways: toTextList(parsed.keyTakeaways).length > 0 ? toTextList(parsed.keyTakeaways) : fallback.keyTakeaways,
    sections: cleanSections,
    pros: toTextList(parsed.pros),
    cons: toTextList(parsed.cons),
    conclusion: toText(parsed.conclusion),
    faqs: cleanFaqs,
    readMinutes: Math.max(4, Math.ceil(countWords({ ...parsed, sections: cleanSections, highlights: cleanHighlights, voices: cleanVoices }) / 200)),
    sourceType: "rss-ai",
  };

  const words = countWords(candidate);
  if (words < 320 || candidate.highlights.length < 3 || candidate.voices.length < 2) {
    console.warn(
      `[QUALITY GATE] Rejected "${trend.slug}" (words=${words}, highlights=${candidate.highlights.length}, voices=${candidate.voices.length}).`
    );
    return null;
  }

  return candidate;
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
    // Skip non-ASCII / fallback "trending-topic" slugs to prevent duplicates & broken URLs
    if (!item.baseSlug || item.baseSlug === "trending-topic") continue;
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
    const aiPost = await generateWithGemini(trend, base);
    if (!aiPost) {
      console.log(`Skipped "${trend.slug}" (quality gate requires verified AI article).`);
      continue;
    }
    newPosts.push(aiPost);
    console.log(`Published: [${aiPost.category}/${aiPost.entityField}] ${aiPost.slug} (${countWords(aiPost)} words)`);
  }

  if (newPosts.length === 0) {
    console.log("No articles passed quality gate — posts.json left unchanged.");
    return;
  }

  const merged = [...newPosts, ...existing].slice(0, MAX_STORED_POSTS);
  fs.writeFileSync(POSTS_PATH, JSON.stringify(merged, null, 2) + "\n", "utf8");
  console.log(`Saved ${newPosts.length} new post(s). Total auto-posts: ${merged.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
