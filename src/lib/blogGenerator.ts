import { GENRE_EDITORIAL_LABELS, type BlogPost, type TrendItem } from "@/lib/blogTypes";
import { classifyTopic, slugifyTopic } from "@/lib/trends";

function toTitleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .map((w) => {
      if (w.length <= 3 && /^(ai|ev|tv|pc|os|uk|us|uae|pdf|pro|max|gpu|cpu|usb|led)$/i.test(w)) {
        return w.toUpperCase();
      }
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

function estimateReadTime(sections: { paragraphs: string[]; bullets?: string[] }[]): number {
  const words = sections
    .flatMap((s) => [...s.paragraphs, ...(s.bullets ?? [])])
    .join(" ")
    .split(/\s+/).length;
  return Math.max(4, Math.ceil(words / 210));
}

export function buildBlogPostFromTrend(
  trend: TrendItem,
  sourceType: "rss-live" | "custom" = "rss-live"
): BlogPost {
  const cleanTitle = toTitleCase(trend.title);
  const headlines = trend.news.map((n) => n.title).filter(Boolean);
  const sources = trend.news.slice(0, 5);
  const sourceNames = Array.from(
    new Set(sources.map((s) => s.source).filter(Boolean))
  );
  const primaryLead =
    headlines[0] || `Search interest around ${cleanTitle} just surged across ${trend.geo}.`;
  const secondaryLead = headlines[1] || "";

  if (trend.isProduct) {
    const sections = [
      {
        heading: `First Impressions: Why Everyone Is Talking About ${cleanTitle}`,
        paragraphs: [
          `If your feed suddenly filled up with "${cleanTitle}" today, you're not imagining it. With ${trend.traffic} estimated searches in ${trend.geo}, it's one of the hottest product topics people are researching right now.`,
          `Early headlines highlight the big story: ${primaryLead}${
            secondaryLead ? ` Meanwhile, follow-up coverage notes: ${secondaryLead}.` : ""
          }`,
          `Whenever a product sparks this much momentum, it's worth slowing down past the hype headlines and asking a simple question: does it actually deliver real everyday value, or is it just riding launch-week buzz?`,
        ],
        callout: `Editorial snapshot: Trending at ${trend.traffic} searches in ${trend.geo} across ${
          sourceNames.length > 0 ? sourceNames.join(", ") : "multiple outlets"
        }.`,
      },
      {
        heading: `Deep Dive: Features, Everyday Usability & Standout Details`,
        paragraphs: [
          `Looking closely at how people actually evaluate ${cleanTitle}, three things matter far more than a spec sheet: reliability day-to-day, ease of use right out of the box, and how well it holds up next to lower-priced alternatives.`,
          `On the design and experience side, modern buyers expect fast responsiveness, thoughtful ergonomics, and seamless compatibility with the gear they already own. That's where trending releases either earn loyal fans or quickly pick up criticism in comment sections.`,
          `Before committing money, compare the core tier versus the higher-priced model—often 85% of the real-world experience lives in the standard option while flagship extras cater to niche power users.`,
        ],
        bullets: [
          `Check real-world battery, durability, or long-term warranty feedback—not just day-one demos.`,
          `Compare current street pricing and bundle promos before paying full retail price.`,
          `Verify compatibility with your existing accessories, region, and software ecosystem.`,
          `Look at previous-generation discounts; they sometimes offer stronger value per dollar.`,
        ],
      },
      {
        heading: `What Current Coverage & Early Reactions Say`,
        paragraphs: [
          headlines.length > 0
            ? `Across ${sourceNames.join(", ") || "recent reports"}, the recurring theme around ${cleanTitle} is how it balances headline upgrades against practical price expectations.`
            : `Online communities are actively weighing the real-world upgrades of ${cleanTitle} against competing options in the same price bracket.`,
          `As always with fast-moving releases, early praise tends to focus on marquee features and polish, while more balanced follow-up reviews call out trade-offs like pricing, accessory costs, or minor software quirks that show up after a couple of weeks.`,
        ],
        bullets: headlines.slice(0, 3).map((h, i) => `${sources[i]?.source ? `${sources[i].source}: ` : ""}${h}`),
      },
    ];

    return {
      slug: trend.slug || slugifyTopic(trend.title),
      title: `${cleanTitle} — Deep-Dive Review, Pros, Cons & Verdict`,
      subtitle: `An honest, human-written breakdown of what makes ${cleanTitle} trend right now—strengths, trade-offs, and who should actually buy it.`,
      excerpt: `Everyone is searching ${cleanTitle} (${trend.traffic}). Here's a clear deep dive covering real-world value, specs checklist, pros, cons, and final verdict.`,
      category: "product",
      isProduct: true,
      author: "UtilityHub Editorial Desk",
      publishedAt: new Date(trend.pubDate || Date.now()).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      readMinutes: estimateReadTime(sections),
      traffic: trend.traffic,
      geo: trend.geo,
      picture: trend.picture,
      pictureSource: trend.pictureSource,
      sourceType,
      overallScore: 8.4,
      verdictTag: "Worth Researching Closely",
      keyTakeaways: [
        `${cleanTitle} is drawing ${trend.traffic} searches in ${trend.geo} right now.`,
        `Focus on real-world durability, ecosystem fit, and total cost—not just launch hype.`,
        `Compare directly against the previous generation or closest rival before buying.`,
      ],
      specs: [
        { label: "Category", value: "Product / Tech Deep Dive" },
        { label: "Search Buzz", value: `${trend.traffic} (${trend.geo})` },
        { label: "Coverage Outlets", value: sourceNames.slice(0, 3).join(", ") || "Multi-Source" },
        { label: "Buyer Stage", value: "Active Comparison / Research" },
        { label: "Our Take", value: "Compare tiers & wait for deals if not urgent" },
      ],
      ratings: [
        { label: "Market Buzz & Interest", score: 9.2 },
        { label: "Feature Appeal", score: 8.6 },
        { label: "Everyday Practicality", score: 8.3 },
        { label: "Value for Money", score: 7.7 },
        { label: "Long-Term Outlook", score: 8.2 },
      ],
      sections,
      pros: [
        `Strong community momentum (${trend.traffic} searches) means plenty of tutorials, reviews, and accessories.`,
        `Modern feature set aimed squarely at everyday convenience and performance.`,
        `Easy to cross-shop and compare real user feedback before spending.`,
        `High resale and ecosystem visibility compared to obscure alternatives.`,
      ],
      cons: [
        `Trending hype can inflate short-term prices or cause temporary stock shortages.`,
        `Day-one coverage often emphasizes highlights over minor long-term quirks.`,
        `Upgrading from a recent previous model may offer smaller gains than expected.`,
        `Extra accessories, subscriptions, or extended warranties can raise total cost.`,
      ],
      whoShouldBuy: [
        `Anyone upgrading from a 2–4 year old alternative who wants a noticeable leap.`,
        `Buyers who value strong community support, reviews, and resale demand.`,
        `Readers who compare real-world pricing across at least two trusted retailers.`,
      ],
      whoShouldSkip: [
        `Owners of last year's equivalent who are already happy with its performance.`,
        `Strict budget shoppers who can wait 30–60 days for seasonal price drops.`,
        `Anyone tempted purely by viral hype without a clear everyday use case.`,
      ],
      conclusion: `${cleanTitle} clearly earned its spot at the top of search trends—and the buzz gives you a great advantage as a shopper because real reviews are rolling in fast. If you genuinely need an upgrade today, prioritize the tier that covers your everyday habits rather than paying extra for flashy extras you won't use. Otherwise, bookmark comparisons, watch for verified long-term feedback, and strike when pricing stabilizes. Verdict: a strong contender worth smart comparison shopping.`,
      faqs: [
        {
          question: `Why is ${cleanTitle} trending right now?`,
          answer: `Google Trends recorded ${trend.traffic} searches in ${trend.geo}, driven by coverage such as "${primaryLead}".`,
        },
        {
          question: `Should I buy ${cleanTitle} immediately or wait?`,
          answer: `Unless you urgently need a replacement, waiting a couple of weeks for deeper user reviews and early price competition usually helps you make a smarter buy.`,
        },
        {
          question: `How do I compare ${cleanTitle} fairly?`,
          answer: `Write down your top 3 must-have needs, compare the base model against one close rival and last year's version, and check total ownership cost (accessories + warranty).`,
        },
      ],
      sources,
      tags: [cleanTitle, "Product Review", "Pros and Cons", trend.geo, "Trending"],
    };
  }

  // Category-aware editorial titles for non-product trends & explainers
  const headingByCat: Record<string, string> = {
    travel: `${cleanTitle} Travel Breakdown: What Travelers Need to Know Right Now`,
    country: `${cleanTitle} Country Insight: Why It's Trending & Big-Picture View`,
    knowledge: `${cleanTitle} Explained Simply: Key Facts & Why It Matters`,
    finance: `${cleanTitle}: Market Impact, Takeaways & Smart Money Perspective`,
    lifestyle: `${cleanTitle}: Practical Breakdown, Pros, Cons & Everyday Tips`,
  };
  const articleTitle =
    headingByCat[trend.category] ||
    `${cleanTitle}: What Happened, Why It's Trending & Key Takeaways`;

  const subtitleByCat: Record<string, string> = {
    travel: `Destination buzz, traveler realities, pros & cons, and smart planning tips around ${cleanTitle}.`,
    country: `A concise human snapshot covering culture, economy, momentum, and real-world outlook for ${cleanTitle}.`,
    knowledge: `Clear, jargon-free explanation of ${cleanTitle}—separating real facts from viral myths.`,
    finance: `Plain-English look at what ${cleanTitle} means for budgets, markets, and everyday decisions.`,
    lifestyle: `Real-world look at why ${cleanTitle} is catching on—what works, what doesn't, and simple takeaways.`,
  };

  // Human-style Trending News / Travel / Country / Knowledge / Finance / Sports / Entertainment post
  const sections = [
    {
      heading: `Why "${cleanTitle}" Is Trending Right Now`,
      paragraphs: [
        `Every day, a handful of stories capture everyone's attention at once—and right now "${cleanTitle}" is leading conversations with ${trend.traffic} estimated searches in ${trend.geo}.`,
        `The headline sparking the spike: ${primaryLead}.${
          secondaryLead ? ` Additional reporting adds: ${secondaryLead}.` : ""
        }`,
        `When a topic climbs this quickly, social feeds tend to throw half-context clips at you from every direction. Here is the clean, human summary so you know what's actually happening and why it matters.`,
      ],
      callout: `Live Trend Snapshot: ${trend.traffic} searches in ${trend.geo}${
        sourceNames.length > 0 ? ` · Reported by ${sourceNames.slice(0, 3).join(", ")}` : ""
      }.`,
    },
    {
      heading: `What Major Outlets Are Reporting`,
      paragraphs: [
        `Rather than relying on a single post or rumor, looking across multiple reports gives a much clearer picture of the facts versus hot takes.`,
        `Below are the key headlines currently shaping the conversation around ${cleanTitle}. Scroll to the Source Coverage section at the bottom to read the original reporting directly.`,
      ],
      bullets:
        headlines.length > 0
          ? headlines.slice(0, 4).map((h, i) => `${sources[i]?.source ? `${sources[i].source}: ` : ""}${h}`)
          : [`Search volume spiked to ${trend.traffic} in ${trend.geo}, indicating widespread public interest.`],
    },
    {
      heading: `The Bigger Picture: Why People Care`,
      paragraphs: [
        `Trends rarely explode by accident. People search deeply when a story hits emotion, curiosity, practical impact, or nostalgia—and ${cleanTitle} checks those boxes across multiple communities right now.`,
        `As updates continue rolling in over the next 24 to 48 hours, early hot takes usually settle into clearer verified details. Check back on the primary sources linked below before sharing dramatic claims.`,
      ],
    },
  ];

  const labels = GENRE_EDITORIAL_LABELS[trend.category] ?? GENRE_EDITORIAL_LABELS.news;

  const fallbackCompare = (() => {
    if (trend.category === "entertainment") {
      return {
        pros: [
          `Major fan and cultural momentum (${trend.traffic} searches) putting the spotlight on iconic work and legacy.`,
          `Strong multi-outlet coverage highlighting memorable performances, moments, and career milestones.`,
          `Sparks lively debates and ranking lists among longtime fans and new audiences alike.`,
        ],
        cons: [
          `Public buzz around celebrities/releases often mixes nostalgic praise with polarizing opinions.`,
          `Rapid viral clips can oversimplify nuanced career highs, lows, or artistic context.`,
          `Early reaction threads rarely age as thoughtfully as long-form retrospective reviews.`,
        ],
        voices: [
          {
            role: "Longtime Fans",
            take: `Celebrating signature moments and debating which standout works deserve the #1 spot right now.`,
          },
          {
            role: "Critics & Observers",
            take: `Weighing lasting cultural impact alongside how this latest headline fits the broader legacy.`,
          },
        ],
      };
    }
    if (trend.category === "sports") {
      return {
        pros: [
          `High-stakes spotlight (${trend.traffic} searches) with standout moments fans are replaying across feeds.`,
          `Key stats and tactical shifts give clear talking points for post-match analysis.`,
        ],
        cons: [
          `Late-game swings and hot takes often overshadow full-season consistency.`,
          `Injuries, scheduling, or officiating calls can skew the instant box-score narrative.`,
        ],
        voices: [
          {
            role: "Supporters",
            take: `Reacting passionately to clutch plays, momentum swings, and what the result means next.`,
          },
          {
            role: "Sports Analysts",
            take: `Focusing on form trends, efficiency numbers, and matchups ahead rather than one noisy clip.`,
          },
        ],
      };
    }
    return {
      pros: [
        `Broad multi-source coverage makes confirmed facts easier to cross-check.`,
        `Brings timely public awareness to a story people are actively researching.`,
      ],
      cons: [
        `Breaking trends often carry early speculation or incomplete details.`,
        `Social feeds tend to amplify extreme takes over calm, verified reporting.`,
      ],
      voices: [
        {
          role: "General Readers",
          take: `Searching for a clear, hype-free summary of what happened and whether it affects daily life.`,
        },
        {
          role: "Reporting Outlets",
          take: `Following verified updates across ${sourceNames.slice(0, 3).join(", ") || "major newsrooms"}.`,
        },
      ],
    };
  })();

  return {
    slug: trend.slug || slugifyTopic(trend.title),
    title: articleTitle,
    subtitle:
      subtitleByCat[trend.category] ||
      `A clear, easy-to-read breakdown of today's ${trend.traffic}-search surge around ${cleanTitle}.`,
    excerpt: `Seeing "${cleanTitle}" everywhere? Here's the straightforward explainer covering the headlines, why people care, key reactions, and what to watch next.`,
    category: trend.category,
    isProduct: false,
    author: "UtilityHub Editorial Desk",
    publishedAt: new Date(trend.pubDate || Date.now()).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    readMinutes: estimateReadTime(sections),
    traffic: trend.traffic,
    geo: trend.geo,
    picture: trend.picture,
    pictureSource: trend.pictureSource,
    sourceType,
    compareLeftTitle: labels.left,
    compareRightTitle: labels.right,
    verdictLabel: labels.verdict,
    voicesTitle: labels.voices,
    voices: fallbackCompare.voices,
    keyTakeaways: [
      `${cleanTitle} surged to ${trend.traffic} searches in ${trend.geo}.`,
      primaryLead,
      `Verify fast-moving updates through the linked original news sources below.`,
    ],
    sections,
    pros: fallbackCompare.pros,
    cons: fallbackCompare.cons,
    conclusion: `That's the clear takeaway on ${cleanTitle}: major interest (${trend.traffic} searches in ${trend.geo}) driven by fast-developing news covered across ${
      sourceNames.slice(0, 3).join(", ") || "major outlets"
    }. Bookmark the source links below for live updates, and take viral screenshots with a grain of salt until verified reporting confirms the full picture.`,
    faqs: [
      {
        question: `How many people are searching for ${cleanTitle}?`,
        answer: `Google Trends currently estimates approximately ${trend.traffic} searches in ${trend.geo}.`,
      },
      {
        question: `Where can I read the original reports?`,
        answer: `Every linked headline in the Source Coverage card below goes directly to the reporting publisher.`,
      },
    ],
    sources,
    tags: [cleanTitle, trend.category.toUpperCase(), trend.geo, "Google Trends"],
  };
}

export function buildCustomTopicTrend(topic: string, geo = "US"): TrendItem {
  const { category, isProduct } = classifyTopic(topic);
  return {
    slug: slugifyTopic(topic),
    title: topic.trim(),
    traffic: "Custom Deep Dive",
    pubDate: new Date().toUTCString(),
    category,
    isProduct: true, // Custom requests default to deep-dive format with pros/cons!
    geo,
    news: [
      {
        title: `Reader-requested deep dive exploring ${topic.trim()}: features, real-world value, pros & cons.`,
        snippet: `Generated as a structured editorial breakdown for ${topic.trim()}.`,
        url: `https://www.google.com/search?q=${encodeURIComponent(topic.trim())}`,
        source: "Google Search",
      },
    ],
  };
}

/**
 * Optional Gemini enhancement when GEMINI_API_KEY is configured in server env.
 * Falls back silently to the built-in structured editorial synthesizer if unavailable.
 */
function buildGenrePromptInstructions(trend: TrendItem): string {
  return `STEP 1 — IDENTIFY THE SUBJECT'S REAL FIELD FIRST before writing a single word:
- If "${trend.title}" is an ACTOR / DIRECTOR / FILMMAKER → set "entityField":"actor", "category":"entertainment", "compareLeftTitle":"Best Moments & Iconic Highlights", "compareRightTitle":"Tougher Chapters & Criticism", "highlightsTitle":"Best Movies & Standout Performances (Ranked)", include 5 REAL notable movies/performances in "highlights", "voicesTitle":"What Critics & Movie Fans Are Saying", "verdictLabel":"Legacy & Cultural Verdict".
- If "${trend.title}" is a MUSICIAN / SINGER / BAND → set "entityField":"musician", "category":"entertainment", "compareLeftTitle":"Biggest Hits & Iconic Eras", "compareRightTitle":"Criticism & Tougher Eras", "highlightsTitle":"Best Songs & Albums (Ranked)", include 5 REAL top songs/albums in "highlights", "voicesTitle":"What Music Critics & Fans Are Saying", "verdictLabel":"Musical Legacy".
- If "${trend.title}" is an ATHLETE / PLAYER / COACH / TEAM → set "entityField":"athlete", "category":"sports", "compareLeftTitle":"Career Highs & Greatest Moments", "compareRightTitle":"Setbacks, Injuries & Criticism", "highlightsTitle":"Key Titles, Stats & Clutch Moments (Ranked)", include 5 REAL highlights/stats in "highlights" (NEVER movies!), "voicesTitle":"What Sports Analysts & Fans Are Saying", "verdictLabel":"Career Standing & Outlook".
- If "${trend.title}" is a POLITICIAN / WORLD LEADER / GOVERNMENT FIGURE → set "entityField":"politician", "category":"politics", "compareLeftTitle":"Key Achievements & Supporter View", "compareRightTitle":"Controversies & Critic View", "highlightsTitle":"Major Policies, Decisions & Turning Points", include 5 REAL policy milestones in "highlights" (NEVER movies, NEVER generic pros/cons!), "voicesTitle":"What Supporters, Critics & Policy Analysts Say", "verdictLabel":"Balanced Public Impact".
- If "${trend.title}" is a CEO / FOUNDER / BUSINESS LEADER → set "entityField":"business", "category":"business", "compareLeftTitle":"Breakthrough Wins & Strategy", "compareRightTitle":"Setbacks & Controversies", "highlightsTitle":"Major Companies, Deals & Milestones", "voicesTitle":"What Investors & Industry Analysts Say", "verdictLabel":"Business Impact & Outlook".
- If "${trend.title}" is a TECH PRODUCT / PHONE / CAR / GADGET / SOFTWARE → set "entityField":"product", "category":"product", "compareLeftTitle":"Pros (What We Like)", "compareRightTitle":"Cons (Trade-Offs)", "highlightsTitle":"Key Specs & Closest Alternatives Ranked", "voicesTitle":"What Reviewers & Real Buyers Say", "verdictLabel":"Final Buying Verdict".
- If "${trend.title}" is a TRAVEL DESTINATION → set "entityField":"travel", "category":"travel", "compareLeftTitle":"What Travelers Love", "compareRightTitle":"Heads-Up & Downsides", "highlightsTitle":"Top Must-See Spots (Ranked)", "voicesTitle":"What Travelers & Locals Say", "verdictLabel":"Should You Go?".
- If "${trend.title}" is a COUNTRY / CITY / ECONOMY → set "entityField":"country", "category":"country", "compareLeftTitle":"Standout Strengths", "compareRightTitle":"Real Challenges", "highlightsTitle":"Key Regions, Culture & Economic Highlights", "voicesTitle":"What Residents & Analysts Say", "verdictLabel":"Big-Picture Outlook".
- If "${trend.title}" is FINANCE / MARKET / INVESTING → set "entityField":"finance", "category":"finance", "compareLeftTitle":"Potential Upsides", "compareRightTitle":"Risks to Watch", "highlightsTitle":"Key Drivers & Options Ranked", "voicesTitle":"What Economists & Investors Say", "verdictLabel":"Balanced Money Takeaway".
- If "${trend.title}" is SCIENCE / HISTORY / KNOWLEDGE → set "entityField":"knowledge", "category":"knowledge", "compareLeftTitle":"Confirmed Facts & Insights", "compareRightTitle":"Common Myths & Open Questions", "highlightsTitle":"Core Concepts Broken Down", "voicesTitle":"What Researchers & Educators Say", "verdictLabel":"What to Remember".
- Otherwise (breaking news / general event) → set "entityField":"news", "category":"news", "compareLeftTitle":"Confirmed Facts & Key Points", "compareRightTitle":"Open Questions & Caveats", "highlightsTitle":"Story Breakdown at a Glance", "voicesTitle":"What People & Experts Are Saying", "verdictLabel":"Bottom Line".

CRITICAL RULES:
- Match ALL facts, highlights, and sections strictly to the subject's REAL profession/field. NEVER put movies for politicians, athletes, or CEOs!
- Write naturally like a knowledgeable human journalist — no robotic filler phrases.
- Include realistic, distinct perspectives in "voices".`;
}

export async function maybePolishWithGemini(
  trend: TrendItem,
  fallback: BlogPost
): Promise<BlogPost> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fallback;

  try {
    const genreInstructions = buildGenrePromptInstructions(trend);
    const prompt = `Write an engaging, deeply informed, human-sounding blog post JSON about "${trend.title}".
${genreInstructions}
Context headlines: ${trend.news.map((n) => `${n.source}: ${n.title}`).join(" | ") || "none"}
Search volume: ${trend.traffic} (${trend.geo}).
Return ONLY valid JSON matching:
{"title":string,"subtitle":string,"excerpt":string,"category":"product"|"tech"|"travel"|"country"|"knowledge"|"finance"|"politics"|"business"|"lifestyle"|"news"|"sports"|"entertainment","entityField":"actor"|"musician"|"athlete"|"politician"|"business"|"product"|"travel"|"country"|"finance"|"knowledge"|"tech"|"lifestyle"|"news","compareLeftTitle":string,"compareRightTitle":string,"highlightsTitle":string,"highlights":[{"rank":number,"title":string,"detail":string,"badge":string}],"voicesTitle":string,"voices":[{"role":string,"take":string}],"verdictLabel":string,"keyTakeaways":string[],"sections":[{"heading":string,"paragraphs":string[],"bullets"?:string[]}],"pros":string[],"cons":string[],"conclusion":string,"faqs":[{"question":string,"answer":string}]}`;

    const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
    let parsed: Partial<BlogPost> | null = null;
    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
          }),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const rawText = (data?.candidates?.[0]?.content?.parts ?? [])
        .map((p: { text?: string }) => p?.text || "")
        .join("")
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "");
      if (!rawText) continue;
      try {
        parsed = JSON.parse(rawText) as Partial<BlogPost>;
      } catch {
        const m = rawText.match(/\{[\s\S]*\}/);
        if (m) parsed = JSON.parse(m[0]) as Partial<BlogPost>;
      }
      if (parsed?.title && Array.isArray(parsed.sections) && parsed.conclusion) break;
    }
    if (!parsed || !parsed.title || !Array.isArray(parsed.sections) || !parsed.conclusion) {
      return fallback;
    }

    return {
      ...fallback,
      title: parsed.title,
      subtitle: parsed.subtitle || fallback.subtitle,
      excerpt: parsed.excerpt || fallback.excerpt,
      category: parsed.category || fallback.category,
      entityField: parsed.entityField || fallback.entityField,
      isProduct: (parsed.category || fallback.category) === "product",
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
